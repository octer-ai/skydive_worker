# 待回复数归零，两位同事都收到回复了吗？用 Python 和 SQLite 穷举 120 种事件顺序

Octer 团队 · 使用 AI 辅助撰写和验证。文中结果可以离线复算。

一个群里有人要通告单，另一位同事在私聊里要场地图。两条请求都进了工作台。你打开监控页面，看见两个会话的待回复数都从 1 降到了 0。现在要给日报填“成功回复数”，你会填几？

我们给开源项目 [skydive_worker](https://github.com/octer-ai/skydive_worker) 的消息处理代码做了一组实验。**有两条执行路径，连每一步的待回复数都一样，成功发送的次数却不同。** 只多存几次计数快照也解决不了这个问题。

[在浏览器先猜再跑](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#orders) · [下载 84 KiB 的 SQLite 样本](https://octer-ai.github.io/skydive_worker/lab/orders.db) · [独立校验脚本](audit.py)

## 两条看起来一模一样的曲线

A 是群里的请求，B 是私聊。两条路径仅交换第一步和第三步。表中每格最后两个数依次是 A、B 还在等回复的条数。

| 步骤 | 路径一 · adrfb | 路径二 · rdafb |
|---|---|---|
| 0 | 收到两条请求　1 / 1 | 收到两条请求　1 / 1 |
| 1 | A 模拟发送成功　0 / 1 | A 撤回请求　0 / 1 |
| 2 | A 原事件重复到达　0 / 1 | A 原事件重复到达　0 / 1 |
| 3 | A 撤回请求　0 / 1 | A 已撤回，跳过回复　0 / 1 |
| 4 | A 已结束，跳过超时模拟　0 / 1 | A 已结束，跳过超时模拟　0 / 1 |
| 5 | B 模拟发送成功　0 / 0 | B 模拟发送成功　0 / 0 |

两边最后的状态也都一样，A 已撤回，B 已回复。区别只留在事件记录里。第一条路径里，A 已经发出去一次，之后的撤回不会让这次发送从历史中消失。第二条路径里，如果系统为了凑够两次“成功”再补发一次，就会回复一条已经撤回的请求。

这里的“发送成功”只指模拟传输层返回成功。实验无法证明收件人真的读过消息。

## 用排列把先后关系变成测试输入

取五个不同的事件，每个只出现一次。用 a 表示尝试回复 A，b 表示回复 B，d 表示 A 的入站事件使用相同 ID 再投一次，f 表示尝试回复 A 并模拟超时，r 表示撤回 A。五个事件有 5 × 4 × 3 × 2 × 1 种顺序。

[生成器](orders.py)用 Python 标准库的 permutations 逐组枚举。每种顺序都调用一次 [replay](replay.py)。它创建临时 SQLite 库，先插入一条未提及机器人的群消息作为背景，再插入群请求和私聊请求。背景消息不计入两项待回复。每步都从工作台实际的本地消息库读取状态。

以下片段是检查逻辑的核心。在放有 [worker.pyz](https://octer-ai.github.io/skydive_worker/lab/worker.pyz) 的目录中，使用带 SQLite 的 Python 3.9 或更新版本运行。可以先按 ZIP 打开查看源码。

```python
from itertools import permutations
from pathlib import Path
import sys

sys.path.insert(0, str(Path('worker.pyz').resolve()))
from replay import replay

for order in permutations('adfrb'):
    seq = ''.join(order)
    for step, row in enumerate(replay(seq)):
        prefix = seq[:step]
        expected = [
            int('a' not in prefix and 'r' not in prefix),
            int('b' not in prefix),
        ]
        if row['queue'] != expected:
            raise ValueError(seq, step, row['queue'], expected)
```

这段代码从已执行的前缀推导预期值。比如只执行了 r，A 就应该清零，B 必须还是 1。判断依据独立于工作台自己的“已处理”字段。否则一旦实现误把 B 设为已处理，测试读取相同字段算预期，结果仍然会通过。

再看超时。事件列表里每一组都有 f，实际执行超时模拟的只有 **40 组**。因为 f 必须排在 a 和 r 之前，A 才还在等回复。三者在全排列里各有三分之一的机会排在最前。其余 80 组由[模拟器](replay.py)拦下对已结束请求的再次尝试，记录为 skip。这也解释了为什么只统计输入事件会高估实测覆盖面。

## 用 SQL 从事件重算，别先相信汇总表

下载样本即可操作，无需飞书、Skydive 或 macOS。steps 表按顺序和步骤保留起始状态及五次操作，共 720 行。先将同一次试验的六行合成一行。判断某次发送有没有发生，用 MAX 聚合一个取值为 0 或 1 的条件。最后单独提取第 5 步的队列长度。

```sql
WITH histories AS (
  SELECT sequence,
         MAX(event = 'a' AND outcome = 'sent') AS sent_a,
         MAX(event = 'b' AND outcome = 'sent') AS sent_b,
         MAX(CASE WHEN step = 5 THEN pending_a + pending_b END) AS pending
    FROM steps
   GROUP BY sequence
)
SELECT pending, sent_a, sent_b, COUNT(*) AS runs
  FROM histories
 GROUP BY pending, sent_a, sent_b
 ORDER BY sent_a;
```

| 最后待回复 | A 发过 | B 发过 | 组数 |
|---:|---:|---:|---:|
| 0 | 0 | 1 | 60 |
| 0 | 1 | 1 | 60 |

每个顺序交换 a 与 r 的位置就得到它的配对。先撤回的那半没有给 A 发过，先回复的那半发过。**60 / 120 是这套排列的构造结果，不能拿来估算线上送达率。**

## 故意弄坏一行，看看校验有没有用

把[完整脚本](https://octer-ai.github.io/skydive_worker/lab/audit.py)和 orders.db 放在同一个空目录。脚本只读打开教学数据库，把样本复制到内存，故意将 rdafb 的第 1 步改成 A 撤回时 B 也一起清零。最后的待回复数保持不变。

```sh
python3 -I audit.py orders.db
```

第一行应给出 (120, 60, 40)。第二行应以 Negative control caught 开头，定位到 rdafb 的第 1 步，实测为 0 / 0，预期为 0 / 1。这个故障只存在于内存副本里。要从头生成数据库，另建一个空目录，放入 [orders.py](https://octer-ai.github.io/skydive_worker/lab/orders.py) 和 worker.pyz，运行 `python3 -I orders.py`。

## 这套方法能回答到哪一步

这里固定了两个请求、五个按顺序处理的事件。测试运行 [Worker 代码快照](https://github.com/octer-ai/skydive_worker/tree/2386230d8ec95dcc0ccf6038ebae05a73644ff31)，身份、消息和外部投递均为模拟。Python 和浏览器里的 Pyodide 运行同一个压缩包，逐行比较了 720 条记录。真实网络可能在对端已收到后才超时，两个线程也可能同时读到旧状态。这些情况需要独立的投递核查和并发测试。

做日报时，可以把“还欠几条回复”“传输层确认发出几次”“撤回关闭几条”分开记录。它们回答三个不同的问题。要追一条具体消息，再用会话和原消息 ID 回查事件。只看那条归零的曲线，无法还原是谁结束了工作。
