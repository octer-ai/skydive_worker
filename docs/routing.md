# Check routing offline

[Try a two-tab recall](https://octer-ai.github.io/skydive_worker/lab/?lang=en#pair). Start the lab, open the teammate tab on the same device and recall A there. Return to the desk and reply to B. The two tabs share only fictional events and status, with no live account.

[简体中文](#离线验证会话处理) · [Play a shift](shift.md) · [Try two live chats](three-messages.md)

Can a message stay visible without waking Skydive? If a file fails midway, does the request disappear? Run five checks against the actual Worker message store before connecting a bot.

**[Replay five events in your browser](https://octer-ai.github.io/skydive_worker/lab/?lang=en#xdfrb)** or [download the Python archive](https://octer-ai.github.io/skydive_worker/lab/worker.pyz) and run `python3 -I worker.pyz xdfrb` in the download folder with Python 3.9+ and SQLite. Both use [the same snapshot](https://github.com/octer-ai/skydive_worker/tree/gh-pages/lab). A cross-chat reply, duplicate and timeout leave both requests pending. A recall clears only the group request. A simulated reply clears the private one. Use the tests below for your current checkout.

From a clean checkout of this repository, run the command below with Python 3 on macOS. The tests use temporary databases, fictional senders and simulated notifications and delivery. No Feishu credentials, Mac accessibility grants or running Skydive session are needed.

```sh
python3 -B -m unittest -v \
  test_bridge.TestDesk.test_live_group_context_is_visible_but_only_mention_notifies \
  test_bridge.TestDesk.test_no_cross_chat_or_arbitrary_reply \
  test_bridge.TestDesk.test_reply_mapping \
  test_bridge.TestDesk.test_failure_does_not_mark_done \
  test_bridge.TestDesk.test_multifile_reply_completes_only_after_last_part
```

Look for **Ran 5 tests** and **OK**. [Inspect the test cases](../test_bridge.py).

| Simulated event | Expected result |
| --- | --- |
| A group message, a mention of someone else, then a mention of the bot | Context remains visible. Only the last message triggers a notification. |
| Reply to the wrong chat or an unknown message | Worker rejects the request. |
| Two requests and one reply | Only the targeted message is handled. |
| A reply times out | The request stays open. |
| An image succeeds, a file fails, then delivery resumes | The request remains open until the last part succeeds. |

These checks cover the local bridge. To test how an agent interprets a change or whether a reply arrives in Feishu, [set up the Mac](../INSTALL.en.md) and [try three messages](three-messages.md).

## 离线验证会话处理

[试试双标签页撤回](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#pair)。启动演练后，在同一浏览器打开同事页并撤回 A，回到工作台回复 B。两页仅交换模拟事件和状态，不访问真实账号。

[体验一次值班](shift.zh-CN.md) · [用两个真实会话测试](three-messages.md#三条消息挑战)

普通群消息能不能保留上下文，又不打断工作？附件发到一半失败，请求还在不在？连接机器人前，可以先用项目自带的五项测试检查工作台的消息处理逻辑。

**[在浏览器复现五步](https://octer-ai.github.io/skydive_worker/lab/?lang=zh#xdfrb)**，或[下载 Python 包](https://octer-ai.github.io/skydive_worker/lab/worker.pyz)，在下载目录用带 SQLite 的 Python 3.9 或更高版本运行 `python3 -I worker.pyz xdfrb`。两端使用[同一份代码快照](https://github.com/octer-ai/skydive_worker/tree/gh-pages/lab)。跨会话回复、重复推送和发送超时后，两条请求都还在。撤回群请求后，只剩私聊。模拟回复私聊后，待回复清零。验证当前源码请用上方测试命令。

在 Mac 上用 Python 3，从刚下载的项目根目录执行上方命令。测试使用临时数据库和虚构的发件人，模拟提醒和投递。无需飞书凭证、辅助功能授权或启动 Skydive。

看到 **Ran 5 tests** 和 **OK** 表示五项均通过。[查看测试源码](../test_bridge.py)。

| 模拟操作 | 预期结果 |
| --- | --- |
| 普通群消息、提及其他成员、最后提及机器人 | 保留上下文，只有最后一条触发提醒。 |
| 尝试跨会话回复或回复未知消息 | 工作台拒绝这次请求。 |
| 连收两条请求，只回复一条 | 只有对应的消息标记为已处理。 |
| 发送超时 | 原请求仍待处理。 |
| 图片发送成功、文件失败、重试后继续发送 | 最后一部分成功后，原请求才标记为已处理。 |

这些检查仅覆盖本地消息处理。要判断智能体能否听懂临时变更、飞书能否实际收到结果，请[完成安装](../INSTALL.md)再做[三条消息挑战](three-messages.md#三条消息挑战)。
