# Did the third file save?

[Run in a browser](https://octer-ai.github.io/skydive_worker/resume/) · [中文版](https://octer-ai.github.io/skydive_worker/resume/zh.html) · [Download the Python replay](https://octer-ai.github.io/skydive_worker/resume/worker-resume.zip)

A teammate asked for six distinct two-sentence notes. A and B are marked done. The writer stops before it can acknowledge C. Do you still have four files to write?

Try **Saved, no receipt**. Run the interruption and inspect the folders. Then select **Stopped before save**. The same checklist leads to two different decisions.

| State on disk | Action in the isolated exercise |
| --- | --- |
| C is missing, A and B match | Create C through F |
| C matches, A and B match | Create D through F |
| C has B’s text, is empty, or contains an extra copy | Pause, leave everything untouched |
| C matches but someone edited B | Pause, preserve the edit |

## What this measures

The browser runs a Web Worker in a fresh [origin-private directory](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system). The page stops the writer at a deterministic point before the checklist records a result. **Inspect** reopens all six folders and checks the exact names, number of files and UTF-8 bytes. A separate click allows the exercise to create missing notes after a second check. The browser uses a simplified progress file. It never asks for access to your desktop folders. Clear the exercise files before leaving. An interrupted browser cleanup may leave a few small synthetic files in site storage.

## Reproduce with the real Worker journal

Extract the ZIP into a new directory, inspect the files, then run the following from the extracted directory with Python 3.9+ and SQLite. No packages, network connection, accounts or desktop permissions are needed. Tested on macOS.

```sh
python3 -B replay.py
```

The ZIP includes [the journal code](https://github.com/octer-ai/skydive_worker/blob/06dcb5064e5afe9c1fca6724e6d300dff3be8ff6/workbench.py#L221-L229) and its local imports at 06dcb50. The child process exits with code 47 on purpose. The parent reopens SQLite, checks both completed and unfinished tasks, examines a new temporary directory for each case and simulates the approved recovery in that directory only. The test compares task IDs, text, versions and completion flags. Timestamps are excluded. It uses exclusive creation for new files and checks all six notes at the end of each successful run. [Recorded output](results.txt) · [Python source](replay.py) · [Expected notes](notes.json).

This is a test of a proposed recovery rule. The file checks live in the exercise. It does not start Skydive or Opensky, verify a real recipient, simulate power loss, or test concurrent edits during a write. On a real desktop, stop the writer and check for pending save dialogs or delayed work before treating a missing file as permission to retry.

The scenario was inspired by the [six-folder proposal in Opensky](https://github.com/saadkamal/opensky/issues/1205). This independent exercise uses synthetic notes. It tests neither their app nor their prototype. Created by the Octer project with Codex assistance.

## 中文复现

先选「已保存，没收到回执」，点击「模拟中断」和「检查六个文件夹」。C 已经写好，只需补 D、E、F。改选「保存前停止」，同样的日志这次需要补四份。空文件、内容错位、额外副本和旧文件被改过都要停下来核对。

下载 Python 包并解压，在解压目录执行上面的命令。代码只在临时文件夹内运行，复用工作台的真实日志读写逻辑。中断点由测试程序控制，结束后清理临时数据。线上演练使用浏览器私有存储，可以点击「清理测试文件」。两者都不会访问实际工作记录或替你重试真实任务。
