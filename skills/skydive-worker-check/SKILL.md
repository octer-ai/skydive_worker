---
name: skydive-worker-check
description: Check a target Mac for Octer's skydive_worker before installation. Use when someone wants to check macOS, developer tools, Skydive and Feishu CLI prerequisites without installing the workspace or accessing private messages.
license: MIT
---

# Check this Mac for skydive_worker

Answer in the user's language. Only run on the intended Mac. If your shell runs remotely, offer the block for local use. For a Windows or Linux user looking for a demo, offer the [browser simulation](https://octer-ai.github.io/skydive_worker/) directly.

Run this block in Bash for a local check. It prints fixed labels. Keep the check offline and leave existing apps, instructions, messages and credentials alone. A standalone copy of `setup.sh --check` can fetch a checkout, so skip it here.

```bash
(
  if [ "$(uname -s)" != Darwin ]; then echo NEED_MAC; exit 0; fi
  if [ "$(id -u)" = 0 ]; then echo USE_REGULAR_ACCOUNT; exit 0; fi
  version=$(sw_vers -productVersion 2>/dev/null)
  case "${version%%.*}" in
    ''|*[!0-9]*) echo CHECK_OS_VERSION; exit 0 ;;
  esac
  if [ "${version%%.*}" -lt 26 ]; then echo NEED_MACOS_26; exit 0; fi
  echo MACOS_OK
  if xcode-select -p >/dev/null 2>&1 &&
     xcrun --no-cache --find swiftc >/dev/null 2>&1 &&
     /usr/bin/python3 -IB -c 'import sqlite3,sys;sys.exit(sys.version_info < (3,9))' >/dev/null 2>&1
  then echo TOOLS_FOUND; else echo CHECK_TOOLS; fi
  if [ -d /Applications/ChatGPT.app/Contents/Resources/Skydive.app ] ||
     [ -d "$HOME/.codex/skydive/Skydive.app" ]
  then echo SKYDIVE_FOUND; else echo CHECK_CHATGPT; fi
  if command -v lark-cli >/dev/null || [ -x "$HOME/.local/bin/lark-cli" ]
  then echo CLI_FOUND; else echo CLI_NOT_FOUND; fi
)
```

Report the first blocker and one next step.

- For an OS or account stop, explain the requirement (macOS 26+ and a normal graphical login). Offer the browser simulation if an upgrade is impractical.
- Even with SKYDIVE_FOUND, only the owner can confirm access in the ChatGPT sidebar. If missing, check the desktop update and account access before installing tools.
- CHECK_TOOLS means to check Command Line Tools, Swift and Python 3.9+ with SQLite. The guided installer can request Command Line Tools and install the Feishu CLI. CLI_FOUND says nothing about sign-in or bot permissions.
- If the prerequisites look good, point to the [English guide](https://github.com/octer-ai/skydive_worker/blob/main/INSTALL.en.md) or [中文安装指南](https://github.com/octer-ai/skydive_worker/blob/main/INSTALL.md). Recommend reviewing the default work instructions and access scope before setup.

Stop after the check. Installation, permissions, sending a test message and verifying a real reply are separate actions.
