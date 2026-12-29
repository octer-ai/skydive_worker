# Monthly vs. every 30 days

A standalone, bilingual date calculator. Open index.html or zh.html in a browser. All calculations run locally without an account, dependencies or telemetry. A permalink contains the first date and run count in its URL fragment. The optional workbook provides the same comparison for 12 runs offline.

Start on January 31 and compare the February and March rows in 2027 and 2028. Each month uses the original day if it exists. The 30-day column is a comparison only. Dates follow the [monthly recurrence rule in skydive_worker](https://github.com/octer-ai/skydive_worker/blob/716eb4e/schedules.py#L68-L95). No times, catch-up, end dates or delivery are simulated. The calculator cannot create tasks.

MIT license. No build step.
