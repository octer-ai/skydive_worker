"""Recreate worker.json with the Python scheduler. Run from a skydive_worker checkout."""
from datetime import datetime, timedelta
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path.cwd()))
from schedules import iso, next_run


def six(start):
    row = dict(start=iso(start), end='2029-01-01T00:00', cadence='monthly')
    cursor = start
    dates = []
    for _ in range(6):
        run = next_run(row, cursor)
        dates.append(run.date().isoformat())
        cursor = run + timedelta(minutes=1)
    return dates


if __name__ == '__main__':
    starts = [datetime(year, 1, day) for year in (2027, 2028) for day in range(28, 32)]
    print(json.dumps({t.date().isoformat(): six(t) for t in starts}, indent=2))
