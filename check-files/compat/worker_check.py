"""Capture Worker attachment calls without a CLI process, a network or a real file."""
import json
import sys
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent / 'skydive_worker'))
import transport

EXPLICIT = ['clip.avi', 'v2.final.MkV', 'cut.WEBM', 'file.oGg', 'note.OpUs', '验片 03.MOV', 'a.mp4']
DELEGATED = ['data.CSV', 'show.mov.zip']


def check(name, target, invoke):
    direct = target == 'send'
    upload = {'data': {'file_key': 'file_uploaded'}}
    message = {'data': {'message_id': 'om_sent'}}
    explicit = name in EXPLICIT
    invoke.reset_mock()
    invoke.side_effect = [upload, message] if explicit else [message]
    result = transport.reply(None if direct else 'om_mock', 'trial-001', filename=name,
                             kind='file', cwd='/mock', chat='oc_mock' if direct else None)
    assert result == 'om_sent'
    final = invoke.call_args
    args = final.args[0]
    assert args[1] == '+messages-' + target
    if explicit:
        first = invoke.call_args_list[0].args[0]
        assert first[:3] == ['im', 'files', 'create']
        assert json.loads(first[first.index('--data') + 1]) == {'file_type': 'stream', 'file_name': name}
        assert args[args.index('--msg-type') + 1] == 'file'
        assert json.loads(final.args[1]) == {'file_key': 'file_uploaded'}
    else:
        assert args[args.index('--file') + 1] == './' + name
    print(name, target, 'stream/file' if explicit else 'delegated --file')


if __name__ == '__main__':
    with mock.patch.object(transport.subprocess, 'run', side_effect=AssertionError('no CLI')):
        with mock.patch.object(transport, 'invoke') as invoke:
            for name in EXPLICIT + DELEGATED:
                for target in ['send', 'reply']:
                    check(name, target, invoke)
