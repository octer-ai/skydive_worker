"""Run with python3 test_check.py. Uses temporary sparse files and a mock Dropzone host."""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock
import runpy

dz = Mock()
items = []
entry = Path(__file__).parent / 'Worker Attachment Check.dzbundle' / 'action.py'
action = runpy.run_path(str(entry), init_globals={'dz': dz, 'items': items})
M = 1024 * 1024
with TemporaryDirectory() as folder:
    root = Path(folder)
    for filename, size, expected in [
        ('empty', 0, 'Empty'), ('cut, final.mov', 5, 'Attachment'),
        ('cut_ final.mov', 6, 'Attachment'), ('a.JPG', 10*M, 'Image or attachment'),
        ('b.webp', 10*M+1, 'Attachment (over 10 MiB)'),
        ('c.zip', 30*M, 'Attachment'), ('d.zip', 30*M+1, 'Over 30 MiB'),
        ('bad\n\u202e.txt', 1, 'Attachment')
    ]:
        path = root / filename
        with path.open('wb') as f:
            f.truncate(size)
        items.append(str(path))
        assert action['check'](path)[1] == expected
    link = root / 'link'
    link.symlink_to(root / 'a.JPG')
    items.extend(map(str, (link, root, root / 'missing')))
    action['dragged']()
    title, body = dz.alert.call_args.args
    assert title == '6 of 11 fit as attachments'
    assert '2 files share names' in body and '3 more' in body
    assert 'Unavailable' in body and body.count('Skipped') == 2
    assert 'bad??.txt' in action['report']([items[7]])[1]
    assert str(root) not in body and 'Matching name' in body
    assert dz.url.call_args.args == (False,)
    key = action['staged_name']
    assert key('é.png') == key('e\u0301.png')
    assert key(' .. ') == 'attachment'
    assert key('a' + 'z'*75) == key('b' + 'z'*75)
    assert not action['report']([items[1]])[1].count('Matching name')
    action['clicked']()
    assert dz.alert.call_count == 2 and dz.finish.call_count == 2
    assert dz.url.call_count == 2 and not dz.text.called
    print(title, body, 'PASS · mocked callbacks', sep='\n')
