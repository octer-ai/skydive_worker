"""Eight fictional events, using skydive_worker at 5288e2a. Run as documented."""
import json
import tempfile
from pathlib import Path
from unittest.mock import patch

from test_bridge import event
from workbench import Desk


def run(pair, variant):
    cfg = dict(app='cli_test', name='Desk', bot='ou_bot', owner='ou_owner',
               everyone=True, history=True)
    with tempfile.TemporaryDirectory() as tmp, patch('transport.verify'), \
            patch('transport.invoke') as lookup, patch('transport.reply') as reply, \
            patch('sky.synced', return_value=True):
        path = Path(tmp) / 'test.db'
        desk = Desk(cfg, path)
        lookup.return_value = dict(data=dict(items=[]))
        reply.return_value = 'om_ok'
        a = event(message_id='om_1', content='Proof')
        b = dict(a, message_id='om_2')
        send = dict(op='send', mid='om_1', chat='oc_a', kind='text', text='Done', key='a'*32)
        if pair == 'recall':
            desk.receive(a)
            desk.receive(dict(b, chat_id='oc_b', sender_id='ou_other'))
            row = b if variant else a
            chat = 'oc_b' if variant else 'oc_a'
            deleted = dict(chat_id=chat, message_id=row['message_id'], deleted=True)
            lookup.return_value = dict(data=dict(items=[deleted]))
            desk.sync_recalls()
        elif pair == 'mention':
            desk.receive(dict(a, chat_type='group', content='@Desk Proof',
                              mentions=[dict(id='ou_other' if variant else 'ou_bot')]))
        elif pair == 'file':
            desk.receive(a)
            desk.receive(b)
            desk.action(dict(send, kind='file', filename='proof.txt', data='YQ==',
                             more=bool(variant)))
        elif pair == 'repeat':
            desk.receive(a)
            desk.action(send)
            desk = Desk(cfg, path)
            desk.receive(b if variant else a)
        else:
            raise ValueError(pair)
        desk = Desk(cfg, path)
        pending = []
        receipts = []
        for chat in ('oc_a', 'oc_b'):
            rows = desk.snapshot(chat, 20)['messages']
            for row in rows:
                if row['own']:
                    receipts.append(row['mid'])
                elif row['notice'] and not row['handled']:
                    pending.append({'om_1': 'A', 'om_2': 'B'}[row['mid']])
        if receipts != (['om_ok'] if pair in ('file','repeat') else []):
            raise AssertionError((pair, variant, receipts))
        return ''.join(sorted(pending)) or '-'


if __name__ == '__main__':
    for name, expected in [('recall', ['B','A']), ('mention',['A','-']),
                           ('file',['B','AB']), ('repeat',['-','B'])]:
        observed = [run(name, i) for i in (0,1)]
        if observed != expected:
            raise AssertionError((name, observed, expected))
        print(json.dumps(dict(pair=name, pending=observed)))
