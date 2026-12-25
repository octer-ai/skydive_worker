"""Build a public SQLite teaching dataset from five synthetic Worker events."""
import itertools
from pathlib import Path
import sqlite3
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here/'worker.pyz'))
from replay import replay

def build():
    database = here/'orders.db'
    # Build from an empty database. Never open a configured Worker store.
    con = sqlite3.connect(':memory:')
    con.executescript("""
    CREATE TABLE steps (
        sequence TEXT, step INTEGER, event TEXT, outcome TEXT,
        group_state TEXT, private_state TEXT, pending_a INTEGER, pending_b INTEGER,
        PRIMARY KEY(sequence, step)
    );
    CREATE TABLE runs (
        sequence TEXT PRIMARY KEY, final_pending INTEGER, sent_a INTEGER,
        sent_b INTEGER, timed_out INTEGER, skipped INTEGER, replay_url TEXT
    );
    CREATE TABLE legend (code TEXT PRIMARY KEY, event TEXT, note TEXT);
    """)
    con.executemany('INSERT INTO legend VALUES (?,?,?)',[
        ('a','Try group reply','Skipped after recall'),
        ('b','Try private reply','Belongs to a different request'),
        ('d','Repeat group event','Uses the same message ID'),
        ('f','Simulate reply timeout in group','Skipped if group no longer pending'),
        ('r','Recall group request','May follow a simulated reply'),
    ])
    for order in itertools.permutations('adfrb'):
        s = ''.join(order)
        rows = replay(s)
        for i,row in enumerate(rows):
            prefix=s[:i]
            expected=[int('r' not in prefix and 'a' not in prefix), int('b' not in prefix)]
            if row['queue'] != expected:
                raise ValueError((s,i,row,expected))
            con.execute("INSERT INTO steps VALUES (?,?,?,?,?,?,?,?)",
                        (s,i,row['action'],row['outcome'],row['a'],row['b'],*row['queue']))
        sent={r['action'] for r in rows if r['outcome']=='sent'}
        con.execute("INSERT INTO runs VALUES (?,?,?,?,?,?,?)",(
            s,sum(rows[-1]['queue']),int('a' in sent),int('b' in sent),
            sum(r['outcome']=='timeout' for r in rows),
            sum(r['outcome']=='skip' for r in rows),
            'https://octer-ai.github.io/skydive_worker/lab/#'+s))
    con.commit()
    if database.exists():
        raise FileExistsError('Move the previous orders.db out of this directory before rebuilding.')
    with sqlite3.connect(database) as target:
        con.backup(target)
    print(con.execute('select count(*),sum(sent_a),sum(sent_b),sum(timed_out),sum(final_pending) from runs').fetchone())
    con.close()

if __name__ == '__main__':
    build()
