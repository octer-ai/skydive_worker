# An empty queue with an unresolved send · 清零后还要核对哪一次发送？

[Download the flow](https://octer-ai.github.io/skydive_worker/flows/worker-inbox.json) · [Compare all 120 orders in a browser](https://octer-ai.github.io/skydive_worker/lab/?lang=en#orders) · [中文在线实测](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#orders)

Import [worker-inbox.json](worker-inbox.json) into a test Node-RED workspace via **Menu → Import → select a file**. Pick a new flow, review the Function node, deploy and open Debug. Click the small button on the left of an Inject node. Expand the output object and look at `trace`. All inputs are fictional. There are no network, file or external service nodes. Use the JSON, not the standalone [function source](simulate.js), for import.

The group (A) asks for a call sheet. A teammate asks privately (B) for a map. A timer expires while the group reply is in flight. Retrying appears to work. How many copies did the group actually receive?

| Inject | Group branch | Group receipts | Unresolved attempts | Final pending A/B |
| --- | --- | ---: | ---: | --- |
| arb · Receipt, then recall | Confirmed | 1 | 0 | 0 / 0 |
| rab · Recall, then reply | No send attempt | 0 | 0 | 0 / 0 |
| frb · Timeout, then recall | Verify timeout | 0 | 1 | 0 / 0 |
| fab · Timeout, then retry | Verify timeout | 1 | 1 | 0 / 0 |

**Try changing one event.** In the last Inject node replace the string with `afb`, deploy and click. Then try `fab`. When the reply comes first, the simulator skips a later send. When the timeout comes first, a receipt on the next attempt says nothing about the first attempt on its own. The model has no shared idempotency key or delivery reconciliation. No duplicate is asserted or proven.

Each string starts a new run with two pending requests. Enter 1–16 lowercase event codes. **a/b** attempt a group/private reply, **f** simulates a timeout on A, **r** recalls A, **d** repeats A’s message ID, **x** targets the wrong chat and **t** targets a group note without a mention. The switch tracks only A. The `none` branch also covers an untouched, still-pending A. Always read `pending` separately.

## 用同一批消息试出三种结果

用测试工作区打开 Node-RED，点菜单里的 Import，选择上方 JSON 文件并导入新流程。检查 Function 节点后部署，在右侧打开 Debug，依次点前四个输入节点左侧的按钮。每次从头开始，A 群和 B 私聊各有一条请求。两边最后都清零，但 A 群曾经确认送达、还没发就被撤回、或者超时需要核对。即使重试收到回执，也无法仅凭它判断第一次是否送达。这里没有真实发送，也没有推断真实飞书重复投递。

把最后的输入依次改为 `afb` 和 `fab`，每次部署后再点一次。比较两个结果的 `groupTimeouts` 和 `trace`。想看更多顺序，可在上方中文实测页先选一个预测值，跑完 120 组。点任意组别能选出一个例子复跑。

## Reference and limits

This is a small JavaScript simulation of [skydive_worker’s offline Python exercise](../lab/replay.py). The exercise wraps a [Worker source snapshot](https://github.com/octer-ai/skydive_worker/tree/2386230) in a temporary SQLite store and mocks delivery. The three evidence branches are teaching aids. They do not route live traffic. The simulator skips repeat clicks on closed requests. Tested with Node-RED 5.0.12 and Node 24.24.0. All traces matched the Python exercise across 182 sequences, including all 120 permutations of adfrb. These are sequential examples with no guarantee about live concurrent delivery.

MIT · Octer · AI-assisted · [Node-RED import docs](https://nodered.org/docs/user-guide/editor/workspace/import-export.html)
