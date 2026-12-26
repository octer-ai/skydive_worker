# Apple Silicon build check · Apple 芯片编译检查

The [installer](../install.sh) builds the workbench and its helpers from Swift source on the target Mac. To check the architecture before granting desktop access, run the following from a checkout with Xcode Command Line Tools installed. This builds temporary binaries and removes them on exit. It never launches Worker, signs in or sends a message.

[安装脚本](../install.sh)会在目标 Mac 上从 Swift 源码编译工作台和辅助程序。装好 Xcode 命令行工具后，可先在仓库目录运行下面的命令核对架构。它只编译并检查临时文件，退出时清理，不启动工作台、不登录、不发消息。

```sh
bash scripts/check-architecture.sh
```

### Verified sample · 实测结果

[Source revision 8b45223](https://github.com/octer-ai/skydive_worker/tree/8b45223f5303976e61027627bdd61ea119e5617c) · Apple Swift 6.4.2 · [check script](../scripts/check-architecture.sh)

```text
macOS 27.2.1 · arm64
Desk.swift  arm64
SyncRules.swift  arm64
FocusSky.swift  arm64
Bridge.swift  arm64
```

Each line reports the architectures of a compiled Mach-O executable using `lipo -archs`. Desk builds the **SkydiveWorker** window. Bridge is the bundled Feishu helper. This check covers those binaries and the two Swift tools only. It does not test Intel, third-party dependencies, Skydive availability or live delivery.

每行是用 `lipo -archs` 读取的可执行文件架构。Desk 对应 **SkydiveWorker** 窗口，Bridge 是内置飞书辅助程序。本次只验证这四个 Swift 程序，未验证 Intel 机型、第三方依赖、Skydive 账号资格或真实消息投递。

[Try a temporary desk with fictional chats](https://octer-ai.github.io/skydive_worker/native/#en) · [使用模拟会话离线试用](https://octer-ai.github.io/skydive_worker/native/#zh)
