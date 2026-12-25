"""Audit the five-event teaching dataset with Python 3.9+ and standard SQLite."""
from itertools import permutations
from pathlib import Path
import sqlite3
import sys

def check(db):
    total = both = timeouts = 0
    for order in permutations('adfrb'):
        seq = ''.join(order)
        rows = db.execute("""SELECT step, event, outcome, pending_a, pending_b
          FROM steps WHERE sequence=? ORDER BY step""", (seq,)).fetchall()
        if len(rows) != 6:
            raise ValueError((seq, 'expected six snapshots', len(rows)))
        sent = set()
        for i, row in enumerate(rows):
            op = seq[i-1] if i else ''
            before = seq[:max(i-1, 0)]
            after = seq[:i]
            open_a = not any(c in before for c in 'ar')
            expected = {
                '':'start', 'a':'sent' if open_a else 'skip',
                'b':'sent', 'd':'duplicate',
                'f':'timeout' if open_a else 'skip', 'r':'removed'
            }[op]
            want = (i, op, expected, int(not set(after).intersection('ar')), int('b' not in after))
            if row != want:
                raise ValueError((seq, 'step', i, 'observed', row, 'expected', want))
            if row[2] == 'sent':
                sent.add(op)
            timeouts += row[2] == 'timeout'
        total += 1
        both += sent == {'a', 'b'}
    if db.execute('SELECT COUNT(*) FROM steps').fetchone()[0] != total * 6:
        raise ValueError('Unexpected rows')
    return total, both, timeouts

def main(path):
    # Only touch the public teaching dataset. The negative control is in memory.
    with sqlite3.connect(path.resolve().as_uri()+'?mode=ro', uri=True) as original:
        print('orders, both sent, timeout attempted:', check(original))
        with sqlite3.connect(':memory:') as copy:
            original.backup(copy)
            copy.execute("UPDATE steps SET pending_b=0 WHERE sequence='rdafb' AND step=1")
            try:
                check(copy)
            except ValueError as error:
                if error.args[0][:3] != ('rdafb','step',1):
                    raise
                print('Negative control caught:', error)
            else:
                raise RuntimeError('Corruption went undetected')

if __name__ == '__main__':
    main(Path(sys.argv[1] if len(sys.argv)>1 else 'orders.db'))
