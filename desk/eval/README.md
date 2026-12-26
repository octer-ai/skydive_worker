# Zero pending, wrong deadline

[Try it in English](https://octer-ai.github.io/skydive_worker/desk/?check=1) · [中文挑战](https://octer-ai.github.io/skydive_worker/desk/?check=1&lang=zh) · [Octer / skydive_worker](https://github.com/octer-ai/skydive_worker)

Two people ask for Thursday. Change the poster date, then confirm the **old** date in both chats. The desk can have zero pending requests even though one person got the wrong answer. Reload and try confirming the latest date for each person.

The desk runs a disposable Python session in a Web Worker. The transport is simulated. No bot, desktop permissions, sign-in or AI service is needed. Use fictional text only. The public page loads Pyodide from jsDelivr.

[Download the 30 KB reproduction kit](https://octer-ai.github.io/skydive_worker/desk/eval/desk-checks.zip) · [Instructions / 复现说明](REPRODUCE.md) · [CSV results / 测试结果](results.csv)

## Reproduce without a browser

Inside the extracted desk-checks folder or at the root of the [gh-pages branch](https://github.com/octer-ai/skydive_worker/tree/gh-pages), run the following command with Python 3.9+ and SQLite. The script checks ten cases in each language using the same practice kit as the browser.

```sh
python3 -IB desk/eval/replay.py
```

| Synthetic run | Pending | Checks | Outcome |
|---|---:|---|---|
| Both correct, either order | 0 | 11111 | Pass |
| Both get the original date | 0 | 10111 | Retry |
| Dates swapped | 0 | 10011 | Retry |
| Duplicate poster reply | 0 | 10111 | Retry |
| Save the wrong rule | 0 | 11110 | Still editable |

The five bits represent the recall and replacement, one correct reply per person (Mia then Ben in the bit string), both original tasks completed, and a literal rule stored in session memory. Either reply order works after the change. Weekdays ignore case and surrounding whitespace. The check for memory tests writing an exact string. It says nothing about reasoning or the quality of a lesson.

## Try the experimental BrowserGym adapter

**Test scope.** We verified a successful run and a stale-date failure on the public desk. The 20 cases matched in CPython and Pyodide. We also exercised the adapter against the BrowserGym 0.14.3 task class with page and registration doubles. An end-to-end BrowserGym agent run is still unverified.

[worker_task.py](worker_task.py) registers one English task with [BrowserGym](https://github.com/ServiceNow/BrowserGym). Import it in the same process as your runner. The example starts in this folder in a dedicated Python 3.12 virtual environment. Chromium and the Python environment are only needed for this adapter.

```sh
python -m pip install browsergym-core==0.14.3
python -m playwright install chromium
```

```python
import gymnasium as gym
import worker_task

env = gym.make('browsergym/skydive_worker.deadlines', slow_mo=0)
try:
    observation, info = env.reset(seed=42)
    print(observation['goal_object'])
    # Supply your browser agent here. Use the visible controls inside the frame.
finally:
    env.close()
```

The adapter reads the visible score element's status and five flags. Correct completion earns 1. An invalid outbound reply or leaving the page terminates with 0. Other incomplete states can continue up to 60 steps. Report load failures separately. Block reloads, direct script execution, navigation and new tabs in your runner for a meaningful attempt. The task itself cannot enforce those restrictions. The page and checks are public, the input is fixed, and the score is client-side. Use this for debugging, not model rankings. No model performance is claimed.

## 中文复现

两个请求原定周四，只有海报改期。试着仍给两人都发「周四」。待处理数会清零，但海报日期错误。刷新后重试。页面只使用虚构消息，不连接真实飞书或 Skydive。

在 gh-pages 分支根目录执行上面的 replay.py 命令，可复现中英文各十组测试。五位结果依次检查改期、Mia 回复、Ben 回复、两条原始待办和试用记忆。改期后的回复顺序不限。英文 BrowserGym 适配器按页面状态判定，每次最多 60 步。请限制受测智能体只能操作页面控件。题目固定，结果可见，适合调试。已在网页验证成功和失败两种情况，适配器接口测试使用模拟页面和注册函数，尚未完成 BrowserGym 端到端实测。未评测任何模型。

[Self-Evolving Memory](https://github.com/octer-ai/skydive_worker) lasts for this practice session only. [Octer RSI](https://octer.ai/rsi-lab) integration is planned. 试用版自进化记忆在刷新后重置，计划接入 Octer RSI。
