# Octer skydive_worker · First reply / 首次私聊验收

Based on https://github.com/octer-ai/skydive_worker/tree/bfab0f164dbe412237daecae2deb0f8629b390dd

## Can this Mac run Worker? · 这台 Mac 能运行吗？

Use macOS 26 or later and check that your account shows Skydive in ChatGPT for Mac. The live desk needs a Feishu bot. For the first trial, use a separate Mac user, a fresh owner-only test bot and empty Skydive instructions. Review permissions and both instruction files before setup. Stay at the Mac.

需要 macOS 26 及以上，ChatGPT 桌面端当前账号可见 Skydive，并有飞书机器人。首次私聊试用请用独立的全新 Mac 用户、仅应用所有者可访问的新测试机器人和空白 Skydive 指令。先看权限和两份工作指令，全程在场。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/INSTALL.en.md)

## Find the app in Spotlight · 在聚焦里找工作台

Search for SkydiveWorker. The background helper in Accessibility settings is still called FeishuSkydive. If the app opens, check readiness before reinstalling.

按 ⌘ 空格搜索 SkydiveWorker。辅助功能权限列表里的后台助手仍叫 FeishuSkydive。工作台打开后先查就绪状态，避免重复安装。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/INSTALL.md)

## INSTALLED_WAITING_FOR_FEISHU · 等待飞书绑定

Open the setup window. The app owner must confirm the bot and complete publishing. Preserve existing bindings. Never paste a login link, token or app secret into a chat.

回到设置窗口，由应用所有者确认机器人并完成发布。保留现有绑定。登录链接、令牌和应用密钥都不要粘贴到对话里。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/scripts/verify.py)

## INSTALLED_PENDING · 本机还有检查项

Read the specific check under the status. If the service state is stale, run bash service.sh status in the project directory. For a draft, review the text in the workbench before saving. For an unconfirmed alert, check progress before retrying.

先读状态下方的具体原因。状态过期时，在项目目录执行 bash service.sh status。有草稿时先核对再保存。提醒未确认时先检查原任务进度，避免重复派发。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/scripts/verify.py)

## READY · 本机就绪

READY checks local state only. From the installed source directory run /usr/bin/python3 scripts/verify.py --wait-reply and leave it open. The app owner has three minutes to send the full newly generated line in a private chat with the test bot. Use the current test ID only.

READY 只说明本机就绪。在安装对应的源码目录执行 /usr/bin/python3 scripts/verify.py --wait-reply，保持终端打开。应用所有者在三分钟内把新生成的整行原样私发给测试机器人。只用本次验收编号。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/scripts/verify.py)

## No incoming test message · 工作台还没收到本次验收私聊

The check looks for the owner’s private message containing this run’s marker. Check the sender, bot and full test line. A group mention or a previous run cannot satisfy this test.

验收程序查找应用所有者发来的、包含本次编号的私聊。核对发送者、机器人和整行文字。群内提及或上一次测试的消息都不算。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/scripts/verify.py)

## Received but alert unconfirmed · 已收件，提醒尚未确认

The private message is in Worker. Check the Skydive text input and instruction sync. Look at the original task before sending another message. Do not assume a failed delivery.

工作台已收到这条私聊。检查 Skydive 文字输入框和工作指令同步状态。先核对原任务是否在执行，避免把未确认当成失败而重复发送。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/scripts/verify.py)

## Why did 42 fail? · 为什么发了 42 还没通过？

The notice reached Skydive. Look at ToDo and the original message. The check needs a text reply containing only 42, in the same chat and attached to this exact request. A standalone 42 or a reply to an older message fails. Look for terminal confirmation.

提醒已投递。查看待办和原消息。必须在同一会话引用本次验收原消息，文本只写 42。另发一条 42、回复旧消息都无法通过。以本次终端验收结果为准。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/scripts/verify.py)

## Visible group message, no alert · 群消息可见但没提醒

With the relevant Feishu permissions, ordinary group messages provide context. To send a request or a change, explicitly mention the bot in a new group message. Use fictional data for tests.

飞书权限齐备时，普通群消息可以提供上下文。要派活或改需求，单独新发一条并明确 @ 机器人。验收只使用虚构资料。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/docs/routing.md)

## What should memory keep? · 什么值得写进自进化记忆？

Keep a reusable check such as “Compare the last frame with the latest brief before delivery.” Leave project dates and client details out. Instructions and memory are shared across chats. Octer RSI integration is planned.

可以保留“交付前核对片尾与最新需求是否一致”这类通用检查。不要写进某次活动日期、客户信息或凭证。指令和记忆跨会话共享。接入 Octer RSI 尚在计划中。

[Source](https://github.com/octer-ai/skydive_worker/blob/bfab0f164dbe412237daecae2deb0f8629b390dd/README.md)
