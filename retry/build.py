"""python3 build.py /path/to/git-checkout empty-output-directory"""
from pathlib import Path
import re
import subprocess
import sys

revision = "62b3347c82e0373fbbceea907b583f0f89c6ea75"
here = Path(__file__).resolve().parent
out = Path(sys.argv[2])
pkg = out / "src" / "worker_retry"
pkg.mkdir(parents=True)
(pkg/"__init__.py").write_text("")
(pkg/"practice.py").write_bytes((here/"practice.py").read_bytes())
(out/"pyproject.toml").write_bytes((here/"pyproject.toml").read_bytes())
for name in ("LICENSE", "transport.py", "workbench.py", "schedules.py", "sky.py"):
    raw = subprocess.check_output(["git", "-C", sys.argv[1], "show", revision+":"+name])
    if name == "LICENSE":
        (out/name).write_bytes(raw)
    else:
        (pkg/name).write_bytes(re.sub(rb"^import (sky|schedules|transport)\b", rb"from . import \1", raw, flags=re.M))
