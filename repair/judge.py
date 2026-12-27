"""Apply only the four fixed teaching mutations, then run the original test."""
from pathlib import Path
import json
import sys
from types import ModuleType
import unittest

root = Path(__file__).resolve().parent / 'src'
sys.path.insert(0, str(root))
sys.modules['sky'] = ModuleType('sky')  # No native desktop in this exercise.
source = {name: (root / (name + '.py')).read_text()
          for name in ('transport', 'workbench', 'case')}
edits = [
    ('workbench', '(Path(tmp)/text).write_bytes(data)', "(Path(tmp)/req['filename']).write_bytes(data)"),
    ('transport', "'file=./'+filename", "'file=./'+'other.MOV'"),
    ('transport', "file_type='stream', file_name=filename", "file_type='stream', file_name='other.MOV'"),
    ('workbench', "kind=kind,text=text,resource='',parent=mid", "kind=kind,text=req['filename'],resource='',parent=mid"),
]

def check(mask):
    if not isinstance(mask, int) or not 0 <= mask <= 15:
        raise ValueError('Unknown challenge')
    files = source.copy()
    for i, (name, original, mutant) in enumerate(edits):
        if mask & (1 << i):
            assert files[name].count(original) == 1
            files[name] = files[name].replace(original, mutant)
    for name, text in files.items():
        module = sys.modules[name] = ModuleType(name)
        module.__file__ = str(root / (name + '.py'))
        exec(compile(text, module.__file__, 'exec'), module.__dict__)
    result = unittest.TestResult()
    module.TestDesk('test_renamed_mov_uses_one_name_from_upload_to_history').run(result)
    if result.testsRun != 1 or result.skipped:
        raise RuntimeError('Expected one test')
    trace = '\n'.join(message for _, message in result.errors + result.failures)
    # Only show the assertion or missing file, never a temporary directory.
    if 'FileNotFoundError:' in trace:
        reason = 'FileNotFoundError · ' + trace.split('FileNotFoundError:')[1].splitlines()[0].split('/')[-1].rstrip("'")
    elif 'AssertionError:' in trace:
        reason = 'AssertionError: ' + trace.split('AssertionError:')[1].splitlines()[0]
    elif not result.wasSuccessful():
        raise RuntimeError(trace)
    else:
        reason = 'TestDesk · 1 test passed'
    return json.dumps({'pass': result.wasSuccessful(), 'detail': reason})
