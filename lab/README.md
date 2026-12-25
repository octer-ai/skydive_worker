# Same queue, two Python runtimes

[Run five events in the browser](https://octer-ai.github.io/skydive_worker/lab/?lang=en#xdfrb) · [中文实测](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#xdfrb) · [Worker for Mac](https://github.com/octer-ai/skydive_worker)

A group mention and a private request start with one pending message each. Try these events in any order. The browser rebuilds the temporary SQLite database on each step, so undo can replay a shorter sequence. Copy a link to reproduce an event sequence without sharing real messages.

| Code | Event | Pending A / B in this order |
|---|---|---|
| x | Attempt to reply to the group message in a private chat | 1 / 1 |
| d | Replay the group's event ID | 1 / 1 |
| f | Time out the group reply | 1 / 1 |
| r | Recall the group request | 0 / 1 |
| b | Deliver the private reply to a simulated transport | 0 / 0 |

Try `xtdfab` to include an untagged group note (`t`) and retry a failed reply (`a`). Use up to 16 codes.

## Run it without a browser

[Download the archive](https://octer-ai.github.io/skydive_worker/lab/worker.pyz) or inspect it with a ZIP viewer. From this directory, use Python 3.9+ with SQLite.

```sh
python3 -I worker.pyz xdfrb
```

Each line is a JSON record. Compare the last two counts in `queue` with the browser's event log. To rebuild, use a checkout containing [the original revision](https://github.com/octer-ai/skydive_worker/commit/2386230d8ec95dcc0ccf6038ebae05a73644ff31) and run `python3 build.py /path/to/skydive_worker`.

The archive contains the original workbench, transport, sky and schedules modules, an MIT license and a [test adapter](replay.py). The adapter substitutes delivery, remote identity and recall checks, and desktop sync. Recall events directly invoke the store's recall handler. Skipping repeated actions on completed items is a lab control. This experiment tests local routing with synthetic messages. It cannot verify remote delivery, authorization, Skydive decisions or behavior after a desktop restart.

The [web worker](engine.js) downloads Pyodide and SQLite from jsDelivr on demand and imports the same archive from the browser's virtual filesystem. The fragment carries event codes. No account or analytics is needed.

## Ask a browser assistant to reproduce a routing bug

Open [the WebMCP example](https://octer-ai.github.io/skydive_worker/lab/?lang=en#agent) with an assistant that can use page tools. Ask it to run `replay_worker_queue` with `{"events":"xdfrb"}` and report which step cleared each pending request. Compare its trace with the table above or the offline archive.

The tool accepts only the seven synthetic event codes, in sequences of 1–16 letters. Each call creates a fresh web worker, loads Pyodide and SQLite from jsDelivr, runs the same local archive and discards its database. It does not read your replay, touch the Mac app or send messages. The tool returns a JSON string with the trace, queue order and a replay link. The manual controls work without WebMCP.

## 120 orders

[Predict and run in your browser](https://octer-ai.github.io/skydive_worker/lab/?lang=en#orders) · [先猜再测](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#orders) · [SQLite](https://octer-ai.github.io/skydive_worker/lab/orders.db)

A zero count can hide two different histories. Try [reply before recall](https://octer-ai.github.io/skydive_worker/lab/?lang=en#adrfb) and [recall before reply](https://octer-ai.github.io/skydive_worker/lab/?lang=en#rdafb). Click **Replay 5 steps** in each. Inspect the event log, including skipped attempts.

The browser enumerates all permutations of a group reply attempt, a duplicate delivery event, a simulated timeout, a recall and a private reply. Each run starts with a fresh local database. The adapter skips attempts to reply to an already answered or recalled group request. These are ordered simulations, with no real network or concurrency. The event orders have equal weight by design. The counts cannot estimate production failure rates.

**Explore the records** in a SQLite client. Each run contributes one starting row and five subsequent rows to `steps`. In `runs`, `sent_a` and `sent_b` record whether the simulated transport returned success at any step. `legend` describes the event codes.

```sql
SELECT final_pending, sent_a, sent_b, COUNT(*) AS runs
FROM runs GROUP BY 1, 2, 3;

SELECT sequence, step, event, outcome, pending_a, pending_b
FROM steps WHERE sequence IN ('adrfb', 'rdafb')
ORDER BY sequence, step;
```

All 120 end with zero pending. Only 60 have both replies. In 40 orders the timeout attempt happens while A is still pending. To regenerate, copy [orders.py](orders.py) and [worker.pyz](worker.pyz) to an empty directory and run `python3 -I orders.py` with Python 3.9+ and SQLite. The script checks the pending counts at every step.

**中文**　群里先回复再撤回，和先撤回再尝试回复，最后待回复数都是零。区别在于第二种情况下，模拟器会跳过发送。用上面的 SQL 查 120 组顺序，60 组两边都发过模拟回复，40 组真正执行了超时模拟。每种顺序只跑一次，不能把这些数字当成线上送达率。每组有一个起始状态和五个事件状态。数据全为虚构，不含真实会话。

[中文教程 · 用 Python 和 SQLite 重算回复数，故意改错一行做对照](orders.zh-CN.md)

## Recall a request from a second tab

[Open the two-tab exercise](https://octer-ai.github.io/skydive_worker/lab/?lang=en#pair) · [中文双窗口实测](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#pair)

1. Start the lab. On the same device and in the same browser profile, use **Open teammate tab**. Leave the desk open.
2. In the teammate tab, select **Recall A**. The desk should now show A recalled, B pending. Return to the desk and reply to B. Both tabs should report B replied. Only B received a simulated reply.
3. Reset, then answer A from the desk first. The teammate can no longer use the recall button for a pending request. This limit is part of the exercise. See **120 orders** above for the late-recall case.

The desk accepts only three fictional events from the companion tab, one at a time. It checks the current revision, runs the existing Python replay and sends back the simulated state over a [BroadcastChannel](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API). A newly opened desk has a different channel. A replay URL shares the event sequence, never the channel. There is no real chat, concurrent desktop execution or remote pairing. Without cross-tab support, use the desk buttons directly.
