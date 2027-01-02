"""Check the staged resolution in a disposable workshop clone."""
import ast
import subprocess
import sys
import tempfile
from pathlib import Path

def git(*args):
    return subprocess.check_output(['git', *args])

if git('ls-files', '-u'):
    sys.exit('Unresolved. Edit test_month.py and run git add test_month.py / 编辑后放入暂存区。')
if git('diff', '--name-only', '--', 'test_month.py'):
    sys.exit('Stage your latest changes / 请暂存最后的改动。')

def methods(source):
    tree = ast.parse(source)
    return [ast.dump(node) for node in ast.walk(tree)
            if isinstance(node, ast.FunctionDef) and node.name.startswith('test_')]

candidate = git('show', ':test_month.py')
expected = []
for branch in ['main', 'cutoff']:
    expected.extend(methods(git('show', 'origin/' + branch + ':test_month.py')))
try:
    actual = methods(candidate)
except SyntaxError:
    sys.exit('Check markers and indentation / 检查冲突标记和缩进。')
if sorted(actual) != sorted(expected):
    sys.exit('Keep all three original test methods exactly once / 三个测试方法各保留一次。')

with tempfile.TemporaryDirectory() as temp:
    Path(temp, 'test_month.py').write_bytes(candidate)
    Path(temp, 'calendar_worker.py').write_bytes(git('show', 'origin/main:calendar_worker.py'))
    result = subprocess.run([sys.executable, '-B', '-m', 'unittest', '-v', 'test_month'],
                            cwd=temp, capture_output=True)
    sys.stderr.buffer.write(result.stderr)
    if result.returncode or b'Ran 3 tests ' not in result.stderr or b'skipped' in result.stderr:
        sys.exit('Expected three passing tests / 应有三个测试通过。')
print('3/3  Both contributions survived. / 两份贡献均已保留。')
