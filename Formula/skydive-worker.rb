class SkydiveWorker < Formula
  desc "Try an offline Mac workbench or start the guided Skydive setup"
  homepage "https://github.com/octer-ai/skydive_worker"
  url "https://codeload.github.com/octer-ai/skydive_worker/tar.gz/bb8e2511d4b87b7c7d636b8454afa7e0bb579f3c",
      using: :curl
  version "2026.12.31"
  sha256 "7a0a16ced6ecd678a3b2dd58457f93601e7326e6db72a0e4872ad78c02100d60"
  license "MIT"

  depends_on macos: :tahoe

  resource "practice" do
    url "https://raw.githubusercontent.com/octer-ai/skydive_worker/8a7082f0f512b883378b19c1dbb992cf3cabf461/native/04-Worker-Mac-Practice.zip"
    sha256 "58c9ef6a12f3ca6cb3edb12f2e057852439522f23554a4f3a3d4bb35177485ba"
  end

  def install
    (libexec/"worker").install Dir["*"]
    (libexec/"practice").install resource("practice")
    (bin/"skydive-worker").write <<~SH
      #!/bin/bash
      set -eu
      case "${1:-help}" in
        try)
          shift
          exec /usr/bin/python3 -IB "#{libexec}/practice/try.py" "$@"
          ;;
        source)
          echo "#{libexec}/worker"
          ;;
        setup)
          [ "$#" -eq 1 ] || { echo "Usage: skydive-worker setup" >&2; exit 2; }
          cd "#{libexec}/worker"
          exec /bin/bash setup.sh
          ;;
        help|-h|--help)
          echo 'skydive-worker try [--lang en|zh] [--check|--smoke]  Offline trial with fictional chats'
          echo 'skydive-worker source   Print the path to the pinned source and work rules'
          echo 'skydive-worker setup    Start live setup (downloads, app install and login service)'
          ;;
        *)
          echo 'Run skydive-worker --help for usage.' >&2
          exit 2
          ;;
      esac
    SH
  end

  def caveats
    <<~EOS
      Run skydive-worker try for an offline desk with simulated messages.
      运行 skydive-worker try --lang zh 离线试用，不连接真实账号。

      For live setup, review INSTALL.en.md or INSTALL.md and the WORK_RULES
      templates in the directory printed by skydive-worker source first.
      Live setup installs a separate app and login service. Uninstalling this
      formula does not remove that app, its service or your data.
    EOS
  end

  test do
    assert_match "PASS · archive and tasks", shell_output("#{bin}/skydive-worker try --check")
    assert_path_exists libexec/"worker/setup.sh"
  end
end
