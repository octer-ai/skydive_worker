"""Check one specific preview's Mach-O headers without installing or extracting it."""
import hashlib
from pathlib import Path
import plistlib
import struct
import sys
import zipfile

digest = '0481649b5468bd5aacd88e58e89f664a7bb6c5a95941db6762f7820f402ec3a0'
if len(sys.argv) != 2:
    raise SystemExit('Usage: python3 -I inspect-build.py path/to/06-Worker-arm64-inspection.zip')
archive = Path(sys.argv[1])
if archive.stat().st_size > 1000000 or hashlib.sha256(archive.read_bytes()).hexdigest() != digest:
    raise SystemExit('Wrong sample or unexpected download. Expected SHA-256 ' + digest)
base = 'Architecture-Sample-4f0aef3/SkydiveWorker.app/Contents/'
with zipfile.ZipFile(archive) as z:
    for directory in (base, base + 'Helpers/FeishuSkydive.app/Contents/'):
        meta = plistlib.loads(z.read(directory + 'Info.plist'))
        executable = meta['CFBundleExecutable']
        with z.open(directory + 'MacOS/' + executable) as stream:
            magic, cpu, subtype, kind = struct.unpack('<IIII', stream.read(16))
        if (magic, cpu, kind) != (0xfeedfacf, 0x0100000c, 2):
            raise SystemExit('Unexpected Mach-O header for ' + executable)
        print(executable, 'build', meta['CFBundleVersion'], '· arm64 · 64-bit Mach-O executable')
