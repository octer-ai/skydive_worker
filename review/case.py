"""Replay one week with two independent views of a disposable Worker database."""
from pathlib import Path
from tempfile import TemporaryDirectory
from datetime import datetime
from unittest.mock import patch
import json
from workbench import Desk, Feedback

def replay():
    with TemporaryDirectory() as tmp:
        cfg = dict(name='Demo',owner='ou_demo',bot='ou_bot',history=True)
        file=Path(tmp)/'example.sqlite'
        writer, reviewer = Desk(cfg,file), Desk(cfg,file)
        def save(key, rev, body, minute, done=True):
            ns=int(datetime.fromisoformat('2027-01-08T17:'+minute).timestamp())*10**9
            with patch('workbench.time.time_ns',return_value=ns):
                writer.action(dict(op='journal_save',task=key*32,version=rev,body=body,done=done))
        def snapshot():
            return {r['id']:r['version'] for r in reviewer.journal_list(True)}
        def archive(versions,summary):
            return reviewer.action(dict(op='journal_archive',versions=versions,summary=summary))
        save('a',0,'Workshop room confirmed. 12 seats.', '10')
        save('b',0,'Slides delivered.', '14')
        save('c',0,'Check caption files with the editor.', '15',False)
        before=snapshot()
        save('a',1,'Workshop room confirmed. 18 seats.', '18')
        after=snapshot()
        assert before.keys()==after.keys() and len(after)==2 and after['a'*32]==2
        try:
            archive(before, '12 seats. Slides delivered.')
        except Feedback as e:
            warning=str(e)
        else:
            raise AssertionError('stale archive was accepted')
        assert not reviewer.archives() and snapshot()==after
        key=archive(after,'18 seats. Slides delivered.')
        detail=Desk(cfg,file).archives(key)
        assert len(detail['items'])==2 and '18 seats' in detail['items'][1]['body']
        assert not reviewer.journal_list(True)
        todo=reviewer.journal_list(False)
        assert len(todo)==1 and todo[0]['id']=='c'*32
        return dict(before=before,after=after,warning=warning,detail=detail,todo=todo[0]['body'])
if __name__=='__main__':
    print(json.dumps(replay(),ensure_ascii=False,indent=2))
