# Your first contribution · 首次参与

[Pick a starter task](https://github.com/octer-ai/skydive_worker/labels/good%20first%20issue) · [Try the two-chat demo](https://octer-ai.github.io/skydive_worker/?start=handoff&lang=en) · [中文指南](#首次贡献)

You can check how a monthly reminder moves through February or spot a confusing instruction without connecting a chat account. The browser demo uses sample conversations. The tests below use local fixtures and send no messages.

[Run the scheduler in Colab](https://colab.research.google.com/github/octer-ai/skydive_worker/blob/main/docs/schedule-lab.ipynb) or [read the saved results](docs/schedule-lab.ipynb). Change the year or reminder state and run all cells. Colab may require Google sign-in.

[Reproduce a routing bug without real chats](docs/routing.md). Copy the replay link and describe the step where the pending count differed from what you expected. Keep private messages and logs out of public reports.

## Check a change from GitHub

[See a passing run on Windows and Ubuntu](https://github.com/octer-ai/skydive_worker/actions/runs/51639890018) · [Review the workflow](.github/workflows/try-worker.yml)

1. Use a current public fork. Under **Actions**, review the workflows before enabling them if prompted. You need write access in the fork. This exercise uses standard GitHub-hosted runners.
2. Edit a file on a branch in your fork, or use the unchanged branch for a first run. Choose **Actions → Try Worker → Run workflow**, select your branch and run it. If your fork predates this check, make sure the workflow exists on its default branch too.
3. Open the two jobs. Both check English labels and deliberately change one label in a temporary copy. The test must reject the change for the exercise to pass. Your files stay intact. Ubuntu also checks reminders and recalls. You can share the run link in your PR.

To try the label exercise locally, run `python3 -X utf8 -B scripts/try-label.py` (Windows: `py -3 -X utf8 -B scripts/try-label.py`). No Mac, bot or desktop permissions are required for the exercise.

## Run a small check

From a fresh directory with Git and Python 3.9+ installed, clone the project or your fork.

```sh
git clone --depth 1 --single-branch https://github.com/octer-ai/skydive_worker.git
cd skydive_worker
```

**Windows · PowerShell** — start with the English labels and instruction templates. UTF-8 mode lets Python read the Chinese source text regardless of the system locale. If you use `python` instead of `py`, replace `py -3` with `python`.

```powershell
py -3 -X utf8 -B -m unittest -v test_language
```

**macOS or Linux (including WSL)** — with SQLite enabled in Python, run both suites from the repository root.

```sh
python3 -X utf8 -B -m unittest -v test_language test_schedules
```

If you see `No module named 'fcntl'`, the scheduler tests have imported the Unix lock used by the bot. Run them inside a Linux shell such as WSL or on macOS. Leave the lock intact. The [notebook](docs/schedule-lab.ipynb) also lets you inspect recurrence rules without starting the bot. The desktop app itself requires macOS 26+.

| If you want to check… | Start here | Look for |
| --- | --- | --- |
| A date or reminder | [test_schedules.py](test_schedules.py) | `ScheduleTests` uses a temporary database. Advance the clock with `self.tick()`. |
| A button name | [test_language.py](test_language.py) | Compare [English labels](desk.en.json) with [Skydive's instructions](WORK_RULES.en.md). |
| A confusing step | [English setup](INSTALL.en.md) and [Chinese usage](docs/USAGE.md) | Describe what someone sees and what they should do next. |

For a live end-to-end test, follow the [installation guide](INSTALL.en.md). The offline checks alone cannot verify delivery to a real chat.

## Send a change

1. Check the issue for work in progress. Share your plan or ask a question there in English or Chinese.
2. Work on a branch in your fork. Keep the change focused and use fictional examples. Keep chat logs, credentials, local databases and personal screenshots out of GitHub.
3. Open a pull request against `octer-ai/skydive_worker` on `main`. Link the issue, describe the difference and list the checks you ran. For a docs edit, a before/after example is enough.

## 首次贡献

[选一个新手任务](https://github.com/octer-ai/skydive_worker/labels/good%20first%20issue) · [用示例会话体验一次改需求](https://octer-ai.github.io/skydive_worker/?start=handoff&lang=zh)

先看任务下面有没有人接手，再用中文或英文留言说明思路，遇到问题也可以直接问。上面的离线测试无需登录飞书、安装工作台或授权桌面操作。它们不会发送消息，也不能验证真实投递。

[用虚构消息复现会话问题](docs/routing.md#离线验证会话处理)。可以复制复现链接，在反馈中写清哪一步的待回复数量和预期不同。请勿公开真实对话或日志。

**直接在 GitHub 上验证改动**　[查看 Windows 与 Ubuntu 的通过记录](https://github.com/octer-ai/skydive_worker/actions/runs/51639890018) · [工作流源码](.github/workflows/try-worker.yml)

1. 使用包含此工作流的最新公开 Fork。你需要该 Fork 的写入权限。如有提示，先检查工作流再启用 Actions。练习使用 GitHub 标准托管环境。
2. 在自己的分支上改文件，也可以先不改。打开 **Actions → Try Worker → Run workflow**，选中分支并运行。旧 Fork 的默认分支也要包含该工作流。
3. 打开两个任务查看结果。Windows 和 Ubuntu 都会验证英文标签，再故意改错临时副本里的一个名称。测试能抓住这个错误才算通过，原文件不变。Ubuntu 还会验证日程和消息撤回。可以把运行链接附在 PR 里。

在项目根目录选择一条命令，使用 Python 3.9 或更高版本。

- **Windows PowerShell** 运行 `py -3 -X utf8 -B -m unittest -v test_language`，可核对界面翻译和指令模板。没有 `py` 启动器时，把 `py -3` 换成 `python`。
- **macOS 或带 SQLite 的 Linux 环境（包括 WSL）** 运行 `python3 -X utf8 -B -m unittest -v test_language test_schedules`。如果报 `No module named 'fcntl'`，请切换到这些环境。日程测试会导入机器人使用的 Unix 文件锁，请保留真实锁实现。工作台本身仍需要 macOS 26 以上系统。

[在 Colab 运行调度实验](https://colab.research.google.com/github/octer-ai/skydive_worker/blob/main/docs/schedule-lab.ipynb)，改动年份或提醒状态再运行全部单元格。Colab 可能需要登录 Google，也可以直接[阅读保存的结果](docs/schedule-lab.ipynb)。

日程测试从 [test_schedules.py](test_schedules.py) 的模拟时钟入手。核对按钮名称可以看 [test_language.py](test_language.py)。改文档时请对照[中文用法](docs/USAGE.md)和[英文指南](INSTALL.en.md)，写清用户看到了什么、下一步怎么做。

在自己的 Fork 里新建分支，每次只改一件事。向本仓库的 `main` 提交 PR，关联任务并说明验证结果。文档改动可以给出修改前后的例子。请用虚构数据，别上传聊天记录、凭证、本地数据库或私人截图。
