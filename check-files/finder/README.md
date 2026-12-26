# Find large files before you send them

Two Finder Smart Folders for [Octer skydive_worker](https://github.com/octer-ai/skydive_worker). Open the English folder in the ZIP and double-click either saved search in Finder. Nothing to install. You can drag a search into the sidebar to keep it handy.

- **01 Images to send as files** finds .png, .jpg, .jpeg, .gif and .webp files over 10 MiB and up to 30 MiB. In Worker, attach the original as a file.
- **02 Files over 30 MiB** finds files too large for Worker attachments. Export a smaller copy, then [check it locally](https://octer-ai.github.io/skydive_worker/check-files/).

The searches use Spotlight metadata for indexed personal files modified today or in the previous six calendar days. Results may include cloud files, lag behind edits or omit unindexed locations. File extensions are hints. Worker also checks the type when sending an image. A size match cannot confirm delivery. Each MiB is 1,048,576 bytes.

A Smart Folder shows the originals. Deleting a result deletes the real file. To stop using these searches, remove only the downloaded .savedSearch files and any sidebar shortcuts. Review the XML with a text editor. The ZIP contains no executable, bot, tracking or upload code.

## 发送前，在 Finder 里找出大文件

解压后打开「简体中文」目录，在 Finder 中双击任意智能文件夹即可。常用的可以拖到侧边栏。无需安装 Worker 或登录飞书。

- **01 建议改发附件的图片**。筛选大于 10 MiB、且不超过 30 MiB 的 PNG、JPG、JPEG、GIF 和 WebP。要保留原图，请在工作台选择附件发送。
- **02 超过 30 MiB 的文件**。这些文件超过工作台附件上限。可先导出较小副本，再到[本机检查页](https://octer-ai.github.io/skydive_worker/check-files/zh.html)核对。

两个搜索都限定在今天及前六个自然日内修改、已被 Spotlight 索引的个人文件。结果可能含云端文件，索引更新可能延迟。扩展名仅供初筛，工作台发送图片时还会核对文件类型。通过大小检查不代表飞书已送达。1 MiB 等于 1,048,576 字节。

搜索结果指向原件。删除结果会删除真实文件。停用时只移除下载的 .savedSearch 文件和侧边栏快捷入口。压缩包仅含 XML 和说明文本，无可执行程序，不上传文件。

## About Worker · 关于工作台

[Watch Worker on a Mac](https://octer-ai.github.io/skydive_worker/watch/) or [try the desk](https://octer-ai.github.io/skydive_worker/desk/). Skydive can keep a useful delivery check in Self-Evolving Memory. [Octer RSI](https://octer.ai/rsi-lab) integration is planned.

[观看 Mac 实录](https://octer-ai.github.io/skydive_worker/watch/zh/)或[试用工作台](https://octer-ai.github.io/skydive_worker/desk/?lang=zh)。Skydive 可把交付经验整理进自进化记忆。项目计划接入 [Octer RSI](https://octer.ai/rsi-lab)。

[Apple Smart Folders](https://support.apple.com/en-lamr/guide/mac-help/mchlp2804/mac) · [Worker limits](https://github.com/octer-ai/skydive_worker/blob/d5a27ca/workbench.py#L21-L22)
