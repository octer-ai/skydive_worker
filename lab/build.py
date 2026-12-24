"""Build with python3 build.py /path/to/skydive_worker from a checkout of gh-pages."""
import subprocess, sys, zipfile
from pathlib import Path

revision = '2386230d8ec95dcc0ccf6038ebae05a73644ff31'
here = Path(__file__).resolve().parent
entry = b'''from replay import replay, DEFAULT
import sys, json
if len(sys.argv) > 2 or sys.argv[1:] == ['--help']:
    print("python3 worker.pyz [sequence] | a/b: reply A/B, x: wrong chat, d: duplicate A, f: timeout A, r: recall A, t: reply to context")
else:
    for row in replay(sys.argv[1] if sys.argv[1:] else DEFAULT):
        print(json.dumps(row))
'''
with zipfile.ZipFile(here/'worker.pyz','w') as archive:
    def write(name, data):
        archive.writestr(zipfile.ZipInfo(name), data, compress_type=zipfile.ZIP_DEFLATED)
    for name in ('workbench.py', 'transport.py', 'schedules.py', 'sky.py', 'LICENSE'):
        write(name, subprocess.check_output(['git', '-C', sys.argv[1], 'show', f'{revision}:{name}']))
    write('replay.py', (here/'replay.py').read_bytes())
    write('__main__.py', entry)
