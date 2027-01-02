# Audit a zero-pending inbox in SQL

[Try the exercise](https://octer-ai.github.io/skydive_worker/audit/) · [中文实战](https://octer-ai.github.io/skydive_worker/audit/zh.html) · [Download the database](https://octer-ai.github.io/skydive_worker/audit/inbox.db)

A designer moves the poster to Friday. A colleague still expects the invitation on Thursday. Detect the wrong replies even if no work appears pending. Compare content within each shift and room. Try filters that omit the room or keep only the last answer. After three passes, rehearse fixing a similar error in the browser desk.

The SQLite database contains 10 synthetic shifts from [the desk fixtures](../desk/eval/replay.py), 30 brief rows and 20 replies. We extract only case numbers, counts, fictional names, sequence numbers, expected dates and reply dates. The recalled Thursday deadline comes from the initial scripted brief. Each room has exactly one current brief per shift. No connected account is used. No model performance or real-world failure rate can be inferred.

For a classroom, ask why pending status, reply correctness and task completion are different. Compare two queries against the same DB in Datasette Lite using the links on the exercise. Its SQL is in the URL, so use fictional inputs only. Desktop SQLite also works. The two variations in grade.js run only in the grader. They check grouping, deduplication, recall, outstanding requests and earlier errors that later get corrected. The checks are open book and illustrative.

To recreate the database in a disposable checkout of the gh-pages branch on macOS with Python 3.9+, move audit/inbox.db aside and run python3 -IB audit/build.py at the root. Compare logical rows across SQLite versions. For a local preview, serve the branch with python3 -m http.server 8000 --bind 127.0.0.1 and open http://127.0.0.1:8000/audit/.

The browser uses [sql.js 1.17.0](https://www.npmjs.com/package/sql.js/v/1.17.0) from npm. The vendor folder contains the unmodified distribution JS, WASM and MIT license. A fresh Web Worker opens a disposable read-only database for each check. Use a single short SELECT or WITH query. This page does not send typed queries to a server. Datasette links open fixed queries. No confidential data should be entered.

## Run a five-minute discussion without SQL

[English GIFT bank](https://octer-ai.github.io/skydive_worker/audit/worker-en.gift.txt) · [中文 GIFT 题库](https://octer-ai.github.io/skydive_worker/audit/worker-zh.gift.txt)

For instructors using [Moodle GIFT](https://docs.moodle.org/en/GIFT_format), import one UTF-8 file into a practice question bank and preview the six single-answer questions. The files include answers and feedback, so give learners the quiz in your course. Ask them to explain how a correct date could still be a bad handoff. Then have them try the [simulated desk](https://octer-ai.github.io/skydive_worker/desk/?rewind=1). The files have been checked with gift-pegjs 1.0.2. Import into a live Moodle course has not been tested.

教师可选择一种语言导入练习题库，预览六道单选题后再分配。文件含答案和解析。先讨论日期正确时交接还可能出什么问题，再[进入模拟工作台](https://octer-ai.github.io/skydive_worker/desk/?rewind=1&lang=zh)操作。两版已用解析器检查，未在实际 Moodle 课程中导入。
