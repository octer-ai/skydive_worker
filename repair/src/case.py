"""Extracted from test_bridge.py at f24b364, PR #11. See ../../LICENSE."""
import json, tempfile, time, unittest
from pathlib import Path
from unittest.mock import Mock, patch
from workbench import Desk

def event(**values):
    return dict(dict(sender_id='ou_owner', sender_type='user', message_type='text',
                     chat_type='p2p', chat_id='oc_a', message_id='om_1',
                     type='im.message.receive_v1', content='测试',
                     create_time=str(int(time.time()*1000))), **values)

class TestDesk(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.cfg = dict(app='cli_demo', bot='ou_bot', owner='ou_owner', name='数字员工')
        self.db = Path(tmp.name)/'test.db'
        self.desk = Desk(self.cfg, self.db)
        recalls = patch.object(self.desk, 'sync_recalls',return_value=set())
        recalls.start()
        self.addCleanup(recalls.stop)
        self.window = Mock()
        self.request = dict(op='send', chat='oc_a', mid='om_1', key='c'*32, kind='text', text='测试')

    @patch('transport.verify')
    @patch('transport.invoke')
    def test_renamed_mov_uses_one_name_from_upload_to_history(self, invoke, verify):
        self.desk.receive(event())
        req = dict(self.request,kind='file',filename='访谈, final\u202ecut.MOV',data='YQ==')
        expected = '访谈_ final_cut.MOV'

        def check(args, body=None, cwd=None, timeout=None):
            if invoke.call_count == 1:
                self.assertEqual(args[:3],['im','files','create'])
                self.assertEqual((Path(cwd)/expected).read_bytes(),b'a')
                self.assertEqual(args[args.index('--file')+1],'file=./'+expected)
                self.assertEqual(json.loads(args[args.index('--data')+1])['file_name'],expected)
                return dict(data=dict(file_key='file_uploaded'))
            self.assertEqual(args[:2],['im','+messages-reply'])
            self.assertEqual(args[args.index('--msg-type')+1],'file')
            self.assertEqual(json.loads(body),dict(file_key='file_uploaded'))
            return dict(data=dict(message_id='om_sent'))

        invoke.side_effect = check
        self.assertEqual(self.desk.action(req),'om_sent')
        self.assertEqual(invoke.call_count,2)
        row = self.desk.target('oc_a','om_sent')
        self.assertEqual((row['kind'],row['text'],row['parent']),('file',expected,'om_1'))
