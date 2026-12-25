"""A disposable Octer skydive_worker session. No bot, sync process or login."""
import argparse
import json
import secrets
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from workbench import Desk, Feedback

LOCAL = frozenset('state send schedule_list schedule_save schedule_delete journal_list journal_save journal_origin journal_archive archive_list archive_detail rules save_evolution'.split())


class Session:
    def __init__(self, root, lang):
        self.lang = lang
        self.desk = Desk(dict(name='Peter · Offline', everyone=True, bot='ou_demo'), root/'practice.sqlite')
        self.desk.sync_recalls = lambda *args, **kwargs: set()
        self.inject('Mia', 'om_a', self.tr('Poster draft for Thursday. What date should I put on it?',
                                          '海报初稿定在周四。请核对交付日期。'))
        self.inject('Ben', 'om_b', self.tr('The invitation is due Thursday too. Can you confirm?',
                                          '邀请函也定在周四，能确认一下吗？'))
        for person, mid, text in [
            ('Mia','om_a',self.tr('Mia · Confirm the poster date','Mia · 确认海报日期')),
            ('Ben','om_b',self.tr('Ben · Confirm the invitation date','Ben · 确认邀请函日期'))
        ]:
            self.desk.save_task(dict(task=secrets.token_hex(16), version=0, done=False, body=text,
                                     source=mid, originChat='oc_'+person))
        with self.desk.db() as db:
            db.execute("UPDATE rooms SET cursor='end'")
            db.execute("DELETE FROM schedules")

    def tr(self, en, zh):
        return zh if self.lang=='zh' else en

    def inject(self, person, mid, text):
        return self.desk.receive(dict(sender_id='ou_'+person, sender_name=person, sender_type='user',
            chat_type='p2p', chat_id='oc_'+person, message_type='text', message_id=mid,
            create_time=str(time.time_ns()//1_000_000), type='im.message.receive_v1', content=text))

    def handle(self, req):
        op = req.get('op')
        if op=='revise':
            # Simulate a corrected request: one recall followed by a replacement.
            with self.desk.db() as db:
                old=db.execute("SELECT handled FROM messages WHERE mid='om_a'").fetchone()
                if not old or old[0]:
                    raise Feedback(self.tr('Start a new session to try the change before replying.',
                                           '请重新开始一次试用，在回复之前改期。'))
                self.desk.mark_recalled(db, 'oc_Mia', 'om_a')
            self.inject('Mia','om_change',self.tr('Only the poster moved to Friday. Please confirm here.',
                                                 '仅海报改到周五，请在这里确认。'))
            with self.desk.db() as db:
                db.execute("UPDATE journal_tasks SET source_mid='om_change' WHERE source_mid='om_a' AND finished=0")
            return True
        if op not in LOCAL or (op=='send' and req.get('kind')!='text'):
            raise Feedback(self.tr('Unavailable offline. Use fictional text only.', '离线试用仅限虚构文字。'))
        return self.desk.action(req)


def serve(root, lang, smoke):
    print('Compiling the trial locally · 正在本机编译试用版', flush=True)
    binary=root/'WorkerPractice'
    subprocess.run(['/usr/bin/xcrun','swiftc',str(ROOT/'Desk.swift'),'-o',str(binary)], check=True)
    for name in ('desk.html','desk.en.json'):
        shutil.copyfile(ROOT/name,root/name)
    (root/'ui-language').write_text(lang)
    session=Session(root,lang)
    args=[str(binary)] + (['--smoke'] if smoke else [])
    passed=False
    with subprocess.Popen(args, cwd=root, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          text=True,encoding='utf-8') as proc:
        try:
            for line in proc.stdout:
                req=json.loads(line)
                if smoke and req.get('op')=='rendered':
                    passed=req.get('ok') is True
                    break
                packet=dict(id=req['id'])
                try:
                    packet['value']=session.handle(req)
                except Feedback as e:
                    packet['error']=str(e)
                proc.stdin.write(json.dumps(packet)+'\n')
                proc.stdin.flush()
        except BrokenPipeError:
            pass
        finally:
            try:
                proc.stdin.close()
            except BrokenPipeError:
                pass
            try:
                proc.wait(timeout=4)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
    if proc.returncode or (smoke and not passed):
        raise SystemExit('The trial window did not finish normally.')
    if smoke:
        print('PASS · WebKit rendered two rooms and two tasks')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--lang',choices=['en','zh'],default='en')
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true',help='Run a local simulation without a GUI')
    mode.add_argument('--smoke', action='store_true',help='Compile and test the native view without displaying a window')
    args=parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='worker-practice-') as folder:
        root=Path(folder)
        if args.check:
            from check import exercise
            exercise(Session(root,args.lang))
        elif sys.platform=='darwin':
            serve(root,args.lang,args.smoke)
        else:
            parser.error('The native desk requires macOS. Use --check for the command-line exercise.')


if __name__=='__main__':
    main()
