"""Test the task against the actual practice database using a controlled clock."""
import importlib
import math
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'native'/'kit'))
from dispatch import Dispatch
Session = importlib.import_module('try').Session


def run(root, lang, seed, case):
    s = Session(root, lang)
    tick = [0]
    game = Dispatch(s, seed, lambda:tick[0])
    (a,x), (b,y) = game.orders.items()

    def state(chat=a):
        return game.handle(dict(op='state', chat=chat, count=50))

    def send(chat, r, digit=None, mid=None):
        game.handle(dict(op='send', kind='text', chat=chat, mid=r['mid'] if mid is None else mid,
                         text=str(digit or math.ceil(r['final']/r['size'])), key='k'*24+str(int(tick[0]*100))))

    assert len(state()['rooms'])==2
    assert sum(r['initial']!=r['final'] for r in (x,y))==1
    assert x['opens'] < x['closes'] < y['opens'] < y['closes']
    assert math.ceil(x['final']/x['size'])!=math.ceil(y['final']/y['size'])
    tick[0] = x['opens']-1
    assert not any(r['unread'] for r in state()['rooms'])
    if case=='early':
        send(a,x,mid=x['old'])
    elif case=='late':
        tick[0]=x['closes']
    else:
        tick[0]=x['opens']
        assert any(m['mid']==x['mid'] for m in state()['messages'])
        if case=='wrong':
            send(a,x,digit=99)
        elif case=='noquote':
            send(a,x,mid='')
        elif case=='cross':
            send(b,y,mid=y['old'])
        else:
            send(a,x)
            tick[0]=y['opens']
            assert any(m['mid']==y['mid'] for m in state(b)['messages'])
            if case=='duplicate':
                send(a,x)
            elif case=='late2':
                tick[0]=y['closes']
            else:
                tick[0]=y['closes']-.01
                send(b,y)
    data=state()['dispatch']
    assert data['ended'] and data['passed']==(case=='ok'), (case,data)
    if case=='ok':
        with s.desk.db() as db:
            assert [tuple(v) for v in db.execute('SELECT chat,parent FROM messages WHERE own=1 ORDER BY rowid')]==[(a,x['mid']),(b,y['mid'])]
    return data['label']


if __name__=='__main__':
    for lang in ('en','zh'):
        for case in ('ok','early','late','late2','wrong','noquote','cross','duplicate'):
            for seed in range(8):
                with TemporaryDirectory() as root:
                    result = run(Path(root), lang, seed, case)
            print(lang,case,'x8',result)
