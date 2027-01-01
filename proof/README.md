# Check two screenshots with a single Tesseract.js worker

[Run in a browser](https://octer-ai.github.io/skydive_worker/proof/) · [中文版](https://octer-ai.github.io/skydive_worker/proof/zh.html) · [Node.js kit](https://octer-ai.github.io/skydive_worker/proof/worker-proof.zip)

Two fictional lunch quotes both add up to ¥500. Only Alice changed her headcount. Can you tell which reply applied her change to Ben’s order too?

Open the page and click **Scan both images**. The two PNGs are read locally with Tesseract.js 7. Switch to **Correct pair** and scan again. Compare the numbers below each image. Try **Missing line** to see when the checker asks for manual review.

## Try your own test images

Run [the three-message exercise](https://github.com/octer-ai/skydive_worker/blob/main/docs/three-messages.md) with fictional data. Ask the agent for two lines with whole numbers, using the labels below. Crop a light-background PNG for each reply. The English labels are required even on the Chinese page.

```text
TOTAL 420
LEFT 80
```

Select Alice’s crop on the left and Ben’s on the right. On narrow screens Alice comes first. Each file must be a regular PNG up to 5 MiB and 5 megapixels. The supplied examples are synthetic text images. The scanner cannot establish recipient identity, timing or delivery. Check the digits against the images. A clear but misread digit can pass a confidence check.

## Browser implementation

[app.js](app.js) starts one English LSTM worker on demand and uses it sequentially for both images and subsequent pairs. It disables concurrent scans and terminates the worker on reset or page exit. The language file, WebAssembly cores and worker script are served alongside the page. User crops use local object URLs, revoked on replacement or reset. No API key, image upload, model server or CDN is required.

[check.js](check.js) accepts just two labeled lines and rejects ambiguous characters or an overall OCR confidence below 80. This threshold is a heuristic for this exercise. It checks the budget, then compares both quotes with their respective briefs. Alice expects 15 × 28 = 420 with 80 left. Ben expects 12 × 32 = 384 with 116 left.

To serve the browser version locally, obtain this directory including vendor from the gh-pages branch and run the following in it. Open http://127.0.0.1:8000/ in a current browser.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Run the same checks from Node.js

Extract the smaller Node.js kit linked above into an empty directory. Review the source before running. Tested on Node.js 24. The install downloads pinned npm packages. Subsequent checks use a local model and read local PNG bytes. No browser or Feishu credentials are needed.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node verify.cjs
node verify.cjs fixtures/alice.png fixtures/ben.png
```

Without arguments the script tests eight pairs and four parsing guards. With two local paths it prints the numbers and a JSON status. Use the exit code to flag screenshots from a test run.

| Second file alongside alice.png | Result | Exit |
| --- | --- | --- |
| ben.png | match | 0 |
| crossed.png | crossed | 1 |
| missing.png | review | 2 |

Exit 1 means the amounts do not match this exercise. Exit 2 also covers invalid inputs or runtime errors. [make.swift](fixtures/make.swift) regenerates the six synthetic images on macOS. It is optional.

## 中文说明

选择「扫描两张截图」，先试两份金额都能凑齐 500 元却用错人数的样例，再试正确、漏行和旧人数。要换成自己的测试结果，请用虚构数据，把每份回复裁成上面格式的两行英文标签和整数。图片在浏览器本地识别。请对照原图和会话确认数字、收件人和送达情况。

下载 Node.js 测试包后解压，按上面的三行命令运行。首次安装需要联网。命令行按甲、乙顺序接收两张本地 PNG，返回 0 表示金额符合练习，1 表示不匹配，2 表示需要人工复核或运行出错。

## Credits

This is a separate skydive_worker exercise produced by Octer with Codex assistance. The main app does not use this OCR checker. The original exercise code is [MIT licensed](LICENSE). The browser distribution includes unmodified [Tesseract.js 7.0.0](https://github.com/naptha/tesseract.js) and [core 7.0.0](https://github.com/naptha/tesseract.js-core) under Apache 2.0, including upstream [library](vendor/Tesseract-LICENSE.md), [core](vendor/Core-LICENSE) and minified bundle notices. English data comes from the 4.0.0_best_int directory in [@tesseract.js-data/eng 1.0.0](https://www.npmjs.com/package/@tesseract.js-data/eng), packaged under MIT. See also the [Tesseract data license](https://github.com/tesseract-ocr/tessdata_fast/blob/main/LICENSE). The Node kit installs these dependencies from npm.
