# Pocket Shift · 手机接力演练

[English](https://octer-ai.github.io/skydive_worker/pocket/?lang=en) · [中文](https://octer-ai.github.io/skydive_worker/pocket/?lang=zh)

Open the page online once. Wait for **Offline ready**. Add it to your home screen if supported, then open the installed version online once as some browsers give it separate storage. Switch to airplane mode and reopen the exercise. The first shift resumes locally. Restart resets it. Browser storage can be cleared or evicted.

首次联网打开，等到出现「可离线演练」。浏览器支持的话，可以添加到主屏幕。有些系统会给主屏幕版本独立存储，请从主屏幕联网再开一次。断网后重新打开，可以接着做上次的模拟任务。「重来」会重置个人进度。浏览器也可能清理存储。

**Pass this shift** creates a link with a fixed scenario step, fictional chat name and language after the #. Shared links open a separate practice run. To pass on a later step, create a fresh link. There is no live sync. Only the scripted exercise works offline. Videos, the project, and first-time recipients need a connection. No AI, real messages or files are involved.

「交给同事」会把预设步骤、模拟会话名和语言放在链接的 # 后面。收到链接的人单独演练，自己的进度不受影响。想交接最新进度时再生成一次链接。双方没有实时同步。只有脚本演练可以离线使用，视频、项目链接和首次接收需要联网。演练不调用 AI，也不读写实际消息或文件。

Run `python3 build.py` to regenerate index.html after changing the parent exercise or session.js. Bump the cache version in sw.js whenever the offline assets change. The service worker is scoped to this folder. MIT license in the parent directory.
