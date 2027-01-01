# Will the recording arrive as a file?

[Try the Go Playground model](https://go.dev/play/p/LKXiqPpCPna) · [54 CLI cases](cases.tsv) · [18 Worker checks](worker.txt) · [中文说明](#复现说明)

A teammate wants the original recording as an attachment. With a file message, does the upload also use a compatible type? A command preview alone misses the multipart request. The Playground models the decision for ordinary filenames. Set `candidate` to `false` and run again to compare. Use fictional names only. Go receives the code.

## What ran on macOS arm64

[WenyuanZhou10's PR #3009](https://github.com/larksuite/cli/pull/3009) addresses [our report](https://github.com/larksuite/cli/issues/2991). We added 15 inputs to the author's 12. Each runs through send and reply with mock HTTP. The assertions cover the multipart fields, bytes, final message type and content. Go 1.26.12 ran this one test group. No live Feishu upload, delivery, playback or codec check took place.

| Tested code | Passed | Failed |
| --- | ---: | ---: |
| Base c1a2a8a with the expanded tests | 30 | 24 |
| Same base with the proposed helpers.go changes at 8cb8c4f | 54 | 0 |

The new cases include local and mock URL inputs ending in .avi, .MkV, .WEBM, .oGg, .OpUs, .CSV and .mov.zip, plus a local name with a space and Chinese characters. The 24 differences are video attachments. For example, the upload for `验片 03.MOV` changed from `mp4` to `stream`, while the message stayed `file`. Audio attachments still produce `opus/file` in both versions. The audio tests preserve that behavior without asserting service acceptance. Worker explicitly requests `stream/file` for these audio attachments too.

## Reproduce the mock HTTP checks

Download [matrix.patch](matrix.patch) in an empty directory. Inspect the patch and upstream code before running. Git and Go are required. Initial checkout and module downloads need network access. The mock test uses dummy inputs.

```sh
git clone --no-checkout --depth=1 https://github.com/larksuite/cli.git cli
cd cli
git fetch --depth=1 origin c1a2a8afdbabd612be2294feb862a0f8277203f4 refs/pull/3009/head
base=c1a2a8afdbabd612be2294feb862a0f8277203f4
head=8cb8c4f534b3f81eac64095b0b6062de6e43cadc
git cat-file -e "$head^{commit}" || git fetch --depth=1 origin "$head"
git switch --detach "$base"
git restore --source="$head" -- shortcuts/im/im_messages_file_video_test.go
git apply ../matrix.patch
go test -count=1 ./shortcuts/im -run '^TestMessagesMediaUploadMatchesMessageType$' -v
```

Expect failures on the baseline. Then apply the single implementation file from the pinned proposal and repeat in the same checkout.

```sh
git restore --source="$head" -- shortcuts/im/helpers.go
go test -count=1 ./shortcuts/im -run '^TestMessagesMediaUploadMatchesMessageType$' -v
```

## Compare the downstream path

Save [worker_check.py](worker_check.py) in another empty directory. This separate Python check runs [Worker's reply function](https://github.com/octer-ai/skydive_worker/blob/06dcb5064e5afe9c1fca6724e6d300dff3be8ff6/transport.py#L228-L264) with the CLI boundary mocked, checking direct sends and quoted replies for nine synthetic names. No account or Skydive installation is required.

```sh
git clone --no-checkout --depth=1 https://github.com/octer-ai/skydive_worker.git
git -C skydive_worker fetch --depth=1 origin 06dcb5064e5afe9c1fca6724e6d300dff3be8ff6
git -C skydive_worker switch --detach 06dcb5064e5afe9c1fca6724e6d300dff3be8ff6
python3 -B worker_check.py
```

## 复现说明

[在线练习](https://go.dev/play/p/LKXiqPpCPna)只模拟文件类型选择。点击 Run，再把 candidate 改成 false 重跑。代码会提交到 Go 服务，请只用虚构文件名。

上面的真实 CLI 测试在模拟网络层核对发出请求的字段和字节。旧版 54 项中 24 项不符合预期，换入候选实现后 54 项通过。音频附件仍采用 opus/file，Worker 对音频原件另行指定 stream/file。另有 18 项 Python 检查直接调用工作台代码，在调用 CLI 前截取参数。所有结果都不能证明飞书实际送达。完整步骤及固定版本见上文。

Patch context comes from larksuite/cli, © 2026 Lark Technologies Pte. Ltd., [MIT](LICENSE-lark). Prepared by the Octer project with Codex assistance.
