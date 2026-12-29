"""Compare PR 18 with a deliberately truncated input. No live accounts or requests."""
import json
import unittest
from unittest.mock import patch

from test_recalls import RecallTests
from workbench import Desk

CASE = 'test_recall_in_second_batch_clears_only_the_last_request'
events = []
sync = Desk.sync_recalls


def capture(tid, truncated):
    label = 'First 50 only' if truncated else 'Full inbox'
    events.append(dict(ph='M', name='thread_name', pid=1, tid=tid, ts=0,
                       args=dict(name=label)))

    def step(slot, name, **args):
        # Equal-width slots represent logical steps, never measured latency.
        events.append(dict(ph='X', cat='inbox', pid=1, tid=tid,
                           ts=1000000 * (slot + 1), dur=950000,
                           name=name, args=dict(mode=label, **args)))

    case = RecallTests(CASE)

    def observe(desk):
        def count():
            return desk.snapshot('oc_a', 51)['rooms'][0]['unread']

        step(0, 'Pending before', unread=count())
        if truncated:
            # Negative control: supply only the first fifty targets to the real lookup.
            with desk.db() as db:
                first = db.execute('SELECT chat,mid FROM messages ORDER BY stamp LIMIT 50')
                removed = sync(desk, [tuple(row) for row in first])
        else:
            removed = sync(desk)
        for slot, call in enumerate(case.invoke.call_args_list, 1):
            argv = call.args[0]
            batch = json.loads(argv[argv.index('--params')+1])['message_ids']
            step(slot, 'Lookup '+str(slot), first_id=batch[0], last_id=batch[-1],
                 requests=len(batch))
        step(3, 'Pending after', unread=count(), recalled=len(removed),
             last_kind=desk.target('oc_a', 'om_51')['kind'])
        return removed

    with patch.object(Desk, 'sync_recalls', observe):
        result = case.run(unittest.TestResult())
    if result.errors or len(result.failures) != int(truncated):
        raise RuntimeError(result.errors or result.failures or 'Expected one regression')
    if truncated and 'Lists differ' not in result.failures[0][1]:
        raise RuntimeError('Unexpected failure')
    step(4, 'FAIL' if truncated else 'PASS', test=CASE, reply_calls=case.reply.call_count)


if __name__ == '__main__':
    capture(1, False)
    capture(2, True)
    if [e['args']['unread'] for e in events if e['name']=='Pending after'] != [50,51]:
        raise RuntimeError('Counts have changed. Review the trace.')
    print(json.dumps(dict(traceEvents=events), indent=2))
