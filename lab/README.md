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
