"""Exercise the real Worker store using synthetic chat events in a fresh database."""
import json
import re
import sys
import time
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import sky
import transport
from workbench import Desk, Feedback

CODES = 'abxdfrt'
DEFAULT = 'xdfrb'


def replay(sequence):
    if not re.fullmatch(f'[{CODES}]{{0,16}}', sequence):
        raise ValueError('Expected up to 16 event codes: a b x d f r t')
    settings = dict(owner='ou_owner', bot='ou_worker', name='Worker', everyone=True, history=True)
    # The adapter stays in memory. No CLI, bot, real user data or desktop access.
    with TemporaryDirectory() as tmp, patch.object(transport, 'invoke', side_effect=AssertionError), \
            patch.object(transport, 'verify'), patch.object(sky, 'synced', return_value=False):
        desk = Desk(settings, Path(tmp) / 'lab.sqlite')
        now = int(time.time() * 1000)
        def event(mid, chat, text, mention=False):
            return dict(type='im.message.receive_v1', message_type='text', content=text,
                        sender_type='user', sender_id='ou_' + chat, chat_id='oc_' + chat,
                        chat_type='group' if chat == 'a' else 'p2p', message_id=mid,
                        create_time=str(now - 100), mentions=[dict(id='ou_worker')] if mention else [])
        desk.receive(event('om_ctx', 'a', 'Doors open at 9'))
        job = event('om_a', 'a', 'Please send the call sheet', True)
        desk.receive(job)
        desk.receive(event('om_b', 'b', 'Please send the map'))
        def state():
            result = []
            for name in 'ab':
                row = desk.target('oc_' + name, 'om_' + name)
                result.append('recalled' if row['kind'] == 'recalled' else
                              'answered' if row['handled'] else 'pending')
            counts = {r['chat']: r['unread'] for r in desk.snapshot('oc_a', 50)['rooms']}
            return dict(a=result[0], b=result[1], queue=[counts['oc_a'], counts['oc_b']])
        trace = [dict(action='', outcome='start', **state())]
        for index, op in enumerate(sequence):
            before = trace[-1]
            if op == 'd':
                outcome = 'duplicate' if not desk.receive(job) else 'inserted'
            elif op == 'r':
                with desk.db() as db:
                    outcome = 'removed' if desk.mark_recalled(db, 'oc_a', 'om_a') else 'unchanged'
            elif op in 'abf' and before['b' if op == 'b' else 'a'] != 'pending':
                # UI guard only. Do not attribute repeat-click behavior to Desk.
                outcome = 'skip'
            else:
                request = dict(chat='oc_b' if op in 'bx' else 'oc_a',
                               mid={'t':'om_ctx','b':'om_b'}.get(op, 'om_a'),
                               key=f'worker-lab-key-{index:02d}', kind='text', text='Here it is')
                with patch.object(desk, 'sync_recalls', return_value=set()), \
                        patch.object(transport, 'reply', return_value=f'om_out_{index}',
                                     side_effect=TimeoutError if op == 'f' else None) as mock_reply:
                    try:
                        desk.action(dict(request,op="send"))
                        outcome = 'sent'
                    except Feedback:
                        outcome = 'timeout' if op == 'f' and mock_reply.called else 'blocked'
            trace.append(dict(action=op, outcome=outcome, **state()))
        return trace
