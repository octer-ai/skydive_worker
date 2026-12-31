const $=id=>document.getElementById(id)
const zh=(new URLSearchParams(location.search).get('lang')||navigator.language).startsWith('zh')
const tr=(en,cn)=>zh?cn:en
const text=(id,en,cn)=>$(id).textContent=tr(en,cn)
let seq=/^#[abxdfrt]{1,16}$/.test(location.hash)?location.hash.slice(1):''
let worker, timer, ready=false, busy=false
document.documentElement.lang=tr('en','zh-CN')
text('lang','中文','English')
text('demo','Desk tour','工作台演示')
text('deadlines','Zero pending. Both dates right? Try five checks →','未读清零了，日期都回对了吗？挑战五项检查 →')
$('deadlines').href='../desk/?check=1'+tr('','&lang=zh')
$('demo').href='../?lang='+tr('en','zh')
text('title','What if a reply goes to the wrong chat?','回错群了，工作台会拦住吗？')
text('intro','Two teammates are waiting. Try sending the group’s reply to a private chat, then drop a delivery or recall a request. See which messages still need an answer.','两位同事在等回复。先试着把群里的回复发到私聊，再模拟一次发送超时或消息撤回。看哪几条还需要回复。')
text('labelA','A · Production group','A · 制作群')
text('labelB','B · Private chat','B · 私聊')
text('briefA','“@Worker Send the call sheet.”','“@数字员工 发一下通告单。”')
text('briefB','“Can I get the venue map?”','“能发我一份场地图吗？”')
text('share','Copy replay link','复制复现链接')
text('undo','Undo','撤销')
text('reset','Reset','重置')
text('how','Run the same sequence offline with Python','用本机 Python 离线复现')
text('explain','The browser and Terminal use the same Python archive. It bundles four unmodified Worker modules and a small test adapter. Open it as a ZIP to inspect the source.','浏览器和终端使用同一个 Python 包，包含四个未经改动的 Worker 模块和一个测试适配器。可以按 ZIP 解压查看源码。')
text('download','Download worker.pyz ↓','下载 worker.pyz ↓')
text('local','From the download folder, run with Python 3.9+ and SQLite. Each line reports the two pending counts after one event.','在下载目录中用带 SQLite 的 Python 3.9 或更新版运行。每行展示一次操作后两个会话各有几条待回复。')
text('note','This runs Worker’s local routing code. Messages, identity checks and delivery are simulated. No live Feishu or Skydive session.','实际运行 Worker 本地消息处理代码。模拟消息、身份核对和投递，不连接飞书或 Skydive。')
const labels={
 a:tr('Reply to A','回复 A'),b:tr('Reply to B','回复 B'),x:tr('Send A’s reply to B','把 A 的回复发给 B'),
 d:tr('Repeat A’s event','重复推送 A'),f:tr('Time out A’s reply','A 发送超时'),r:tr('Recall A','撤回 A'),t:tr('Reply to untagged chat','回复未 @ 的群消息')}
