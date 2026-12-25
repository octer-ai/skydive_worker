"""Run with a local main checkout path as argv[1] to refresh files derived from main."""
from pathlib import Path
import json,subprocess
base='37df8d0cce69bcd38a9a683de369fd7700e660eb'
import sys
kit=Path(__file__).resolve().parent/'kit'
def read(name):
 return subprocess.check_output(['git','-C',sys.argv[1],'show',base+':'+name]).decode()
def splice(s,begin,end,repl):
 i=s.index(begin);j=s.index(end,i+len(begin))
 return s[:i]+repl+s[j:]
for n in ['LICENSE','workbench.py','schedules.py']:
 (kit/n).write_text(read(n))
t=read('transport.py')
(kit/'transport.py').write_text('''"""Fictional messages only. There is no CLI adapter in this kit."""
import re
import secrets
import time

status = {}
'''+t[t.index('MID ='):t.index('# lark-cli')]+'''
class UploadFailed(RuntimeError):
    pass


def log(*args):
    pass


def verify(cfg):
    if cfg.get('bot') != 'ou_demo':
        raise ValueError('Unexpected account')


def reply(mid, key, text, *, chat=None):
    return 'om_practice_'+secrets.token_hex(12)


'''+t[t.index('def is_request'):t.index('def watch')].rstrip()+'\n')
s=read('Desk.swift')
s=splice(s,'    func windowShouldClose','    func webView(_ webView: WKWebView, decidePolicy','''    func windowShouldClose(_ sender: NSWindow) -> Bool { exit(0) }
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        .terminateNow
    }
''')
s=splice(s,'        let panel = NSOpenPanel()', '    func webViewWebContentProcessDidTerminate','''        completionHandler(nil)
    }
''')
s=splice(s,'    private var lastCode:', '        web.callAsyncJavaScript', '''    func deliver(_ packet: [String:Any]) {
        let object = packet
''')
s=splice(s,'        if op == "passwords"', '        guard var data = try?', '')
s=splice(s,'        window.title =','        let bar = NSMenu()', '''        window.title = "SkydiveWorker · Offline trial / 离线试用"
''')
s=splice(s,'        appMenu.addItem(withTitle:','        bar.addItem', '''        appMenu.addItem(withTitle:"Quit / 退出", action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
''')
s=splice(s,'        if CommandLine.arguments.contains("--setup")', '        let html =', '''        updateMenu()
        let page = "desk.html"
''')
s=splice(s,'// Spotlight launches','let app = NSApplication.shared','')
s=s.replace('    // Let WebKit keep File objects until send time. Never base64-encode a\n    // whole selection at once or grant the page access to arbitrary paths.', '    // No attachments in the offline window.')
s=s.replace('app.setActivationPolicy(.regular)','let smoke = CommandLine.arguments.contains("--smoke")\napp.setActivationPolicy(smoke ? .prohibited : .regular)').replace('        show()\n','''        if smoke {
            DispatchQueue.main.asyncAfter(deadline:.now()+30) { exit(2) }
        } else { show() }
''')
s=s.replace('        config.userContentController.addUserScript','''        let instrumented = source + (smoke ? "; window.practiceSmoke = true" : "")
        config.userContentController.addUserScript''').replace('source: source, injectionTime','source: instrumented, injectionTime')
(kit/'Desk.swift').write_text(s)
h=read('desk.html')
h=h.replace('</style>', '''#feishu,#sky,#ruleTab,#memoryTab,#accounts,#clearHistory,#file,#image,#viewDefaults,#history,#language{display:none!important}
#revise{background:#fff1c9;color:#704200;font-weight:600}
#practice{color:#006d65;font-weight:650}
</style>''').replace('<button id="schedule"', '''<span id="practice">仅限模拟 · 关闭即重置</span>
<button id="revise">让 Mia 改期</button>
<button id="schedule"''')
h=h.replace("function attach(d,files,requested){","function attach(d,files,requested){\n if(files.length)return toast(uiText('试用仅支持文字'))")
h=h.replace(" editSection('rules')\n if(preferences.draft)"," editSection('evolution')\n if(preferences.draft)")
h=h.replace('保存后与工作指令、知识库一起同步到 Skydive。精简后仍放不下的经验，可注明适用场景并引用本机 Markdown 文件。','仅在本次试用保留，不同步至 Skydive。').replace('正在同步到 Skydive 并核对…','仅保存到临时工作台…').replace('自进化记忆已同步并核对','已存入试用记忆，退出即重置').replace('指令与记忆','试用记忆').replace('到点后发给 Skydive 的任务','仅预览，不会执行或发送').replace('>日程</button>','>日程预览</button>')
h=h.replace("refresh();setInterval(refresh,850)",'''$('revise').onclick=async()=>{
 $('revise').disabled=true
 try{
  await rpc('revise')
  $('revise').textContent=uiText('Mia 已改期')
  change('oc_Mia')
  await refresh()
 }catch(e){toast(e.message)}
}
if(window.practiceSmoke){
 const probe=setInterval(()=>{
  if(document.querySelectorAll('#rooms .room').length!==2||
     document.querySelectorAll('#entries .task').length!==2||!state?.messages?.length)return
  clearInterval(probe)
  window.webkit.messageHandlers.desk.postMessage({op:'rendered',id:-1,ok:true})
 },150)
}
refresh();setInterval(refresh,850)''')
(kit/'desk.html').write_text(h)
d=json.loads(read('desk.en.json'))
d.update({'仅限模拟 · 关闭即重置':'Simulated · resets on exit','让 Mia 改期':'Move Mia’s deadline','Mia 已改期':'Mia changed her date','试用记忆':'Trial memory','日程预览':'Schedule preview','试用仅支持文字':'Text only in this trial','仅在本次试用保留，不同步至 Skydive。':'For this session only. No Skydive sync.','仅保存到临时工作台…':'Saving locally…','已存入试用记忆，退出即重置':'Trial memory saved until exit','仅预览，不会执行或发送':'Preview only. No tasks will run or send.'})
(kit/'desk.en.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
