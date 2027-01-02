# Check routing offline

[Try a two-tab recall](https://octer-ai.github.io/skydive_worker/lab/?lang=en#pair). Start the lab, open the teammate tab on the same device and recall A there. Return to the desk and reply to B. The two tabs share only fictional events and status, with no live account.

[简体中文](#离线验证会话处理) · [Play a shift](shift.md) · [Try two live chats](three-messages.md)

Can a message stay visible without waking Skydive? If a file fails midway, does the request disappear? Run six checks against the actual Worker message store before connecting a bot.

**[Replay five events in your browser](https://octer-ai.github.io/skydive_worker/lab/?lang=en#xdfrb)** or [download the Python archive](https://octer-ai.github.io/skydive_worker/lab/worker.pyz) and run `python3 -I worker.pyz xdfrb` in the download folder with Python 3.9+ and SQLite. Both use [the same snapshot](https://github.com/octer-ai/skydive_worker/tree/gh-pages/lab). A cross-chat reply, duplicate and timeout leave both requests pending. A recall clears only the group request. A simulated reply clears the private one. Use the tests below for your current checkout.

From a clean checkout of this repository, run the command below with Python 3 on macOS. The tests use temporary databases, fictional senders and simulated notifications and delivery. No Feishu credentials, Mac accessibility grants or running Skydive session are needed.

```sh
python3 -B -m unittest -v \
  test_bridge.TestDesk.test_live_group_context_is_visible_but_only_mention_notifies \
  test_bridge.TestDesk.test_no_cross_chat_or_arbitrary_reply \
  test_bridge.TestDesk.test_replay_after_reopen_ignores_only_the_original_id \
  test_bridge.TestDesk.test_reply_mapping \
  test_bridge.TestDesk.test_failure_does_not_mark_done \
  test_bridge.TestDesk.test_multifile_reply_completes_only_after_last_part
```

Look for **Ran 6 tests** and **OK**. [Inspect the test cases](../test_bridge.py).

| Simulated event | Expected result |
| --- | --- |
| A group message, a mention of someone else, then a mention of the bot | Context remains visible. Only the last message triggers a notification. |
| Reply to the wrong chat or an unknown message | Worker rejects the request. |
| After restart, a replay and a new request have the same text | Only the new ID needs a reply. The earlier receipt stays with the original. |
| Two requests and one reply | Only the targeted message is handled. |
| A reply times out | The request stays open. |
| An image succeeds, a file fails, then delivery resumes | The request remains open until the last part succeeds. |

These checks cover the local bridge. To test how an agent interprets a change or whether a reply arrives in Feishu, [set up the Mac](../INSTALL.en.md) and [try three messages](three-messages.md).

### Which @Desk is the bot?

[Edit four fictional messages in jq Playground](https://play.jqlang.org/s/22vYX7FPVJHwXj2). All four display `@Desk3 @Desk3`. Two mention this bot, one mentions someone with the same name, and one just contains text. Change the quoted bot ID from `ou_desk` to `ou_other`. Only the namesake should wake it now. This filter illustrates the group mention decision after sender and chat checks. Keep real conversations out of the playground.

To try the full path with a **trusted** [Lark CLI checkout](https://github.com/larksuite/cli/tree/c1a2a8afdbabd612be2294feb862a0f8277203f4), run the [replay](../scripts/try-mentions.py) from the Worker root. It requires Go and Python 3. Go may download dependencies. Its test overlay runs the CLI’s actual event processor, then Worker receives the results twice in a disposable SQLite inbox. Expect two wakes, two context messages and four ignored duplicates. No Feishu account or message delivery is involved.

```sh
python3 -B scripts/try-mentions.py /path/to/cli
```

CLI v1.0.102 omits the original text. The sample includes a proposed `raw_text` field to distinguish the two placeholder positions. Add `--require-raw` only to test builds with that field. Worker routes by mention ID in both builds.

### Try the same decision yourself

[Choose who still needs a reply](https://octer-ai.github.io/skydive_worker/pairs/#mlx) in eight fictional cases. After the last choice, compare your answers with the inbox and two scoring rules for a recorded Qwen3-0.6B run. Try the restart case above to see why Worker keeps message IDs. [Replay the local experiment](https://github.com/octer-ai/skydive_worker/tree/gh-pages/pairs/mlx) with MLX or inspect the saved choices with Inspect AI. The experiment tests text decisions only.

## 离线验证会话处理

[试试双标签页撤回](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#pair)。启动演练后，在同一浏览器打开同事页并撤回 A，回到工作台回复 B。两页仅交换模拟事件和状态，不访问真实账号。

[体验一次值班](shift.zh-CN.md) · [用两个真实会话测试](three-messages.md#三条消息挑战)

普通群消息能不能保留上下文，又不打断工作？附件发到一半失败，请求还在不在？连接机器人前，可以先用项目自带的六项测试检查工作台的消息处理逻辑。

**[在浏览器复现五步](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#xdfrb)**，或[下载 Python 包](https://octer-ai.github.io/skydive_worker/lab/worker.pyz)，在下载目录用带 SQLite 的 Python 3.9 或更高版本运行 `python3 -I worker.pyz xdfrb`。两端使用[同一份代码快照](https://github.com/octer-ai/skydive_worker/tree/gh-pages/lab)。跨会话回复、重复推送和发送超时后，两条请求都还在。撤回群请求后，只剩私聊。模拟回复私聊后，待回复清零。验证当前源码请用上方测试命令。

在 Mac 上用 Python 3，从刚下载的项目根目录执行上方命令。测试使用临时数据库和虚构的发件人，模拟提醒和投递。无需飞书凭证、辅助功能授权或启动 Skydive。

看到 **Ran 6 tests** 和 **OK** 表示六项均通过。[查看测试源码](../test_bridge.py)。

| 模拟操作 | 预期结果 |
| --- | --- |
| 普通群消息、提及其他成员、最后提及机器人 | 保留上下文，只有最后一条触发提醒。 |
| 尝试跨会话回复或回复未知消息 | 工作台拒绝这次请求。 |
| 重启后，平台重推旧消息，又收到一条文字相同的新消息 | 只给新 ID 留待回复，原回执仍关联旧 ID。 |
| 连收两条请求，只回复一条 | 只有对应的消息标记为已处理。 |
| 发送超时 | 原请求仍待处理。 |
| 图片发送成功、文件失败、重试后继续发送 | 最后一部分成功后，原请求才标记为已处理。 |

这些检查仅覆盖本地消息处理。要判断智能体能否听懂临时变更、飞书能否实际收到结果，请[完成安装](../INSTALL.md)再做[三条消息挑战](three-messages.md#三条消息挑战)。

### 同名的两个 @Desk，哪个才是机器人？

[在 jq 在线编辑器里改一改](https://play.jqlang.org/s/22vYX7FPVJHwXj2)。四条消息看上去都是 `@Desk3 @Desk3`。两条真正提到了机器人，一条提到同名的人，另一条只是手打的文字。把查询中引号内的 `ou_desk` 改成 `ou_other`，现在只有同名用户那条会触发。示例仅演示已通过发送人和群聊检查后的提及判断。请勿粘贴真实聊天内容。

准备好 Go、Python 3 和[可信的飞书 CLI 源码](https://github.com/larksuite/cli/tree/c1a2a8afdbabd612be2294feb862a0f8277203f4)，在 Worker 仓库根目录执行[回放脚本](../scripts/try-mentions.py)。Go 可能下载依赖。脚本通过临时测试文件调用 CLI 自己的事件处理器，再把结果交给临时 SQLite 收件箱两次。预期两条触发、两条仅留作上下文、四次重复投递均被忽略。无需飞书账号，不收发真实消息。

```sh
python3 -B scripts/try-mentions.py /path/to/cli
```

CLI v1.0.102 没有提供原文。示例中的 `raw_text` 是提案字段，用来区分占位符位置。只在测试支持它的版本时加 `--require-raw`。两种情况下，Worker 都按提及对象的 ID 决定是否提醒。

### 自己判断一次

[试试八个收件箱场景](https://octer-ai.github.io/skydive_worker/pairs/zh.html#mlx)，最后再对照工作台和 Qwen3-0.6B 实测的两种打分结果。特别留意重启后收到同一句话的两道题，看看工作台为什么要保留消息 ID。可以[用 MLX 复跑或用 Inspect AI 检查记录](https://github.com/octer-ai/skydive_worker/tree/gh-pages/pairs/mlx)。这组题只考查文字判断，不会发送消息。
