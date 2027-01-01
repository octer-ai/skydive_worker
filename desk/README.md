# Run the practice desk in a tab

[Open the desk](https://octer-ai.github.io/skydive_worker/desk/) · [中文试用](https://octer-ai.github.io/skydive_worker/desk/?lang=zh) · [Install the Mac app](https://github.com/octer-ai/skydive_worker)

Read Mia’s request. Move her deadline before replying. Reply to the new poster request, then check the invitation in Ben’s chat. Check off each task and save a rule for handling revisions in Trial memory.

先读 Mia 的消息，让她改期。回复新的海报需求，再到 Ben 的会话确认邀请函日期。分别勾选待办，在试用记忆里写下下次处理改期的方法。

## Watch first, then take over

[Guided shift](https://octer-ai.github.io/skydive_worker/desk/?tour=1) · [引导演示](https://octer-ai.github.io/skydive_worker/desk/?tour=1&lang=zh)

A script updates the disposable desk while you watch. It pauses before the poster reply. **Take over** stops the script for this run and leaves the existing requests, receipt and tasks in place. **Watch the rest** completes the simulation and saves a rule for this session. The five checks read the trial database. They do not measure AI performance. Reduced motion starts paused.

脚本在临时工作台里演示改期、回复、完成待办和更新试用记忆。回复海报日期前会暂停。点「我来接手」会结束本轮脚本，保留当前消息、回执和待办。点「继续观看」会演示余下步骤。五项检查只读取模拟数据库，不能衡量 AI 表现。开启减少动态效果时默认暂停。

To check both languages and all six handoff points with a local Pyodide distribution, run `node desk/eval/tour.mjs /path/to/runtime` from the site root. See [runtime requirements](eval/REPRODUCE.md).

## Rewind a stale reply

[Open a failed shift](https://octer-ai.github.io/skydive_worker/desk/?rewind=1) · [回到出错前](https://octer-ai.github.io/skydive_worker/desk/?rewind=1&lang=zh)

Both people got Thursday. In the desktop browser exercise, **Rewind trial** restores a SQLite backup taken after Ben’s reply and before Mia’s. Read the new date in Mia’s chat, reply with the weekday alone, complete the poster task and save the rule shown above the desk. The checkpoint resets later edits and drafts. Real messages cannot be recalled this way.

两个人都收到了周四的答复。点「回退练习」，本页会恢复到已回复 Ben、还没回复 Mia 的状态。根据 Mia 的新消息只回复星期几，勾选海报待办，再把页面提示的规则保存到试用记忆。回退会丢弃存档点后的试用修改和草稿，不能撤销真实消息。

[Checkpoint source](rewind.py) · [Reproduce both languages with Pyodide](eval/rewind.mjs)

## How the trial works

The page loads the Mac [practice kit](../native/kit) and replaces its WebKit message bridge with a dedicated Web Worker. The worker runs the same Python Session and SQLite store via [Pyodide](https://pyodide.org/). The browser requests the runtime from jsDelivr. Use synthetic text only. The trial has no bot, AI calls, outbound delivery or persistent settings. It does not execute schedules. Reloading resets the session. Desktop layout works best at 960 px or wider.

浏览器载入 Mac 试用版界面，通过独立线程里的 Pyodide 运行相同的 Python 和 SQLite 逻辑。运行环境从 jsDelivr 加载。仅使用虚构文字，不调用 AI，不向外发送回复，不执行日程，不写入本机设置。刷新后重置。建议屏幕宽度至少 960 像素。

Self-Evolving Memory in this trial lasts one session. Octer RSI integration is planned. [Learn more](https://octer.ai/rsi-lab).

试用版的自进化记忆仅在当前页面有效。计划接入 [Octer RSI](https://octer.ai/rsi-lab)。

## Can the inbox be empty when the answer is wrong?

[Try five checks](https://octer-ai.github.io/skydive_worker/desk/?check=1) · [中文挑战](https://octer-ai.github.io/skydive_worker/desk/?check=1&lang=zh) · [Inspect the checks](eval/checks.py)

Try giving both people their original Thursday deadline after Mia changes hers. Both requests can be marked handled even though one answer is stale. Reload to try again. The exercise checks the change, each reply, the two original tasks and an exact memory string. It tests state tracking and format, not the quality of a generated lesson. All data is fictional. No results are uploaded.

试试在改期后仍然给两人都回复「周四」。即使待处理数归零，也会有一人收到过期日期。刷新可重新挑战。检查项为改期、两条回复、两项原始待办是否都完成，以及试用记忆是否与要求逐字一致。只测任务状态和格式，不评估总结质量。数据虚构，不上传成绩。

[Download the Python reproduction kit](https://octer-ai.github.io/skydive_worker/desk/eval/desk-checks.zip) · [Compare Python with Pyodide / 中英文复现方法](eval/REPRODUCE.md) · [20 synthetic test results / 20 组测试结果](eval/results.csv)

SHA-256   `e3e0e7ed137283268d9e012f011b6bdb2c5747ee5d7c92e4c8a06491213deff1`


## Two print deadlines · 两单限时印刷任务

[Play round 1](https://octer-ai.github.io/skydive_worker/desk/?dispatch=1) · [中文挑战](https://octer-ai.github.io/skydive_worker/desk/?dispatch=1&lang=zh) · [Offline Mac kit and scoring](print-desk.md)

The first order closes while the second lead is still checking the numbers. Play the same round twice to see whether an early draft survives a change in headcount. The browser and Mac kit run [the same clock and checks](dispatch.py). The practice desk sends fictional replies only. To verify both languages and the cutoff boundaries, run `python3 -B test_dispatch.py` from this directory.

第一单截止时，另一位同事还没给出最终人数。用同一题号重试，看你能否及时发现草稿里的数量过时了。Mac 离线包和浏览器使用相同的计时与检查逻辑。所有消息均为模拟。
