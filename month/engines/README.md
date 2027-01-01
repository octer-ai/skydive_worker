# Why did March 30 turn into March 28?

Start a monthly task on January 30, 2027. February has 28 days. March has 31, so the original day should return. Skydive Worker gives Jan 30 → Feb 28 → Mar 30. Try the [calendar preview](https://octer-ai.github.io/skydive_worker/month/#2027-01-30/6) or [中文预览](https://octer-ai.github.io/skydive_worker/month/zh.html#2027-01-30/6).

This compact rule picks the last valid candidate from the 28th through the 30th of each month.

```ics
DTSTART;VALUE=DATE:20270130
RRULE:FREQ=MONTHLY;COUNT=6;BYMONTHDAY=28,29,30;BYSETPOS=-1
```

Changing the candidate list to just 30 skips February under [RFC 5545 §3.3.10](https://datatracker.ietf.org/doc/html/rfc5545#section-3.3.10). Keeping the full list exposes a version difference. In ical.js 2.2.1, the third result is March 28. [Upstream fixed this](https://github.com/kewisch/ical.js/pull/1040). The preview download writes explicit all-day dates so the reader has no recurrence rule to expand.

## Reproduce

Use Node 24 in this folder. Run `npm install --ignore-scripts`, then `npm start`. Try `node check.cjs 2028-01-30` to switch to a leap year. Run `npm test` for all eight comparisons. The script prints the first ical.js 2.2.1 difference and exits with an error if rrule diverges from the reference dates.

On a Mac with a recent Swift toolchain, run `swift Check.swift` here. This creates a Gregorian Foundation recurrence with strict matching and set position −1. It does not access your calendar.

[worker.json](worker.json) holds the first six dates for each January 28–31 start in 2027 and 2028. From the [repository root at 06dcb50](https://github.com/octer-ai/skydive_worker/tree/06dcb50), run `python3 -B /path/to/worker.py` to regenerate it using [next_run](https://github.com/octer-ai/skydive_worker/blob/06dcb50/schedules.py#L68-L95). All data is synthetic.

| Date calculation | Differences from 48 Worker dates |
| --- | ---: |
| python-dateutil 4.0.0 | 0 |
| rrule 2.8.1 | 0 |
| ical.js 2.2.1 | 27 |
| [ical.js e6b2e61](https://github.com/kewisch/ical.js/commit/e6b2e61930d819ff72a7e5b399d52c8b92131106) | 0 |
| Foundation, Swift 6.4.2 on macOS 27.2.1 | 0 |

These counts compare by occurrence number for this particular set of monthly rules. They say nothing about a vendor's calendar import UI, time zones, notifications or yearly repeats.

## 中文

打开 [月报日期预览](https://octer-ai.github.io/skydive_worker/month/zh.html#2027-01-30/6)，首日选 1 月 30 日。2 月取月底，3 月恢复 30 日。旧版 ical.js 在这条规则下第三次排到了 3 月 28 日。上游已修复。预览导出时逐条写明日期。上面的 48 个结果只比较日期计算，未测试实际日历应用导入和提醒。
