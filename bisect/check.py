"""Use with git bisect start --no-checkout. Inspect data, never run code from a revision."""
import json
import subprocess
import sys


def read(name):
    return subprocess.check_output(['git','cat-file','blob','BISECT_HEAD:'+name]).decode()


try:
    labels = json.loads(read('labels.json'))
    instructions = read('guide.txt')
    bad = [labels[key] for key in ('查看历史','添加待办','保存记忆')
           if not labels[key] or labels[key] not in instructions]
except (OSError, subprocess.CalledProcessError, KeyError, ValueError, TypeError) as error:
    print(error, file=sys.stderr)
    sys.exit(128)
print('Missing from guide: '+', '.join(bad) if bad else 'All labels match')
sys.exit(1 if bad else 0)
