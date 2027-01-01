# Monthly vs. every 30 days

A standalone, bilingual date calculator. Open index.html or zh.html in a browser. All calculations run locally without an account, dependencies or telemetry. A permalink contains the first date and run count in its URL fragment. The optional workbook provides the same comparison for 12 runs offline.

Start on January 31 and compare the February and March rows in 2027 and 2028. Each month uses the original day if it exists. The 30-day column is a comparison only. Dates follow the [monthly recurrence rule in skydive_worker](https://github.com/octer-ai/skydive_worker/blob/716eb4e/schedules.py#L68-L95). No times, catch-up, end dates or delivery are simulated. The calculator cannot create tasks.

MIT license. No build step.

### What if a calendar skips a month?

[Compare one event locally](https://octer-ai.github.io/skydive_worker/month/compare.html) · [用本地日程对照](https://octer-ai.github.io/skydive_worker/month/compare-zh.html)

The optional file reader accepts one simple monthly event. For a local test, choose sample.ics and compare the second occurrence. Worker uses February 28, 2027. A calendar using the [RFC 5545 recurrence rule](https://www.rfc-editor.org/rfc/rfc5545.html#section-3.3.10) skips the missing February 31 and uses March 31. Rows are by occurrence number. This is a date preview, with no calendar import into the app. See the page for supported inputs.


## Mac checklist

[Download](monthly-mac.zip) · [Usage / 使用说明](launcher.txt) · [Bash source](preview-monthly-dates.sh) · [Terminal capture](terminal.svg) recorded with termtosvg.

## Try the dates in a calendar

Use the .ics button on the preview or comparison page. A download contains only generic, free all-day events for the displayed Worker dates. Import once into an empty test calendar to avoid duplicates. Your app may apply its own alert settings. This is a static snapshot with no subscription. The one-event comparison tool does not read multi-event snapshots.

[Compare recurrence engines and inspect the fixtures](engines/README.md) · [下载工作台日期](https://octer-ai.github.io/skydive_worker/month/zh.html#2027-01-30/6)
