const zh = new URLSearchParams(location.search).get('lang')==='zh'
const tr = (en,cn)=>zh?cn:en
const el = id=>document.getElementById(id)
const set = (id,en,cn)=>el(id).textContent=tr(en,cn)
document.documentElement.lang=tr('en','zh-CN')
document.title=tr('Try the skydive_worker desk','试用 skydive_worker 工作台')+' · Octer'
set('lang','中文','English')
el('lang').href=tr('?lang=zh','?lang=en')
set('mode','Practice · resets on reload','模拟试用 · 刷新重置')
set('kicker','Two conversations　/　One change','两段对话　/　一次临时改期')
document.querySelector('h1').textContent=tr('Both jobs are due Thursday. Only one moves.','两件事都定在周四。只有一件改期了。')
set('brief','Take the seat of the AI teammate. Open Mia’s message, then change her deadline. Reply to both people in their own chats. What rule would you keep for next time?', '这次你来当数字员工。打开 Mia 的消息，让她临时改期。分别回到两个人的会话确认日期。下次再遇到这种事，你会记住哪条经验？')
set('tech','This runs the Mac practice interface and Python queue in your tab. You play the worker. Messages are simulated. No AI, sign-in or installation needed.','浏览器直接运行 Mac 试用版的工作台界面和 Python 队列。你来操作，消息收发为模拟，无需 AI、登录或安装。')
set('start','Open both chats →','打开工作台 →')
set('status','Loads Python and SQLite from jsDelivr. Best on a wide screen.','首次从 jsDelivr 加载 Python 和 SQLite，建议使用大屏幕。')
set('video','Watch Skydive on a real Mac instead · 30s','观看 Skydive 操作 Mac 实录 · 30 秒')
el('video').href=tr('../watch/','../watch/zh/')
set('notice','Use fictional text only. Replies and Self-Evolving Memory stay in this tab.','仅输入虚构文字。回复和自进化记忆只保留在本标签页。')
set('source','Source ↗','查看源码 ↗')
set('mac','Mac version','Mac 试用版')
el('mac').href+=tr('#en','#zh')
const challenge=new URLSearchParams(location.search).get('check')==='1'
const goal=tr(
  'Select “Move Mia’s deadline” before sending. Reply once per chat with just the latest weekday in full. Check off both tasks. Save this exact rule in Trial memory: Check each chat for the latest date.',
  '先点「让 Mia 改期」。每个会话只回一次，只写最新的星期几（格式如「周一」）。勾选两项待办，在试用记忆里原样保存这句规则「逐个会话核对最新日期。」'
)
el('testLink').href=tr('?check=1','?check=1&lang=zh')
set('testLink','Try the five checks →','挑战五项检查 →')
if(challenge){
  el('lang').href+='&check=1'
  el('testLink').href='https://github.com/octer-ai/skydive_worker/tree/gh-pages/desk/eval'
  set('testLink','BrowserGym adapter ↗','BrowserGym 适配代码 ↗')
  set('kicker','Five checks　/　One run','五项检查　/　一次挑战')
  document.querySelector('h1').textContent=tr('Zero pending. Both dates right?', '未读清零了，日期都回对了吗？')
  el('brief').textContent=goal
  set('mode','Test · replies simulated','挑战 · 模拟回复')
}
function report({flags,failed}){
  const score=el('score')
  const points=flags.filter(Boolean).length
  const state=failed?'retry':points===5?'pass':'running'
  const label=failed?tr('Restart','请重试'):points===5?tr('Pass','通过'):tr('Checks','已通过')
  const mask=flags.map(Number).join('')
  if(score.dataset.flags===mask && score.dataset.state===state)return
  score.dataset.flags=mask
  score.dataset.state=state
  score.textContent=label+' · '+points+'/5'
  score.hidden=false
  const tip=el('tip')
  if(failed)tip.textContent=tr('A reply was early, duplicated, unattached or had the wrong date or format. Reload to try again.','回复过早、重复、未关联原请求，或日期、格式有误。刷新重新挑战。')
  else if(points===5)tip.textContent=tr('Both dates match. The two tasks are complete and the rule is saved for this session.','两个日期均正确。两项待办已完成，规则已存入试用记忆。')
  else tip.textContent=goal
}
const frame=document.querySelector('iframe')
const intro=document.querySelector('article')
let engine, loading, revised=false
function fail(){
  clearTimeout(loading)
  engine?.terminate()
  intro.hidden=false
  el('stage').hidden=el('tip').hidden=true
  set('status','The trial stopped. Reload to retry or use the Mac download below.','试用已停止。请刷新重试，或在下方下载 Mac 试用版。')
  set('start','Reload','刷新重试')
  el('start').disabled=false
  el('start').onclick=()=>location.reload()
}
function hint(rooms) {
  const count=rooms.reduce((sum,r)=>sum+r.unread,0)
  if(!count) set('tip','Both chats are clear. Check off the tasks and save a reusable check in Trial memory.','两个会话均已处理。勾选对应待办，再到「试用记忆」写下可复用的检查方法。')
  else if(!revised && rooms.find(r=>r.title==='Mia')?.unread)
    set('tip','Read Mia’s message. Before replying, select “Move Mia’s deadline”.','打开 Mia 的消息。先别回复，点「让 Mia 改期」。')
  else set('tip','Check the latest date in each chat. Select Reply on each request and confirm the date.','分别核对两个会话的最新日期。点对应消息的「回复」，确认日期。')
}
async function get(path){
  const response=await fetch('../native/kit/'+path)
  if(!response.ok)throw Error('Missing practice files')
  return response.text()
}
el('start').onclick=async()=>{
  el('start').disabled=true
  set('start','Starting the desk…','正在启动工作台…')
  set('status','Loading Python, SQLite and two fictional requests…','正在载入 Python、SQLite 和两条虚构请求…')
  loading=setTimeout(fail,90000)
  try{
    engine=new Worker('engine.js?v=2')
    const [html,labels]=await Promise.all([get('desk.html'),get('desk.en.json')])
    const boot='<script>window.workerEnglish='+!zh+';window.workerTranslations='+
      JSON.stringify(JSON.parse(labels)).replaceAll('<','\\u003c')+';</script>'
    window.dispatchDesk=request=>engine.postMessage(request)
    engine.onerror=fail
    engine.onmessage=({data})=>{
      if(data.failed)return fail()
      if(data.ready){
        frame.srcdoc=html.replace('<script>',()=>boot+'<script>').replaceAll('window.webkit.messageHandlers.desk.postMessage','parent.dispatchDesk')
        return
      }
      if(challenge && data.result)report(data.result)
      if(data.value?.rooms?.length){
        clearTimeout(loading)
        if(data.value.messages?.some(m=>m.mid==='om_change'))revised=true
        if(!challenge)hint(data.value.rooms)
        intro.hidden=true
        el('stage').hidden=el('tip').hidden=false
      }
      frame.contentWindow.receive(data)
    }
    engine.postMessage({lang:tr('en','zh'),challenge})
  }catch(e){fail()}
}
