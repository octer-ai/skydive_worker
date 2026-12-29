# Two tasks done · Friday review kit

[English walkthrough](https://octer-ai.github.io/skydive_worker/review/) · [中文练习](https://octer-ai.github.io/skydive_worker/review/zh.html)

Open [Review-en](Review-en/00-Start.md) or [Review-zh](Review-zh/00-Start.md) for a small Obsidian vault with a linked weekly review, a corrections log, a follow-up, a reusable lesson and a blank template. Unpack the matching ZIP into a new folder for editing. Open that folder separately in Obsidian. Start with 00-Start.md, then open Board.canvas. No community plugins, sign-in or existing vault needed. A Markdown editor also works.

## Reproduce the archive result

Use Python 3.9+ with SQLite, macOS or Linux, and a new directory. Review [the code](case.py) first. The command uses two local views of a temporary database and fictional content. It never opens your work account or sends a message.

```sh
git clone --single-branch --branch gh-pages --depth 1 https://github.com/octer-ai/skydive_worker.git examples
git clone --single-branch --branch main --filter=blob:none https://github.com/octer-ai/skydive_worker.git worker
git -C worker checkout --detach 716eb4ee0ee4493bba0b0afc9e436279decd9fea
PYTHONPATH="$PWD/worker" python3 -B examples/review/case.py
```

Compare the output with [the recorded result](example.json). Only the first task changes version. The stale attempt is rejected before writing. The second attempt uses the new snapshot and a revised summary. The application checks the versions of completed tasks. It does not verify what the summary says. These notes do not sync with the app.

The kit is MIT-licensed, by the Octer team with AI assistance. The case uses [the skydive_worker archive handler](https://github.com/octer-ai/skydive_worker/blob/716eb4e/workbench.py#L241-L274).
