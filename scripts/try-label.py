"""Show how to check a translation test without changing the checkout."""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


def main():
    root = Path(__file__).resolve().parents[1]
    with tempfile.TemporaryDirectory() as folder:
        temp = Path(folder)
        for name in ('test_language.py', 'sky.py', 'desk.en.json', 'desk.html', 'Desk.swift',
                     'workbench.py', 'schedules.py', 'WORK_RULES.md', 'WORK_RULES.en.md',
                     'scripts/language.py'):
            (temp / name).parent.mkdir(exist_ok=True)
            shutil.copyfile(root / name, temp / name)

        command = [sys.executable, '-X', 'utf8', '-B', '-m', 'unittest',
                   'test_language.TestLanguage.test_memory_tab_matches_english_instructions']
        subprocess.run(command, cwd=temp, check=True)
        catalog = temp / 'desk.en.json'
        data = json.loads(catalog.read_text(encoding='utf-8'))
        data['自进化记忆'] = 'Example broken label'
        catalog.write_text(json.dumps(data), encoding='utf-8')
        broken = subprocess.run(command, cwd=temp, capture_output=True, encoding='utf-8')
        if (broken.returncode != 1 or 'AssertionError' not in broken.stderr
                or 'Example broken label' not in broken.stderr):
            sys.exit('Expected the memory label assertion to catch the temporary change.')
        print('PASS: the original label passed and the deliberately broken label was caught.')


if __name__ == '__main__':
    main()
