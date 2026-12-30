# Does the first token tell you who needs a reply?

[Try the eight decisions](https://octer-ai.github.io/skydive_worker/pairs/#mlx) · [中文互动](https://octer-ai.github.io/skydive_worker/pairs/zh.html#mlx) · [Full inputs and outputs](results.json) · [Download the exercise](https://octer-ai.github.io/skydive_worker/pairs/mlx/inbox.zip)

Two teammates send the same words. A has already received a final reply. After a restart a message arrives with ID B. Should anyone still hear back?

In this English example, the highest-scoring **first token** among four choices was a dash (neither). When we included the probability of ending the reply immediately after the label, **B** won. Now swap the IDs in the story. The second scoring rule still picked B, even though A was waiting this time. See `repeat1` in the results.

## What changed

We used eight public [skydive_worker scenarios](../README.md), their Chinese translations, and a second pass with the A and B request IDs exchanged. The four allowed outputs are A, B, AB and a dash. For each fresh prompt we ran three checks on [Qwen3-0.6B-MLX-4bit](https://modelscope.cn/models/Qwen/Qwen3-0.6B-MLX-4bit) with thinking disabled.

* **Free generation.** None of the 32 greedy completions matched an allowed label after trimming whitespace within the 16-token budget. This tests a strict interface. A longer explanation might still contain a useful answer.
* **First token.** Compare the four logits at the start of the assistant turn. Each label is a single token. A dash could also start a list. There was one tie, A and a dash in the original English file1. The fixed order A, B, AB, dash breaks ties.
* **Complete label.** Rank the same four choices by log P(label) + log P(end of turn given label), using the tokenizer's end token 151645. Both scoring methods use the same input with no answer key. Neither method parses a free response.

| Cases | First token | Complete label | Choices changed |
| --- | ---: | ---: | ---: |
| English | 4/16 | 5/16 | 16/16 |
| Chinese | 5/16 | 5/16 | 0/16 |
| Total | 9/32 | 10/32 | 16/32 |

An extra correct answer hides 16 changes. In Chinese both rules always selected A. In each language and ID order, neither scoring rule got both sides of any contrast pair right. Keeping a consistent choice under relabeling can still be wrong, for instance answering “neither” twice.

These are eight related scenarios with translations and relabelings. The numbers describe one small local run, with no claim about other models, languages, production reliability or Skydive. No live chats or deliveries were used. The reference answers come from [replaying simulated events against Worker's SQLite inbox](../replay.py). Swapped targets follow by renaming IDs. The browser compares your choices with recorded predictions on the original eight only.

## Run on Apple silicon

Unzip the exercise or check out this branch. From the pairs/mlx directory, use Python 3.12 and a locally downloaded copy of the linked MLX checkpoint. Review the files before running. Installing packages and downloading weights requires a connection. The runner loads local data only. The archive includes no model weights.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install 'mlx-lm==0.32.2' 'mlx==0.33.0' 'transformers==5.27.1' 'tokenizers==0.23.3'
.venv/bin/python run.py /path/to/Qwen3-0.6B-MLX-4bit my-results.json
```

Two consecutive runs with the same setup produced byte-identical files. [File hashes](checkpoint.json) identify the checkpoint used. Different environments may affect close scores. The JSON stores the short free response in `free`, four logits in `logits`, first-token choice in `output`, four full log probabilities in `answer_logp` and the corresponding choice in `complete`.

## Replay in Inspect AI without model credentials

From the same directory, use a separate Python environment. [Inspect](https://inspect.aisi.org.uk/log-viewer) can show both sets of exact-match decisions and the individual examples. The solver only replays saved predictions. It never invokes a model. These repeated scenarios are correlated, so avoid interpreting the displayed standard error as a population estimate.

```sh
python3 -m venv .inspect
.inspect/bin/python -m pip install 'inspect-ai==0.3.299'
.inspect/bin/inspect eval inspect_inbox.py --model mockllm/model -T method=output
.inspect/bin/inspect eval inspect_inbox.py --model mockllm/model -T method=complete
.inspect/bin/inspect view
```

## 中文说明

同一条消息换了编号，待回复对象也该随之改变。拿英文 repeat1 来说，A 已经收到最终回复，重启后收到了文字相同、编号为 B 的新请求。只看候选首词时模型最偏向「都不用回」。把紧随其后的结束符也算进去，模型最偏向 B。这次选对了。但把题里的 A、B 互换后，第二种算法还是选 B，这次应该选 A。

实测用了 8 道题、两种语言，每道题再交换一次编号。32 次限长自由输出都没有严格满足单选格式。限定四个选项后，仅看首词答对 9 次，计入结束符答对 10 次。总分只差一题，实际有 16 次改变了选择，全部来自英文题。中文题的两套算法始终选 A。两个规则都没有完整答对任何一组对照题。

这是一次本地小样本实验。四个选项的分数来自模型内部计算，不能当成模型主动发出的回复，也无法据此推断 Skydive 或其他模型的效果。上面的第一组命令供 Apple 芯片 Mac 用户复跑，第二组供没有模型的用户离线核对已有结果。所有案例都是虚构的。

MIT · Octer · AI-assisted implementation and write-up.
