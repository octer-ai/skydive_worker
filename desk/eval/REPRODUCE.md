# Zero pending, wrong deadline · Octer skydive_worker

[Try the desk](https://octer-ai.github.io/skydive_worker/desk/?check=1) · [中文版](https://octer-ai.github.io/skydive_worker/desk/?check=1&lang=zh) · [Source](https://github.com/octer-ai/skydive_worker/tree/gh-pages/desk/eval)

Run from the folder containing desk and native. Each run uses ten synthetic cases in English and Chinese. The CSV columns give the pending count, five binary checks and the final status. No live delivery or AI is involved.

在解压后的 desk-checks 目录执行。共十种情况，每种均有英文和中文。结果列出待处理数量、五项检查和最终状态。全部数据为模拟，不发送真实消息，不调用 AI。

```sh
python3 -IB desk/eval/replay.py
```

Read the [reference rows](results.csv). The checks in order are the date change, the poster reply, the invitation reply, both original tasks completed and a literal memory string saved. A wrong reply needs a fresh run. A wrong memory entry can still be corrected. Self-Evolving Memory lasts one session. [Octer RSI](https://octer.ai/rsi-lab) integration is planned.

五位分别对应改期、海报回复、邀请函回复、两个原始任务均完成、按要求写入记忆。回复错误需要重试，记忆写错仍能修改。试用版自进化记忆在刷新后重置。计划接入 Octer RSI。

## Optional · 在 Node 中比较 Pyodide

Node 24 and a local Pyodide 0.29.3 distribution with SQLite are required for this extra check. Use the [official release files](https://cdn.jsdelivr.net/pyodide/v0.29.3/full/). Put pyodide.js, pyodide.asm.js, pyodide.asm.wasm, pyodide-lock.json, python_stdlib.zip and the sqlite3 wheel named by the lockfile together. Pass that folder as the last argument. The script replaces asset fetching with reads from this kit, boots the actual worker code, dispatches the same events and compares the pending counts, flags and outcomes with the CSV.

可选对照测试需要 Node 24 和上面六个 Pyodide 运行文件。将最后一个参数替换为这些文件所在目录。脚本读取本地试用包，启动工作台使用的线程代码，并逐条对比 CSV。

```sh
node desk/eval/compare.mjs /path/to/pyodide
```
