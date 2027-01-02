# Can green tests hide lost work? · 测试全绿，为什么还少了一份贡献？

In skydive_worker, a monthly report starts on the 31st. One contributor checks March after a short February. Another checks the final minute. Both edit the same line in this simulated Git history. You have 10 minutes to preserve both changes. The conflict is fictional. The calendar functions come from the project.

月报设在每月 31 日。一位同学检查短月后能否回到 31 日，另一位检查最后一分钟还发不发。两人在同一行追加测试。用十分钟合并两份贡献。冲突是为练习搭建的，日程计算来自项目源码。

## 1 · Start offline / 离线开始

Unzip into a fresh folder. Open a terminal there with Git and Python 3.9+ (on Windows use py -3 instead of python3). No GitHub, Mac, bot, network, or package install needed.
解压到新目录，在这里打开终端。需要 Git 和 Python 3.9+，Windows 可将 python3 换成 py -3。无需联网、配置机器人或登录。

    git clone -b main lesson.bundle practice
    cd practice
    git -c user.name=Workshop -c user.email=lab@example.invalid merge --no-commit origin/cutoff
    git status

Expect a conflict in test_month.py. Stay inside practice. No global settings change.
此处应出现 test_month.py 冲突。后续都在 practice 目录操作，无需修改全局设置。

## 2 · Review in pairs / 两人互审

A reads the top half. What should happen on March 31? B reads the bottom half. Which cutoff still permits the February report? Save only one side first, removing the conflict markers. Run both checks below. Why do they disagree?
甲读上半段，解释三月的执行日。乙读下半段，说出二月底哪一分钟还会执行。先只保留一边，去掉冲突标记。运行下面三行，解释两个检查结果为何不同。

    git add test_month.py
    python3 -B -m unittest -v test_month
    python3 -X utf8 -B ../check.py

## 3 · Recover both changes / 找回另一边

Read each branch again. Copy the missing test methods into the same class. Keep one copy of the helper. Repeat step 2 until you see 3/3. No commit, push or PR is needed.
重新查看两条分支，把丢失的测试方法放回同一个类，辅助方法只留一份。重跑第 2 步的三行，看到 3/3 即完成。无需提交或推送。

    git show origin/main:test_month.py
    git show origin/cutoff:test_month.py

Instructor check / 验收标准
Explain why a single branch can pass, stage all three original tests once each, then demonstrate three passing checks. The grader compares the staged methods with both branches and runs the staged tests with the original calendar code. Only run code you trust.
能解释为什么只留一边也能全绿，暂存原有三个测试各一份，演示三个测试全部通过。评分脚本会对比两条分支，用原日程代码运行已暂存的测试。仅运行你信任的代码。

Cases adapted from dantebo3010 and Alexander683 / 取材自以下贡献
https://github.com/octer-ai/skydive_worker/pull/4
https://github.com/octer-ai/skydive_worker/pull/25
https://github.com/octer-ai/skydive_worker/blob/7bfcfe5/schedules.py
Project and license / 项目及 MIT 许可
https://github.com/octer-ai/skydive_worker
