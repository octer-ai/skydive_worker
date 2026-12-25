# Octer skydive_worker · Offline practice / 离线试用

macOS 26+, current Xcode Command Line Tools (Swift and Python 3.9+). Read the source, open Terminal in this extracted directory, then run one command.

解压后检查源码，在此目录打开终端。需要 macOS 26+ 和当前版本的 Xcode 命令行工具，包含 Swift 及 Python 3.9+。选择一种语言启动。

```sh
/usr/bin/python3 -IB try.py --lang en
/usr/bin/python3 -IB try.py --lang zh
```

1. Read both requests. Before replying, click **Move Mia’s deadline**. Which request changed?
2. Click Reply on each current request. Confirm Friday for the poster and Thursday for the invitation. Watch the two unread counts.
3. Complete each to-do, summarize both in Done, and reopen the archive. Save a date-check rule in Trial memory.
4. Quit normally to discard the temporary session. Relaunch for a fresh desk.

先看两人的原消息，回复前点「让 Mia 改期」。在两条有效消息下分别点「回复」，向 Mia 确认周五交海报，向 Ben 确认周四交邀请函。观察未读数，勾选待办，在「已完成」总结并归档，打开归档核对。最后在「试用记忆」记下核对日期的方法。正常退出后临时会话清空，重开即可重试。

You play the employee. This runs a native WebKit window and the SQLite work log from octer-ai/skydive_worker at 37df8d0. People, event injection, the reassignment of Mia’s task to her updated message, text delivery and memory sync are simulated. No AI, account, real messaging, attachments, schedule execution or installation. Use fictional text only. The temporary database is removed on normal exit.

你扮演数字员工。窗口和工作日志来自项目 37df8d0 版本。人物、消息事件、改期后的待办关联、文字投递和记忆同步均为模拟。无需登录或安装工作台，不调用 AI，不发真实消息，不支持附件或定时执行。请只填虚构内容。

`/usr/bin/python3 -IB try.py --check` exercises the backend. `--smoke` checks that WebKit renders both chats and tasks on Mac. MIT license included.