const states={pending:tr('Pending','待回复'),answered:tr('Replied','已回复'),recalled:tr('Recalled','已撤回')}
const outcomes={start:tr('Try sending A’s reply to B.','先试试把 A 的回复发给 B。'),blocked:tr('Blocked','已拦截'),duplicate:tr('Duplicate ignored','已忽略重复消息'),inserted:tr('Added','已加入'),timeout:tr('Timeout · still pending','超时，仍待回复'),sent:tr('Mock delivery confirmed','模拟投递成功'),removed:tr('Recall recorded','撤回已生效'),unchanged:tr('Already recalled','已撤回过'),skip:tr('Skipped by the lab','演练已跳过')}
const buttons=[...document.querySelectorAll('[data-op]')]
buttons.forEach(b=>{b.textContent=labels[b.dataset.op];b.onclick=()=>run(seq+b.dataset.op)})
$('keys').textContent=Object.entries(labels).map(([k,v])=>k+' = '+v).join(' · ')
function controls(last){
 $('lang').href='?lang='+tr('zh','en')+(seq?'#'+seq:location.hash==='#pair'?'#pair':'')
 $('cmd').textContent='python3 -I worker.pyz '+(seq||'xdfrb')
 $('reset').disabled=$('undo').disabled=$('share').disabled=!ready||busy||!seq
 $('start').disabled=busy
 $('start').hidden=ready
 for(const b of buttons){
  const op=b.dataset.op
  b.disabled=!ready||busy||seq.length>=16||(op==='b'&&last.b!=='pending')||('afr'.includes(op)&&last.a!=='pending')
 }
 window.dispatchEvent(new CustomEvent('worker-stage',{detail:ready&&!busy?'ready':'waiting'}))
}
function failed(){
 clearTimeout(timer)
 if(worker)worker.terminate()
 worker=null;ready=busy=false
 controls()
 text('start','Retry','重试')
 text('counter','Engine unavailable','加载失败')
 text('result','Could not run Python. Retry or use the offline download below.','未能运行 Python。请重试，或在下方下载离线包。')
}
function render(rows){
 clearTimeout(timer)
 if(!rows)return failed()
 ready=true;busy=false
 const last=rows[rows.length-1]
 const pending=last.queue[0]+last.queue[1]
 $('counter').textContent=tr(pending+' pending · SQLite',pending+' 条待回复 · SQLite')
 for(const k of ['a','b']){$(k).textContent=states[last[k]];$(k).dataset.state=last[k]}
 controls(last)
 const detail={x:tr('The source message belongs to a different chat.','原消息属于另一个会话。'),t:tr('The group note “Doors open at 9” has no mention. It stays visible as context.','群里的“9 点开门”没有 @ 数字员工，只作上下文。'),d:tr('The same ID was already recorded.','相同消息 ID 已经入库。')}
 $('result').textContent=outcomes[last.outcome]+(detail[last.action]?' · '+detail[last.action]:'')
 $('log').replaceChildren(...rows.slice(1).map((item,i)=>{
  const li=document.createElement('li'),v=document.createElement('b')
  li.append((i+1)+'. '+labels[item.action])
  v.textContent=outcomes[item.outcome]+' · A '+item.queue[0]+' / B '+item.queue[1]
  li.append(v);return li
 }).reverse())
 $('log').scrollTop=0
 $('info').textContent=seq.length===16?tr('16 steps. Undo or reset.','已满 16 步，请撤销或重置。'):seq.length+' / 16'
}
function run(next){
 if(busy||next.length>16)return
 busy=true;seq=next
 history.replaceState(null,'',location.pathname+location.search+(seq?'#'+seq:''))
 $('url').hidden=true
 controls()
 if(!worker){
  text('start','Loading…','加载中…')
  text('result','Loading Python and SQLite from jsDelivr. The first run can take a moment.','正在从 jsDelivr 加载 Python 和 SQLite。首次加载需要一些时间。')
  try{worker=new Worker('engine.js')}catch(e){failed();return}
  worker.onmessage=e=>render(e.data)
  worker.onerror=failed
 }
 timer=setTimeout(failed,60000)
 worker.postMessage(seq)
}
$('start').onclick=()=>run(seq)
$('undo').onclick=()=>run(seq.slice(0,-1))
$('reset').onclick=()=>run('')
$('share').onclick=async()=>{
 const url=location.href
 try{await navigator.clipboard.writeText(url);text('info','Link copied','已复制链接')}
 catch(e){$('url').value=url;$('url').hidden=false;$('url').select()}
}
text('counter','Python + SQLite','Python + SQLite')
$('start').textContent=seq?tr('Replay '+seq.length+' steps →','复现 '+seq.length+' 步 →'):tr('Start the lab →','开始实测 →')
text('result','Loads Python from jsDelivr on start. No account required. Only event codes go into the replay link.','点击开始后从 jsDelivr 加载 Python。无需登录，复现链接只记录操作代号。')
controls()
text('ask','Try this with a WebMCP browser assistant','让支持 WebMCP 的浏览器助手实测')
text('askinfo','Open this page in a compatible browser and ask its assistant:','用支持 WebMCP 的浏览器打开本页，把这句话发给浏览器助手。')
text('prompt','Run replay_worker_queue with events xdfrb. When does each request leave the queue? Show the pending counts after every step and give me the replay link.','用 replay_worker_queue 运行 xdfrb。两条请求分别在什么时候不再待回复？列出每一步的待回复数量，并给我复现链接。')
text('fallback','Uses a separate temporary database without changing your run. If the tool is unavailable, use the buttons above in the order x, d, f, r, b. The key is below.','工具使用单独的临时数据库，不影响当前演练。若助手找不到工具，可按下方说明依次操作 x、d、f、r、b。')
if(location.hash==='#agent') $('agent').open=true

text('cardQuiz','Zero pending after a timeout. Was it delivered? Try the Feishu card →','超时后待回复清零，算送达吗？试试飞书卡片 →')
$('cardQuiz').href='../card/'+tr('','zh.html')
