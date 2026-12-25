"""Trial-only adapter. No access to ChatGPT settings, local files or the network."""
import re

CREDENTIAL = re.compile(r'(?i)(password|密码|token|secret|api[_ -]?key)\s*[:=]')


def synced(*args):
    return False


def preferences():
    return dict(value='Practice only · 仅供试用',memory='',overhead=100,
                budgets=dict(rules=3000,memory=2900,evolution=4000),revision='local')


def recovery(revision):
    return None


def sync(*args, **kwargs):
    if not kwargs.get('memory_only'):
        raise ValueError('Trial supports only session memory')
    if len(kwargs['evolution'].encode('utf-8'))>4000:
        from workbench import Feedback
        raise Feedback('4000 bytes maximum · 上限 4000 字节')
