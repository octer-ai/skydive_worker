"""Run the same operations as the offline window, with fictional inputs."""
from workbench import Feedback


def exercise(session):
    def dispatch(op, **args):
        return session.handle(dict(op=op,**args))

    def check(expected, actual):
        if expected!=actual:
            raise AssertionError((expected,actual))

    def pending(mia,ben):
        rooms=dispatch('state')['rooms']
        check({'Mia':mia,'Ben':ben},{r['title']:r['unread'] for r in rooms})
        print('Mia',mia,'Ben',ben)

    def blocked(op, **req):
        try:
            dispatch(op,**req)
        except Feedback:
            return
        raise AssertionError(op)

    pending(1,1)
    dispatch('revise')
    pending(1,1)
    reply=dict(op='send',kind='text',key='k'*32,chat='oc_Mia',mid='om_a',text='Friday')
    blocked(**reply)
    blocked(**dict(reply,mid='om_b'))
    blocked('send',kind='file')
    for op in ('save','passwords','download','initial_rules','history'):
        blocked(op)
    print('PASS · recall, wrong chat and live operations blocked')
    tasks=dispatch('journal_list')
    check(2,len(tasks))
    check({'om_change','om_b'},{row['source'] for row in tasks})
    dispatch(**dict(reply,mid='om_change'))
    pending(0,1)
    dispatch(**dict(reply,chat='oc_Ben',mid='om_b',text='Thursday',key='j'*32))
    pending(0,0)
    for row in tasks:
        dispatch('journal_save',task=row['id'],body=row['body'],version=row['version'],done=True)
    items=dispatch('journal_list',done=True)
    check(2,len(items))
    archive=dispatch('journal_archive',versions={r['id']:r['version'] for r in items},summary='Two deadlines')
    check(2,len(dispatch('archive_detail',archive=archive)['items']))
    check([],dispatch('journal_list',done=True))
    print('PASS · archive and tasks')
    body='Verify the latest request in the correct chat.'
    dispatch('save_evolution',version=0,body=body)
    blocked('save_evolution',version=0,body='stale')
    check(body,dispatch('rules')['evolution']['body'])
    print('PASS · session memory and stale edit')
