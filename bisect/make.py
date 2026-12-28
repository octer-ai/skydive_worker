"""Generate a small, fictional, data-only repository with one merge. Python 3.9+."""
import json
import os
from pathlib import Path
import subprocess
import tempfile

location = Path(__file__).resolve().parent
bundle = location / "labels.bundle"
if bundle.exists():
    raise SystemExit("Build in a fresh folder without labels.bundle")
with tempfile.TemporaryDirectory() as root:
    env = {k:v for k,v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM='1',
               GIT_AUTHOR_NAME='Practice desk', GIT_COMMITTER_NAME='Practice desk',
               GIT_AUTHOR_EMAIL='desk@example.invalid', GIT_COMMITTER_EMAIL='desk@example.invalid')
    def git(*args, data=None):
        return subprocess.check_output(['git',*args],cwd=root,env=env,input=data).decode().strip()
    git('init','--quiet','--template=','--object-format=sha1','--initial-branch=main')
    def commit(n, title, *parents, changed=False, theme='light', count=5):
        labels = {"查看历史":"Show history","添加待办":"Add task",
                  "保存记忆":"Store lesson" if changed else "Save memory"}
        data = {"labels.json":json.dumps(labels,ensure_ascii=False),
                "guide.txt":"Show history. Add task. Save memory.",
                "layout.json":json.dumps(dict(theme=theme,rows=count))}
        entries=[]
        for path,text in sorted(data.items()):
            oid=git("hash-object","-w","--stdin",data=(text+'\n').encode())
            entries.append(f'100644 blob {oid}\t{path}\n')
        tree=git("mktree",data=''.join(entries).encode())
        stamp=f'2026-01-01T00:{n:02d}:00+0000'
        env['GIT_AUTHOR_DATE']=env['GIT_COMMITTER_DATE']=stamp
        return git('commit-tree',tree,*(x for p in parents for x in ('-p',p)),'-m',title)
    first=commit(0,'Start with three matching labels')
    fork=commit(1,'Show six rows',first,count=6)
    topic=commit(2,'Try a dark palette',fork,count=6,theme='dark')
    change=commit(3,'Refresh the memory button',topic,changed=True,count=6,theme='dark')
    feature=commit(4,'Use the slate palette',change,changed=True,count=6,theme='slate')
    trunk=commit(5,'Make room for status details',fork,count=7)
    before=commit(6,'Fit eight items in the queue',trunk,count=8)
    merge=commit(7,'Merge the settings refresh',before,feature,changed=True,count=8,theme='slate')
    last=commit(8,'Fit one more item',merge,changed=True,count=9,theme='slate')
    git("update-ref","refs/heads/main",last)
    git("update-ref","refs/tags/start",first)
    git("bundle","create",str(bundle),"refs/heads/main","refs/tags/start")
    print('edit',change,'integration',merge)
