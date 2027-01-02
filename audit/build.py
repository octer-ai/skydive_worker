"""Run only the repository's disposable desk fixtures, never a real inbox."""
from pathlib import Path
import sqlite3,sys,tempfile
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'desk'/'eval'))
import replay

schema="""CREATE TABLE shifts(id TEXT PRIMARY KEY, pending INTEGER NOT NULL);
CREATE TABLE briefs(shift TEXT, room TEXT, seq INTEGER, due TEXT, recalled INTEGER);
CREATE TABLE replies(shift TEXT, room TEXT, seq INTEGER, said TEXT);
"""
query="""SELECT DISTINCT r.shift, r.room
FROM replies AS r
JOIN shifts AS s ON s.id = r.shift
JOIN briefs AS b ON b.shift = r.shift AND b.room = r.room
WHERE s.pending = 0 AND b.recalled = 0 AND b.due <> r.said
ORDER BY 1, 2"""

def generate():
    db=sqlite3.connect(':memory:')
    db.executescript(schema)
    for n,case in enumerate(replay.CASES):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder)
            result=replay.replay(root,'en',case)
            assert result==replay.CASES[case]
            src=sqlite3.connect(root/'practice.sqlite')
            shift=f'S{n+1:02}'
            db.execute("INSERT INTO shifts VALUES (?,?)",(shift,result[0]))
            for seq,chat,mid,own,kind,body in src.execute('SELECT rowid,chat,mid,own,kind,text FROM messages ORDER BY rowid'):
                room=chat.removeprefix('oc_')
                if own:
                    assert body in ('Thursday','Friday')
                    db.execute('INSERT INTO replies VALUES (?,?,?,?)',(shift,room,seq,body))
                else:
                    # The fake session knows the initial due date before the recall.
                    due={'om_change':'Friday','om_b':'Thursday','om_a':'Thursday'}[mid]
                    db.execute('INSERT INTO briefs VALUES (?,?,?,?,?)',(shift,room,seq,due,int(kind=='recalled')))
            src.close()
    db.commit()
    assert db.execute(query).fetchall()==[('S04','Mia'),('S05','Ben'),('S05','Mia')]
    assert db.execute('select count(*) from shifts where pending=0').fetchone()==(8,)
    path=here/'inbox.db'
    if path.exists():raise FileExistsError('Build in a fresh directory or move inbox.db aside')
    dest=sqlite3.connect(path)
    db.backup(dest)
    dest.close()
    print('rows',[(name,db.execute('SELECT count(*) FROM '+name).fetchone()[0]) for name in ('shifts','briefs','replies')])
    print('wrong dates',db.execute(query).fetchall())
    db.close()

if __name__=='__main__':generate()
