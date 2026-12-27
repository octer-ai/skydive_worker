"""A synthetic two-part delivery using skydive_worker and a fake Feishu endpoint."""
import argparse
import json
import tempfile
import time
from pathlib import Path
from unittest.mock import patch

from . import transport, workbench


def run(choice=None, zh=False):
    def t(en, cn):
        return cn if zh else en

    print(t("Octer / skydive_worker    DELIVERY DRILL", "Octer / skydive_worker    交付演练"))
    print(t("Local SQLite, simulated delivery. No chat account.",
            "本地 SQLite，模拟收发。无需聊天账号。"))
    print(t("Request: send notes.txt and cut.MOV to this chat.",
            "任务：把 notes.txt 和 cut.MOV 发到当前会话。"))
    delivered = []
    uploads = []

    def invoke(args, body=None, cwd=None, timeout=None):
        if args[:3] == ["im", "files", "create"]:
            name = json.loads(args[args.index("--data")+1])["file_name"]
            uploads.append(name)
            if len(uploads) == 1:
                raise TimeoutError("simulated: file upload only")
            return {"data": {"file_key": "file_demo"}}
        if args[:2] != ["im", "+messages-reply"] or args[args.index("--message-id")+1] != "om_job":
            raise AssertionError("Unexpected operation")
        if "--file" in args:
            delivered.append(Path(args[args.index("--file")+1]).name)
        elif json.loads(body) == {"file_key": "file_demo"}:
            delivered.append(uploads[-1])
        else:
            raise AssertionError("Unexpected payload")
        return {"data": {"message_id": "om_sent" + str(len(delivered))}}

    with tempfile.TemporaryDirectory() as tmp, patch.object(transport, "log"), \
            patch.object(transport, "verify"), patch.object(transport, "invoke", side_effect=invoke), \
            patch.object(workbench.Desk, "sync_recalls", return_value=set()):
        cfg = dict(owner="ou_demo", bot="ou_worker", name="Worker")
        desk = workbench.Desk(cfg, Path(tmp) / "drill.sqlite")
        desk.receive(dict(type="im.message.receive_v1", sender_id="ou_demo", sender_type="user",
                          chat_id="oc_demo", chat_type="p2p", message_id="om_job",
                          content="Two files", message_type="text", create_time=str(int(time.time()*1000))))
        def send(name, key, more):
            desk.action(dict(op="send", chat="oc_demo", mid="om_job", key=key*32, more=more,
                             kind="file", filename=name, data="YQ=="))

        def report():
            done = desk.target("oc_demo", "om_job")["handled"]
            print(t("Receipt: ", "模拟收件箱：") + " + ".join(delivered))
            print(t("Request: ", "原任务：") + (t("closed", "已处理") if done else t("pending", "待处理")))
            return bool(done)

        send("notes.txt", "a", True)
        try:
            send("cut.MOV", "b", False)
        except workbench.Feedback as error:
            if not isinstance(error.__cause__, transport.UploadFailed):
                raise
        else:
            raise AssertionError("Expected an upload failure")
        print(t("cut.MOV upload failed BEFORE its reply was submitted.",
                "cut.MOV 上传失败，尚未提交这条回复。"))
        if report():
            raise AssertionError("Request closed before the last part")
        print(t("\n1  Retry only cut.MOV   2  Start a fresh batch   3  Stop",
                "\n1  仅重试 cut.MOV   2  重新建一批，全部发送   3  停止"))
        if choice is None:
            try:
                choice = input(t("Your call [1/2/3] > ", "你的选择 [1/2/3] > ")).strip()
            except EOFError:
                choice = ""
            if choice not in ("1", "2", "3"):
                raise SystemExit(t("Choose 1, 2 or 3.", "请选择 1、2 或 3。"))
        print()
        if choice == "2":
            send("notes.txt", "c", True)
        if choice != "3":
            send("cut.MOV", "b" if choice == "1" else "d", False)
        done = report()
        if delivered == ["notes.txt", "cut.MOV"] and done:
            print(t("Both files arrived once.", "两份文件各送达一次。"))
        elif len(delivered) > 2:
            print(t("Closed, but notes.txt arrived twice.", "任务已处理，但 notes.txt 重复送达。"))
        else:
            print(t("One file is still missing.", "还缺一份文件。"))
        print(t("Memory: retry only a confirmed missing part.",
                "记忆：只补发确认缺失的部分。"))
        print(t("If the reply itself timed out, verify delivery first.",
                "如果是提交回复后超时，先核实送达情况。"))
        return done, delivered


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zh", action="store_true", help="中文")
    parser.add_argument("--choose", choices=("1","2","3"), help="Replay one choice")
    args = parser.parse_args()
    run(args.choose, args.zh)
