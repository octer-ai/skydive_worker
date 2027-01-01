# Worker Attachment Check for Dropzone 5

[Download the ZIP](https://octer-ai.github.io/skydive_worker/check-files/dropzone/worker-attachment-check.zip) and unzip it. With Dropzone 5 installed, drag the .dzbundle to **Add to Grid**. Click for limits, or drop files to see the results. The action uses built-in Python, needs no account and makes no network requests. For a quick test, drop two small files called `cut, final.mov` and `cut_ final.mov`. They share a name after Worker prepares them. Rename one to help your teammate tell the versions apart.

The check uses file metadata. It skips folders and symbolic links. Exact limits are 10 MiB for previews and 30 MiB for attachments. Image hints use filename extensions. Worker checks MIME type, and delivery still depends on Feishu. For batches above eight files the report prioritizes failures, then ambiguous names. Numbers follow the input order.

**Validation** · Run `python3 test_check.py` from this directory to check sparse files and simulated Dropzone callbacks. The action has not been tested in the Dropzone GUI. [Try the web checker](https://octer-ai.github.io/skydive_worker/check-files/) without installing anything.

## 中文说明

已安装 Dropzone 5 的用户可下载压缩包，解压后将 .dzbundle 拖到 **Add to Grid**。点击查看限制，拖入文件检查大小和重名。动作界面为英文，无需登录。只读元数据，不上传、不改名。图片按扩展名初判，实际发送仍以工作台及飞书为准。超过八个文件时优先列出有问题的文件。已用模拟回调测试，尚未在 Dropzone 图形界面验证。[直接试用网页版](https://octer-ai.github.io/skydive_worker/check-files/zh.html)
