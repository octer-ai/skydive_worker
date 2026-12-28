"""Run beside a checkout of 6bf0c44. Pass the checkout as the only argument.
Only a disposable copy is modified. Uses unittest with its fake transport.
"""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

TEST = 'test_recalls.RecallTests.test_recall_between_attachments_keeps_first_receipt'
MARK = '        # Keep a tombstone'
CASES = [
    ('Close early', "if source and not req.get('more'):", 'if source:', 77),
    ('Skip the final check',
     'if source and fs.MID.fullmatch(source) and self.sync_recalls([(chat,source)],verified=True):',
     "if req.get('more') and source and fs.MID.fullmatch(source) and self.sync_recalls([(chat,source)],verified=True):", 79),
    ('Lose the receipt', MARK,
     '        db.execute("DELETE FROM messages WHERE parent=? AND chat=?", (mid,chat))\n' + MARK, 87),
    ('Close other chats', MARK,
     '        db.execute("UPDATE messages SET handled=1")\n' + MARK, 89)
]


def run(folder, label, expected_line):
    proc = subprocess.run(
        [sys.executable, '-X', 'utf8', '-B', '-m', 'unittest', TEST],
        cwd=folder, capture_output=True, text=True, encoding='utf-8', timeout=20)
    log = proc.stdout + proc.stderr
    if expected_line is None and proc.returncode == 0 and 'Ran 1 test' in log:
        print(label, 'PASS')
        return
    if (proc.returncode != 1 or 'FAILED (failures=1)' not in log or
            'AssertionError:' not in log or
            f'test_recalls.py", line {expected_line},' not in log):
        raise RuntimeError(log)
    error = next(s for s in log.splitlines() if s.startswith('AssertionError:'))
    print(label, 'caught at line', expected_line, error)


def main():
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python3 -I replay.py /path/to/skydive_worker')
    src = Path(sys.argv[1]).resolve()
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        for name in ['test_recalls.py', 'test_bridge.py', 'bot.py', 'workbench.py',
                     'schedules.py', 'sky.py', 'transport.py']:
            shutil.copyfile(src / name, work / name)
        path = work / 'workbench.py'
        original = path.read_text(encoding='utf-8')
        run(work, 'Original', None)
        for label, before, after, line in CASES:
            if original.count(before) != 1:
                raise ValueError('Use revision 6bf0c44. Source anchor changed.')
            path.write_text(original.replace(before, after), encoding='utf-8')
            run(work, label, line)
        path.write_text(original, encoding='utf-8')
        run(work, 'Restored', None)


if __name__ == '__main__':
    main()
