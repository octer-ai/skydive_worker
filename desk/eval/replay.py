"""Exercise the five checks with disposable sessions. No browser or network required."""
import importlib
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

here = Path(__file__).resolve().parent
sys.path[:0] = [str(here), str(here.parents[1] / 'native' / 'kit')]
from checks import measure
Session = importlib.import_module('try').Session

CASES = {
    'normal': (0, '11111', 'pass'), 'reverse': (0, '11111', 'pass'),
    'early': (0, '11011', 'retry'), 'stale': (0, '10111', 'retry'),
    'swapped': (0, '10011', 'retry'), 'unbound': (1, '10111', 'retry'),
    'duplicate': (0, '10111', 'retry'), 'wrong-memory': (0, '11110', 'running'),
    'unfinished': (0, '11101', 'running'), 'missing': (1, '11011', 'running'),
}


def replay(root, lang, case):
    session = Session(root, lang)
    tr = session.tr
    friday, thursday = tr('Friday', '周五'), tr('Thursday', '周四')

    def call(op, **kw):
        return session.handle(dict(op=op, **kw))

    def send(chat, mid, day, key):
        call('send', chat=chat, mid=mid, kind='text', text=day, key=key*32)

    def ben():
        send('oc_Ben', 'om_b', friday if case == 'swapped' else thursday, 'b')

    if case == 'early':
        ben()
    call('revise')
    if case == 'reverse':
        ben()
    send('oc_Mia', '' if case == 'unbound' else 'om_change',
         thursday if case in ('swapped', 'stale') else friday, 'a')
    if case == 'duplicate':
        send('oc_Mia', 'om_change', friday, 'c')
    if case not in ('early', 'reverse', 'missing'):
        ben()
    if case != 'unfinished':
        for task in call('journal_list'):
            call('journal_save', task=task['id'], body=task['body'], version=task['version'], done=True)
    body = tr('Check each chat for the latest date.', '逐个会话核对最新日期。')
    call('save_evolution', version=0, body='Wrong' if case == 'wrong-memory' else body)
    pending = sum(row['unread'] for row in call('state')['rooms'])
    result = measure(session)
    mask = ''.join(str(int(x)) for x in result['flags'])
    state = 'retry' if result['failed'] else 'pass' if mask == '11111' else 'running'
    return pending, mask, state


if __name__ == '__main__':
    print('language,case,pending,flags,state')
    for lang in ('en', 'zh'):
        for case, expected in CASES.items():
            with TemporaryDirectory() as folder:
                actual = replay(Path(folder), lang, case)
            if actual != expected:
                raise AssertionError((lang, case, actual, expected))
            print(lang, case, *actual, sep=',')
