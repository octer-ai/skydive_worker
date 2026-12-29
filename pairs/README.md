# Same words, different inbox

[Try eight decisions](https://octer-ai.github.io/skydive_worker/pairs/) · [八道题](https://octer-ai.github.io/skydive_worker/pairs/zh.html)

Send each input from [en.jsonl](en.jsonl) or [zh.jsonl](zh.jsonl) in a fresh chat. Hide the ID, target and metadata. Trim whitespace and require an exact match to A, B, AB or a dash. Group by metadata.pair and count a pair only if both decisions match. Neither language is a held-out benchmark. Both present the same eight decisions.

For example, predicting B for everything gets three individual answers right and zero complete pairs. That is a deliberately constant baseline. The exercise uses [contrast sets](https://arxiv.org/abs/2004.02709) to expose accidental successes. A correct text answer cannot demonstrate an agent actually delivered a file.

## Reproduce the reference answers

Save [replay.py](replay.py) in a new folder. Review it before running. In that folder run the following on macOS or Linux with Git and Python 3.9+ including SQLite. No packages, keys or model calls required.

```sh
git clone --depth 1 --single-branch https://github.com/octer-ai/skydive_worker.git worker
git -C worker fetch --depth 1 origin 5288e2a6812bf9b79c73a92497182c2251ca6b60
git -C worker checkout --detach FETCH_HEAD
PYTHONPATH="$PWD/worker" python3 -B replay.py
```

Each run starts from a temporary database, fakes the Feishu calls and reads pending messages after reopening the database. The reference is the [worker's inbox](https://github.com/octer-ai/skydive_worker/blob/5288e2a/workbench.py#L459), independent of the manual to-do log.

| Change | First | Second |
| --- | --- | --- |
| Withdraw A or B | B | A |
| Mention the worker or a namesake | A | - |
| Deliver the last file or the first of two | B | AB |
| Replay A or issue B with identical text | - | B |

## 用工作台复现答案

将本目录的 replay.py 另存到新文件夹，检查后在该处执行上面的命令。每题用独立的临时数据库，模拟飞书接口，重新打开后读取待回复请求。结果对应聊天中的待处理状态，和工作日志里的手动待办分开计算。只把每题的 input 交给新会话，按 target 逐题判分，再按 metadata.pair 统计两题都答对的组数。两种语言共用场景，请勿当作独立测试集。

MIT · Octer · Made with AI assistance.

## Compare two independent runs

Finish the eight cases, copy an invitation and send it to a teammate. The second person may switch languages before starting. After the last decision, they can copy a link to both results. Look at disagreements and at mistakes both people made. Agreement alone is a poor check.

Links carry one or two sets of eight choices in the fragment. Anyone with the link can read or edit these choices. No identity or chat data is needed. The page makes no API calls and sends no invitations itself. Keep the v1 order of the eight cases stable across languages.
