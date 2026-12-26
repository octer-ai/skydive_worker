# Run the practice desk in a tab

[Open the desk](https://octer-ai.github.io/skydive_worker/desk/) · [中文试用](https://octer-ai.github.io/skydive_worker/desk/?lang=zh) · [Install the Mac app](https://github.com/octer-ai/skydive_worker)

Read Mia’s request. Move her deadline before replying. Reply to the new poster request, then check the invitation in Ben’s chat. Check off each task and save a rule for handling revisions in Trial memory.

先读 Mia 的消息，让她改期。回复新的海报需求，再到 Ben 的会话确认邀请函日期。分别勾选待办，在试用记忆里写下下次处理改期的方法。

## How the trial works

The page loads the Mac [practice kit](../native/kit) and replaces its WebKit message bridge with a dedicated Web Worker. The worker runs the same Python Session and SQLite store via [Pyodide](https://pyodide.org/). The browser requests the runtime from jsDelivr. Use synthetic text only. The trial has no bot, AI calls, outbound delivery or persistent settings. It does not execute schedules. Reloading resets the session. Desktop layout works best at 960 px or wider.

浏览器载入 Mac 试用版界面，通过独立线程里的 Pyodide 运行相同的 Python 和 SQLite 逻辑。运行环境从 jsDelivr 加载。仅使用虚构文字，不调用 AI，不向外发送回复，不执行日程，不写入本机设置。刷新后重置。建议屏幕宽度至少 960 像素。

Self-Evolving Memory in this trial lasts one session. Octer RSI integration is planned. [Learn more](https://octer.ai/rsi-lab).

试用版的自进化记忆仅在当前页面有效。计划接入 [Octer RSI](https://octer.ai/rsi-lab)。
