"""python3 build.py PATH_TO_WORKER_CHECKOUT"""
import os
from pathlib import Path
import subprocess
import tempfile
import sys
from zipfile import ZipFile, ZIP_DEFLATED

out = Path(__file__).resolve().parent
repo = Path(sys.argv[1]).resolve()
def source(name):
    return subprocess.check_output(['git','-C',str(repo),'show','7bfcfe5:'+name])

s = source('schedules.py').decode()
engine = ('# Extracted from skydive_worker at 7bfcfe5, MIT. Valid dates only.\n'
          'import calendar\nfrom datetime import datetime, timedelta\n\n'
          'class Invalid(ValueError):\n    pass\n\n\n' +
          s[s.index('def parse('):s.index('def validate(')])
base = '''import unittest
from calendar_worker import next_run, iso, parse


class Month(unittest.TestCase):
    def due(self, start, lower, end):
        row = dict(start=start, end=end, cadence="monthly")
        return iso(next_run(row, parse(lower)))
'''
variants = {
'main': '''
    def test_restore_after_february(self):
        start = '2026-12-31T08:30'
        end = '2027-03-31T08:30'
        self.assertEqual(self.due(start, '2027-02-01T00:00', end), '2027-02-28T08:30')
        self.assertEqual(self.due(start, '2027-03-01T00:00', end), '2027-03-31T08:30')
''',
'cutoff': '''
    def test_stop_one_minute_early(self):
        self.assertIsNone(self.due('2027-01-31T09:00', '2027-02-01T00:00', '2027-02-28T08:59'))

    def test_keep_exact_minute(self):
        self.assertEqual(self.due('2027-01-31T09:00', '2027-02-01T00:00', '2027-02-28T09:00'),
                         '2027-02-28T09:00')
'''}
with tempfile.TemporaryDirectory() as work:
    env = dict(os.environ, GIT_AUTHOR_DATE='2027-01-01T12:00:00Z',
               GIT_COMMITTER_DATE='2027-01-01T12:00:00Z',
               GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM='1')
    def git(*args):
        subprocess.run(['git','-c','user.name=Worker Lab','-c','user.email=lab@example.invalid',*args],
                       cwd=work, check=True, env=env)
    git('init','-b','main')
    Path(work,'LICENSE').write_bytes(source('LICENSE'))
    Path(work,'calendar_worker.py').write_text(engine,encoding='utf-8')
    f = Path(work,'test_month.py')
    f.write_text(base)
    git('add','.')
    git('commit','-m','Use Worker monthly calendar logic')
    for name, body in variants.items():
        if name == 'cutoff':
            git('checkout','-b','cutoff','main^')
        f.write_text(base + body)
        git('commit','-am','Practice '+name+' cases')
    git('checkout','main')
    git('bundle','create','lesson.bundle','main','cutoff','HEAD')
    with ZipFile(out/'worker-merge.zip','w',ZIP_DEFLATED) as z:
        for name in ('check.py','README.md'):
            z.write(out/name,name)
        z.write(Path(work,'lesson.bundle'),'lesson.bundle')
