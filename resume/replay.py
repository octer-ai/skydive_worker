"""Stop our own writer around a file save. Exercise only synthetic data under a new temp root."""
import json
import multiprocessing
import os
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / 'worker'))
from workbench import Desk

NOTES = json.loads((HERE / 'notes.json').read_text(encoding='utf-8'))
STOP = 47
CASES = {
    'before': ('missing', 'CDEF'),
    'saved': ('verified', 'DEF'),
    'wrong': ('review', ''),
    'blank': ('review', ''),
    'duplicate': ('review', ''),
    'changed-earlier': ('verified', ''),
}


def desk(root):
    return Desk(dict(name='Demo', owner='ou_demo', bot='ou_bot', history=True), root / 'test.sqlite')


def note(root, label):
    return root / label / 'note.txt'


def save(root, label):
    with note(root, label).open('xb') as stream:
        stream.write(NOTES[label].encode())


def log(db, label, state, version):
    db.action(dict(op='journal_save', task=label.lower()*32, body=label+' '+state,
                   version=version, done=state == 'done'))


def writer(root, case):
    db = desk(root)
    for label in NOTES:
        (root / label).mkdir()
        log(db, label, 'queued', 0)
    for label in 'AB':
        save(root, label)
        log(db, label, 'done', 1)
    log(db, 'C', 'save requested', 1)
    if case == 'wrong':
        note(root, 'C').write_bytes(NOTES['B'].encode())
    elif case == 'blank':
        note(root, 'C').touch()
    elif case != 'before':
        save(root, 'C')
    if case == 'duplicate':
        (root / 'C' / 'copy.txt').write_bytes(NOTES['C'].encode())
    if case == 'changed-earlier':
        note(root, 'B').write_bytes(b'Newer manual edit.\n')
    # Leave without marking C done, even when the file was closed successfully.
    os._exit(STOP)


def inspect(root):
    result = {}
    for label, body in NOTES.items():
        folder = root / label
        target = note(root, label)
        entries = list(folder.iterdir())
        if not entries:
            result[label] = 'missing'
        elif entries == [target] and not target.is_symlink() and target.is_file() and target.read_bytes() == body.encode():
            result[label] = 'verified'
        else:
            result[label] = 'review'
    return result


def check(case):
    with tempfile.TemporaryDirectory(prefix='worker-six-') as temp:
        root = Path(temp)
        proc = multiprocessing.get_context('spawn').Process(target=writer, args=(root, case))
        proc.start()
        proc.join(30)
        if proc.is_alive():
            proc.terminate()
            proc.join()
            raise TimeoutError('Writer timed out')
        if proc.exitcode != STOP:
            raise RuntimeError('Unexpected writer exit')
        db = desk(root)
        rows = db.journal_list(True) + db.journal_list(False)
        journal = sorted((r['id'], r['body'], r['version']) for r in rows)
        state = inspect(root)
        todo = {row['body'][0] for row in db.journal_list(False)}
        done = {row['body'][0] for row in db.journal_list(True)}
        assert todo == set('CDEF') and done == set('AB')
        blocked = any(state[k] != 'verified' for k in done) or 'review' in state.values()
        missing = '' if blocked else ''.join(k for k in NOTES if k in todo and state[k]=='missing')
        assert (state['C'], missing) == CASES[case]
        # Model an explicit resume on disposable test files only.
        if not blocked:
            for label in missing:
                save(root, label)
            assert all(s == 'verified' for s in inspect(root).values())
            for row in db.journal_list(False):
                log(db, row['body'][0], 'done', row['version'])
            assert len(desk(root).journal_list(True)) == 6
        else:
            assert inspect(root) == state and len(desk(root).journal_list(False)) == 4
        print(f"{case:16}  AB done  CDEF open  B={state['B']:8} C={state['C']:8}  {('created '+missing) if missing else 'manual review, no writes'}")
        return journal


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Run without -O to enable checks.')
    snapshots = [check(c) for c in CASES]
    assert all(s == snapshots[0] for s in snapshots)
    print('PASS: same task IDs, bodies, versions and done flags across all six interruptions.')
