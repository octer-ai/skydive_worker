# When a valid answer forgets the request

[Inspect the 32 decisions](https://octer-ai.github.io/skydive_worker/pairs/grammar/) · [逐题查看](https://octer-ai.github.io/skydive_worker/pairs/grammar/zh.html) · [Download the kit](https://octer-ai.github.io/skydive_worker/pairs/grammar/inbox-grammar.zip)

A colleague sends the *same* text after a restart. If the message has the same ID as the completed request, the desk skips it. Give it a new ID and a reply is due. Can a model tell those apart when its output is guaranteed to parse?

## Run it on your own Qwen3 GGUF

Use a standard Node.js 24 installation and npm, a machine with a supported [node-llama-cpp prebuilt binary](https://node-llama-cpp.withcat.ai/guide/), and a local Qwen3 text model compatible with QwenChatWrapper variation 3. Extract the ZIP and open a terminal in the extracted folder. Review run.mjs. The first command installs pinned dependencies from npm, skipping install scripts. The second runs locally without a model service or API key. Supply a new report filename each time.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node run.mjs /path/to/Qwen3-0.6B-Q8_0.gguf my-run.json
```

Open the viewer above and select my-run.json to inspect the results locally. It checks the 32 inputs against the bundled cases and reads only the predictions for display. The page doesn't upload the file. Do not use private messages. No model weights or real chats are included.

中文操作说明：解压后进入文件夹，使用标准 Node.js 24 和 npm。将第二行的模型路径换成本机可信的 Qwen3 GGUF 文件路径。运行完成后到上方中文页面选取新生成的 my-run.json，可逐题查看模型回答。请勿使用真实聊天。第一次安装需要联网下载依赖。不要重复使用已有的报告文件名。

## What to compare

Each of the [eight simulated inbox decisions](https://github.com/octer-ai/skydive_worker/tree/gh-pages/pairs) has an English and a Chinese version. We also swap the request IDs in each story while leaving the answer order alone. Each row gets three fresh chat sessions with the same sampling settings. No target or metadata enters the prompt.

1. **Free** asks for A, B, AB or a dash without enforcing the answer format.
2. **Dash** uses the same prompt with the grammar `root ::= "A" | "B" | "AB" | "-"`.
3. **Letter** changes the token for neither in **both** the prompt and grammar from a dash to N. It keeps the order and meaning of the four choices. We map N to neither for scoring. This comparison changes two inputs together and cannot isolate the grammar alone.

A valid answer is one allowed label after trimming whitespace. A correct answer also matches the [Worker SQLite reference](https://github.com/octer-ai/skydive_worker/blob/gh-pages/pairs/replay.py). A complete pair requires both variants of the same event to be correct in one language and ID order. A model always choosing neither gets 8/32 but no pairs. The paired prompts are related, so 32 rows do not represent 32 independent tasks.

| Mode | Valid | Correct | Complete pairs |
|---|---:|---:|---:|
| Free | 8/32 | 4/32 | 0/16 |
| Dash | 32/32 | 8/32 | 0/16 |
| Letter | 32/32 | 10/32 | 1/16 |

With a dash the model picked neither every time. Switching to N changed 15 decisions in English and none in Chinese. Only the English restart pair with exchanged IDs was entirely correct. This is one small model on a narrow task. These scores do not measure Skydive, actual delivery or general reasoning. The 16-token limit and exact matching can penalize explanations.

Sample run on Apple silicon with Metal, Node 24.24.0, node-llama-cpp 3.22.5, QwenChatWrapper with thoughts discouraged, temperature 0, seed 42, repeat penalty off. [Official Qwen3-0.6B-Q8_0.gguf](https://huggingface.co/Qwen/Qwen3-0.6B-GGUF) SHA-256 `9465e63a22add5354d9bb4b99e90117043c7124007664907259bd16d043bb031`. The native loader warned that it reclassified a control-like token. Results may vary with backend and model. See [grammar documentation](https://node-llama-cpp.withcat.ai/guide/grammar).

Octer · [skydive_worker](https://github.com/octer-ai/skydive_worker) · MIT for our example · AI-assisted
