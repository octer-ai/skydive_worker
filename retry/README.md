# One missing file · 一份附件没有送达

[Compare the receipts](https://octer-ai.github.io/skydive_worker/retry/) · [中文回放](https://octer-ai.github.io/skydive_worker/retry/zh.html) · [Source for the Mac app](https://github.com/octer-ai/skydive_worker)

Read the [practice adapter](practice.py) before running the exercise. With [uv](https://docs.astral.sh/uv/) and Python 3.9+ with SQLite, run the command in a terminal. It fetches our wheel and uses an isolated environment. uv may cache it or download a Python runtime. No PyPI registration is needed.

运行前请先看[演练代码](practice.py)。准备 uv 和支持 SQLite 的 Python 3.9 以上版本，在终端运行第二条命令。uv 会下载并缓存练习包，在隔离环境里运行，可能另外下载 Python。也可以只看上面的回放。

```sh
uvx --from 'https://octer-ai.github.io/skydive_worker/retry/octer_worker_retry-0.1.0-py3-none-any.whl#sha256=2d794bed3de350ef972493a2ca03167fa9ec0e2509095670b977583a2f6a44c7' worker-retry
uvx --from 'https://octer-ai.github.io/skydive_worker/retry/octer_worker_retry-0.1.0-py3-none-any.whl#sha256=2d794bed3de350ef972493a2ca03167fa9ec0e2509095670b977583a2f6a44c7' worker-retry --zh
```

Tested on macOS with Python 3.9 and uv 0.14.0. If you prefer a local wheel, [download it](octer_worker_retry-0.1.0-py3-none-any.whl), inspect it as a ZIP, verify the SHA-256 below, then run `uvx --offline --from ./octer_worker_retry-0.1.0-py3-none-any.whl worker-retry` with Python already installed.

SHA-256 `2d794bed3de350ef972493a2ca03167fa9ec0e2509095670b977583a2f6a44c7`

## What runs · 实际运行范围

The exercise uses the [workbench and transport code at 62b3347](https://github.com/octer-ai/skydive_worker/tree/62b3347). The [build script](build.py) only adjusts sibling imports in these modules. The adapter creates a disposable SQLite database and sends one-byte fictional fixtures through the actual delivery logic. It replaces identity checks, recall lookup, logging and the Feishu CLI with test doubles. No real bot, desktop access, API key or workflow changes. It prints a proposed memory rule without writing any memory.

模拟场景中，清单先送达，随后视频在上传阶段失败。选 1 保留同一个任务和视频的发送标识，选 2 模拟手动新建一批发送，选 3 保留待处理状态。结果来自临时数据库和模拟收件箱，不代表飞书实际网络端的去重行为。演练不写入自进化记忆，也不会发送真实消息。

Option 2 deliberately starts a fresh batch with new keys. The real [composer](https://github.com/octer-ai/skydive_worker/blob/62b3347/desk.html#L1350-L1371) removes confirmed parts from its draft. Treat a timeout after submitting a reply differently from a failed upload. Check delivery first.

## Reproduce · 复现

From this directory with Git, Python, the build module and a checkout containing the linked revision, use an empty output path.

```sh
python3 build.py /path/to/skydive_worker ./build-demo
python3 -m build --wheel ./build-demo
```

[English terminal capture](en.cast) · [中文终端记录](zh.cast). These are asciicast v2 recordings of two scripted choices. The displayed command is shorthand for the wheel run through uvx. Pauses give time to read. The comparison page reads their text locally. MIT license in the wheel and [source branch](../LICENSE).
