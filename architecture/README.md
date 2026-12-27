# SkydiveWorker · Build 1 · Apple Silicon

[Source revision](https://github.com/octer-ai/skydive_worker/tree/4f0aef3ac1e0b09790f1faf3c4b343827c0d394e) · [Build steps](https://github.com/octer-ai/skydive_worker/blob/4f0aef3/install.sh#L61-L99) · [Inspect the checker](inspect-build.py)

This is a **build sample for inspection only**. Leave the app closed. The arm64 bundle includes the nested Feishu helper. It expects a separately configured service and can start that service on a configured Mac. It has ad hoc signatures and no Apple notarization. Use the normal [setup guide](https://github.com/octer-ai/skydive_worker/blob/main/INSTALL.en.md) for installation.

仅供静态检查。请勿打开或安装样本。包内含 arm64 工作台及飞书辅助程序，使用临时签名，未经 Apple 公证。工作台依赖单独配置的服务，在已配置的电脑上打开可能启动服务。实际使用请按[安装指南](https://github.com/octer-ai/skydive_worker/blob/main/INSTALL.md)从源码安装。

Download the [ZIP](https://octer-ai.github.io/skydive_worker/architecture/06-Worker-arm64-inspection.zip) and [Python checker](https://octer-ai.github.io/skydive_worker/architecture/inspect-build.py) into the same directory. Review the script before running it. The check reads the ZIP in place on Mac, Windows or Linux. It compares the archive to the published digest, then reads each app’s build number and executable header. No binary execution, extraction, permissions or Mac required.

下载 ZIP 和检查脚本，放在同一目录。检查源码后用 Python 3 运行。脚本比对公开的 SHA-256，直接读取两项构建号和可执行文件头，不解压、不执行二进制文件。这个检查仅核实样本内容，不能验证系统授权、飞书消息或 Skydive 运行情况。

```sh
python3 -I inspect-build.py 06-Worker-arm64-inspection.zip
```

```text
SkydiveWorker build 1 · arm64 · 64-bit Mach-O executable
FeishuSkydive build 1 · arm64 · 64-bit Mach-O executable
```

SHA-256 · 0481649b5468bd5aacd88e58e89f664a7bb6c5a95941db6762f7820f402ec3a0

The included reproduce.sh builds only the original installer’s compilation section on an Apple Silicon Mac. Review it and use a clean checkout of the linked revision. Compiler versions can change binary hashes. The MIT license is included.
