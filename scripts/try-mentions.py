"""Replay fictional mentions through a local Lark CLI source tree and a fresh Worker inbox."""

import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from workbench import Desk

# The Go overlay uses the same processor and test helper as events/im in lark-cli.
# No edits to the supplied source tree. Never read a bot profile or user messages.
PROBE = r'''
package im

import (
    "encoding/json"
    "fmt"
    "testing"
)

func TestWorkerMentionReplay(t *testing.T) {
    for _, msg := range []string{FIXTURES} {
        data, err := json.Marshal(runReceiveMap(t, msg))
        if err != nil { t.Fatal(err) }
        fmt.Printf("WORKER_EVENT %s\n", data)
    }
}
'''

# label, raw text, ID behind a real mention (empty means literal), should wake
CASES = [
    ('first', '@_user_13 @Desk3', 'ou_desk', True),
    ('last', '@Desk3 @_user_13', 'ou_desk', True),
    ('namesake', '@_user_13 @Desk3', 'ou_other', False),
    ('literal', '@Desk3 @Desk3', '', False),
]


def fixture(label, text, uid):
    message = dict(message_id='om_'+label, chat_id='oc_practice', chat_type='group',
                   create_time='1700000000000', message_type='text',
                   content=json.dumps({'text': text}))
    if uid:
        message['mentions'] = [dict(key='@_user_1', name='Desk', id=dict(open_id=uid))]
    sender = dict(sender_type='user', sender_id=dict(open_id='ou_colleague'))
    return json.dumps(dict(event=dict(message=message, sender=sender)))


def project(cli, tmp):
    probe = tmp / 'worker_test.go'
    entries = ','.join(json.dumps(fixture(label, text, uid)) for label, text, uid, _ in CASES)
    probe.write_text(PROBE.replace('FIXTURES', entries), encoding='utf-8')
    overlay = tmp / 'overlay.json'
    path = cli / 'events' / 'im' / 'worker_mention_replay_test.go'
    overlay.write_text(json.dumps({'Replace': {str(path): str(probe)}}), encoding='utf-8')
    output = subprocess.check_output(
        ['go', 'test', '-overlay', str(overlay), '-mod=readonly', '-count=1',
         '-run', '^TestWorkerMentionReplay$', '-v', './events/im'], cwd=cli, text=True)
    return [json.loads(line.split(' ', 1)[1]) for line in output.splitlines()
            if line.startswith('WORKER_EVENT ')]


def check(events, tmp, require_raw):
    if len(events) != len(CASES):
        raise ValueError('Expected four events from the CLI test helper')
    cfg = dict(bot='ou_desk', owner='ou_colleague', history=True, name='Practice')
    desk = Desk(cfg, tmp / 'practice.sqlite')
    if events[0]['mentions'] != events[1]['mentions']:
        raise ValueError('The two bot mentions should have identical compact metadata')
    for event, (label, text, uid, wake) in zip(events, CASES):
        desk.wake.clear()
        if event['content'] != '@Desk3 @Desk3' or event['message_id'] != 'om_'+label:
            raise ValueError('Unexpected projection for '+label)
        if 'raw_text' in event or (require_raw and uid):
            if not uid or event.get('raw_text') != text:
                raise ValueError('Unexpected raw_text for '+label)
        if not desk.receive(event) or desk.wake.is_set() != wake:
            raise ValueError('Unexpected wake decision for '+label)
        desk.wake.clear()
        if desk.receive(event) or desk.wake.is_set():
            raise ValueError('Duplicate event triggered work for '+label)
        with desk.db() as db:
            row = db.execute('SELECT text,notice FROM messages WHERE mid=?',
                             (event['message_id'],)).fetchone()
            if tuple(row) != (event['content'], 'pending' if wake else ''):
                raise ValueError('Inbox mismatch for '+label)
        print(label, event['content'], event.get('raw_text', '—'),
              'wake' if wake else 'context', 'duplicate ignored', sep=' | ')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cli', type=Path, help='Trusted checkout of larksuite/cli')
    parser.add_argument('--require-raw', action='store_true', help='Require the proposed raw_text field')
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as folder:
        tmp = Path(folder).resolve()
        check(project(args.cli.resolve(), tmp), tmp, args.require_raw)
