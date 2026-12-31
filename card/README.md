# 飞书请求已撤回，刚才的回复发出去了吗？

[中文卡片演练](https://octer-ai.github.io/skydive_worker/card/zh.html) · [English preview](https://octer-ai.github.io/skydive_worker/card/) · [中文 JSON](worker-zh.json) · [English JSON](worker-en.json)

一个场务在制作群里 @ 数字员工要通告单，另一位同事私聊要场地图。数字员工开始回群消息，场务又撤回了请求。场地图发出后，两个会话都没有待回复了。此时还能判断通告单有没有发出去吗？

## 用一张卡片让同事先判断

下载对应语言的 JSON。卡片采用[飞书 JSON 2.0](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/component-json-v2-overview)，三个按钮使用 [open_url](https://open.feishu.cn/document/feishu-cards/configuring-card-interactions) 打开不同的答案。这张卡片没有表单和回调，也不会收集投票。选择只在网址的 # 后面，转发链接会带上你的选择。打开网页会访问 GitHub Pages。

用已配置的飞书 CLI，在下载目录预览消息请求。保留全零示例 ID 和 `--dry-run`。请勿公开 CLI 的输出，里面可能含应用及用户标识。如果只想看效果，直接打开上方网页。

```sh
lark-cli im +messages-send --as bot --chat-id oc_00000000000000000000000000000000 --msg-type interactive --content - --dry-run < worker-zh.json
```

这里通过标准输入提供**卡片本身**。CLI 会组装 `msg_type` 和 `content`，无需再手动嵌套一层。可把卡片交给团队已有的机器人测试流程，先在获准的测试会话中检查。我们只验证了 CLI 1.0.100 的请求结构和第三方渲染器的桌面及移动预览，未向真实飞书会话发消息。

## 三次实验都清零了，如何还原过程

[工作台演练代码](../lab/replay.py)每轮新建一个临时 SQLite 数据库，用同一条群消息 ID 对照撤回和回复，最后处理独立的私聊。以下是[实际运行记录](traces.json)。通知、身份和投递是模拟的。

- [先送达](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#arb)。群回复先返回成功，随后原请求被撤回。已确认的投递仍发生过。
- [先超时](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#frb)。超时后，制作群和私聊各有一条待回复。撤回让群请求离开队列，却没有提供送达证据。
- [先撤回](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#rab)。工作台跳过了群回复，仍然成功处理私聊。

实验用 `sent`、`timeout` 和 `skip` 表示这三条路径。排查时分别回答两个问题。这个请求还要处理吗？之前的回复有确定结果吗？如果原请求已撤回，停止处理它，其他会话照常进行。

## Run the three cases locally

Download [the exercise archive](https://octer-ai.github.io/skydive_worker/lab/worker.pyz) and review its contents as a ZIP. In that folder, run these commands with Python 3.9+ and SQLite. Each run starts with one group request and one private request. The mock reply to the group succeeds, times out, or is skipped after recall. The private reply succeeds every time. Check the event outcomes as well as the two final zeros.

```sh
python3 -I worker.pyz arb
python3 -I worker.pyz frb
python3 -I worker.pyz rab
```

For an English card preview with the configured Lark CLI, substitute `worker-en.json` in the dry run above. Use the raw card as input. The CLI wraps it as interactive content. Keep the dummy ID and dry-run flag. The output may identify your account. The three buttons open static pages, and each choice is visible in the link fragment. No callback or vote collection is involved. The request shape and [third-party rendering](https://github.com/meixg/feishu-card-renderer) were checked without a live send.

[Try two chats in the browser](https://octer-ai.github.io/skydive_worker/desk/?tour=1) · [Mac workspace](https://github.com/octer-ai/skydive_worker) · MIT · Octer · AI-assisted
