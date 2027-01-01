# Two print deadlines · 两单限时印刷任务

[Browser trial](https://octer-ai.github.io/skydive_worker/desk/?dispatch=1) · [中文试用](https://octer-ai.github.io/skydive_worker/desk/?dispatch=1&lang=zh) · [Octer / skydive_worker](https://github.com/octer-ai/skydive_worker)

In a temporary copy of the Mac practice desk, two people each want enough packs for a badge order. One estimate will change. Wait for each FINAL message. Use **Quote & reply** on that message and send just the smallest whole pack count that covers the order. For 17 badges at 8 per pack, reply 3. Send once per chat. One order closes at 42 seconds and the other at 87 seconds. The second headcount arrives after the first deadline. The clock starts with the first state request and continues in the background. A send counts when the practice backend receives it. Check the top bar for the result.

在临时试用工作台中，两人分别要印胸牌，其中一位会改量。分别等到「定稿」，点击该消息的「引用回复」，只发最少整包数。比如 17 枚、每包 8 枚，就回 3。每个会话只能发一次。两单分别于第 42 秒、第 87 秒截止，第二单定稿到达时第一单已截止。工作台首次请求会话状态时开始计时，切换窗口仍计时，以试用后端收到发送请求的时刻为准。顶部显示结果。

## Offline on Mac · Mac 离线操作

[Download ZIP](https://octer-ai.github.io/skydive_worker/desk/print-desk.zip). Extract it, open Terminal in the extracted folder and run one command below. Requires Python 3.9+ and the Swift compiler from Xcode Command Line Tools. Local compilation precedes the timer. Close the window to clear the exercise. For another case, change 1 to any integer through 9999. Use the same number for comparisons.

解压后在该目录打开终端，任选一条命令。需要 Python 3.9+ 和 Xcode 命令行工具中的 Swift 编译器。编译时间不计入挑战，关闭窗口即清空。将 1 改成 1 到 9999 的任意整数可换题，对比时用相同题号。

```sh
python3 try.py --lang en --round 1
python3 try.py --lang zh --round 1
```

Run `python3 test_dispatch.py` for the bilingual checks on a controlled clock. The Mac window uses the same scorer as the browser. Both use a fictional transport, with no AI calls, bot, real orders, scoring server or changes to your installed Worker. Scores describe the session only. This is independent practice, not an official benchmark.

运行 `python3 test_dispatch.py` 可用模拟时钟复跑双语检查。两个版本共用判分逻辑，只用虚构消息，不调用 AI、机器人或真实下单服务，不上传成绩，不修改本机已安装的工作台。这是独立练习，成绩仅针对当前操作。
