# Fix the MOV · 录屏附件修复挑战

[Play in English](https://octer-ai.github.io/skydive_worker/repair/) · [中文挑战](https://octer-ai.github.io/skydive_worker/repair/?lang=zh)

Pick the faults under **Set a challenge** and give the link to a teammate. The link encodes a four-bit case number, from 1 to 15. A new run uses a fresh temporary SQLite store. Each choice restores one original line before rerunning the test. Picking a line that was already correct leaves the failure in place.

在「给同事出题」中勾选故障，将链接交给同事。每道题的编号只记录四处代码的改动组合。每次测试都在全新的临时 SQLite 数据库里运行。选对一处就恢复一行原代码，选到本来就正确的行时，原来的报错会继续出现。

The [test by eliasravnkilde](https://github.com/octer-ai/skydive_worker/pull/11) uses one byte and mocked Feishu transport. The case file extracts the event helper, setup and test from [test_bridge.py](https://github.com/octer-ai/skydive_worker/blob/f24b364/test_bridge.py). The workbench, transport and schedules modules are snapshots of the same commit under the [MIT license](../LICENSE). The unused native integration is stubbed. All four faults are deliberately introduced for practice. Python and SQLite run via Pyodide 0.29.3. No file picker or live upload is involved.

本练习从同一提交提取原测试、模拟消息、初始化代码和三个项目模块。四个错误均为练习临时添加。测试使用 1 字节样本和模拟飞书接口，跳过原生桌面集成。通过 Pyodide 在浏览器中运行，无需选择本地文件，也不会实际发送附件。
