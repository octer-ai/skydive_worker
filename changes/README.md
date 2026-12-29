# Checklist changes

[Open in English](https://octer-ai.github.io/skydive_worker/changes/) · [中文版](https://octer-ai.github.io/skydive_worker/changes/zh.html)

Save Checklist-en.html or Checklist-zh.html and open it directly. Each is self-contained. The tool reads only files you select, uses no external code, makes no comparison requests and stores no lists. The text export contains changed rows including earlier versions. Review that text before sharing it.

Use one task per line, for example `- [x] A: Slides delivered`. Reorder entries freely, but retain IDs. IDs are case-sensitive. The comparison checks task text and checkbox state. It cannot tell you that an item was edited and then changed back. Worker itself uses task versions to catch that case. There is no direct connection to your desk, a bot, or a production database.

The example comes from [the archive exercise](../review/) and [PR 20](https://github.com/octer-ai/skydive_worker/pull/20). Run the comparison tests with `node test.cjs`. The inline assets are skin.css, diff.js and ui.js. Verify their content hashes in the CSP when editing.

MIT, Octer. Created with AI assistance.
