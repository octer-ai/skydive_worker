#!/bin/bash
# Compile the four Swift entry points in isolation. Never install or launch them.
set -eu
cd "$(dirname "$0")/.."
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
printf 'macOS %s · %s\n' "$(sw_vers -productVersion)" "$(uname -m)"
for name in Desk SyncRules FocusSky Bridge; do
  /usr/bin/xcrun swiftc "$name.swift" -o "$scratch/$name"
  printf '%s.swift  ' "$name"
  /usr/bin/lipo -archs "$scratch/$name"
done
