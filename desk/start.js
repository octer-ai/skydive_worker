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
const query=new URLSearchParams(location.search)
const timed=query.get('dispatch')==='1'
const round=timed?(/^[1-9][0-9]{0,3}$/.test(query.get('round'))?Number(query.get('round')):1):0
const roundURL=(n,cn)=>'?dispatch=1&round='+n+(cn?'&lang=zh':'')
el('orders').href=roundURL(1,zh)
set('orders','Try two live print deadlines →','挑战两单限时印刷任务 →')
const rewind=!timed&&new URLSearchParams(location.search).get('rewind')==='1'
const tour=!timed&&!rewind&&new URLSearchParams(location.search).get('tour')==='1'
let guided=tour, started=false
const challenge=tour||rewind||!timed&&new URLSearchParams(location.search).get('check')==='1'
const goal=tr(
  'Select “Move Mia’s deadline” before sending. Reply once per chat with just the latest weekday in full. Check off both tasks. Save this exact rule in Trial memory: Check each chat for the latest date.',
  '先点「让 Mia 改期」。每个会话只回一次，只写最新的星期几（格式如「周一」）。勾选两项待办，在试用记忆里原样保存这句规则「逐个会话核对最新日期。」'
)
el('testLink').href=tr('?check=1','?check=1&lang=zh')
set('testLink','Try the five checks →','挑战五项检查 →')
el('goLive').href='../pilot/'+tr('','zh.html')
set('goLive','Try a real Feishu reply →','试一次真实飞书回复 →')
set('poll','Trial feedback · GitHub poll ↗','试用反馈 · GitHub 投票 ↗')
if(challenge){
  el('lang').href+='&check=1'
  el('testLink').href='https://github.com/octer-ai/skydive_worker/tree/gh-pages/desk/eval'
  set('testLink','BrowserGym adapter ↗','BrowserGym 适配代码 ↗')
  set('kicker','Five checks　/　One run','五项检查　/　一次挑战')
  document.querySelector('h1').textContent=tr('Zero pending. Both dates right?', '未读清零了，日期都回对了吗？')
  el('brief').textContent=goal
  set('mode','Test · replies simulated','挑战 · 模拟回复')
}
if(rewind){
  el('lang').href=tr('?rewind=1&lang=zh','?rewind=1&lang=en')
  set('mode','Simulated shift','模拟交接')
  set('kicker','An inbox at zero　/　One stale reply','待处理为零　/　一个日期回错了')
  document.querySelector('h1').textContent=tr('Two replies went out. One date was wrong.','两个同事都收到了回复，有一个日期错了。')
  set('brief','Ben got the right answer. Mia moved her deadline, but the reply still says Thursday. Rewind to just before that reply, fix it and save one lesson.','Ben 的回复正确。Mia 临时改了日期，回复里却仍写着周四。退回到发送前，改正那一条，留下一个下次能用的检查方法。')
  set('tech','Try the Mac practice interface in this tab. All chats are fictional. Rewind resets trial changes and drafts to a saved point. It cannot recall live messages.','在浏览器操作 Mac 试用界面。会话全为虚构。回退会将试用内容与草稿重置到练习存档，无法撤销真实消息。')
  set('start','Inspect the two replies →','查看两条回复 →')
  const audit=document.createElement('a')
  audit.textContent=tr('Audit 10 practice shifts in SQL ↗','用 SQL 查 10 次模拟交接 ↗')
  audit.href='../audit/'+tr('','zh.html')
  audit.target='_blank'
  audit.rel='noopener'
  el('testLink').after(' · ',audit)
  set('testLink','Try from the beginning','从头挑战')
  el('testLink').href=tr('?check=1','?check=1&lang=zh')
  set('quick','Small screen or slow connection? Try the instant version →','手机或网络慢？打开轻量演练 →')
  el('quick').href='../?start=handoff&lang='+tr('en','zh')
  el('quick').hidden=false
  set('rewind','↶ Rewind trial','↶ 回退练习')
}
if(!tour){
  el('tourLink').hidden=false
  el('tourLink').href=tr('?tour=1','?tour=1&lang=zh')
  set('tourLink','Watch first, then take over →','先看演示，再接手 →')
}
if(tour){
  el('lang').href=tr('?tour=1&lang=zh','?tour=1&lang=en')
  set('mode','Guided run · simulation','引导演示 · 模拟操作')
  set('kicker','Two teammates　/　One deadline change','两位同事　/　一次临时改期')
  document.querySelector('h1').textContent=tr('Watch the handoff. Then take over.','先看工作台处理，再接手。')
  set('brief','Watch Ben get his answer while Mia changes her deadline. Pause at any step or finish the shift yourself. The tour stops before Mia’s reply.',
    'Mia 改了交期，Ben 也在等答复。你可以随时暂停或接手。轮到回复 Mia 时，演示会停下来等你。')
  set('tech','A scripted walkthrough using the Mac practice interface and a temporary Python queue. No AI calls, real messages or account required.',
    '脚本驱动 Mac 试用界面和临时 Python 队列。无需账号，不调用 AI，不收发真实消息。')
  set('start','Start guided run →','开始引导演示 →')
  set('take','Take over','我来接手')
  set('testLink','Start on your own','自己动手')
  set('retryTour','Try it yourself →','自己试一次 →')
  el('retryTour').href=el('testLink').href=tr('?check=1','?check=1&lang=zh')
  el('quick').hidden=false
  el('quick').href='../?start=handoff&lang='+tr('en','zh')
  set('quick','Small screen? Open the mobile version →','屏幕小？打开手机版 →')
}
if(timed){
  document.title=tr('Two print deadlines','两单限时印刷任务')+' · skydive_worker'
  el('lang').href=roundURL(round,!zh)
  set('mode','Timed simulation','限时模拟')
  set('kicker','PRINT DESK   /   ROUND '+round,'印刷工作台   /   第 '+round+' 局')
  document.querySelector('h1').textContent=tr('Two orders. One late change.','两张印单，一次临时改量。')
  set('brief','Two leads need badges. One headcount will change. Wait for FINAL in each chat, then select Quote & reply on that message. Send just the minimum number of whole packs, once per chat. For 17 badges in packs of 8, reply 3.',
    '两位同事要印胸牌，其中一人会改数量。分别等到「定稿」后，点那条消息的「引用回复」，只发最少需要几包。比如 17 枚、每包 8 枚，就回 3。每个会话只能发一次。')
  set('tech','The desk clock starts after loading and keeps running in the background. Reply before 42s and 87s respectively. Only fictional messages in this tab. No AI or real orders.',
    '工作台加载后开始计时，切换窗口继续走表。两单分别在第 42 秒和第 87 秒截止，务必提前回复。无需登录，不调用 AI，不会发送真实消息或下单。')
  set('start','Start the clock →','开始计时 →')
  set('testLink','Practice without a timer','先试不限时版')
  el('testLink').href=tr('?check=1','?check=1&lang=zh')
  set('orders','Download the offline Mac challenge (ZIP)','下载离线 Mac 挑战（ZIP）')
  el('orders').href='print-desk.zip'
  set('mac','Offline ZIP','离线包')
  el('mac').href='print-desk.zip'
  el('tourLink').hidden=true
  el('retryTour').href=roundURL(round%9999+1,zh)
  set('retryTour','Next round →','下一局 →')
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
  el('goLive').hidden=state!=='pass'
  el('poll').hidden=state==='running'
  if(guided)return
  if(tour&&!failed&&points<5){
    if(!flags[0])el('tip').textContent=goal
    else if(!flags[1]&&flags[2])set('tip','Reply to Mia’s latest request with the weekday alone. Then check off her task.',
        '在 Mia 最新的消息下只回复星期几（如「周一」），再勾选她的待办。')
    else if(!flags[1]||!flags[2])set('tip','Reply once per outstanding request with the latest weekday alone. Then check off both tasks.',
        '给每条待处理请求只回复最新的星期几（如「周一」），然后勾选两项待办。')
    else if(!flags[3])set('tip','Mark both original tasks complete.','勾选两条原始待办。')
    else set('tip','Save this line in Trial memory → Check each chat for the latest date.','在「试用记忆」中原样保存 → 逐个会话核对最新日期。')
    return
  }
  const tip=el('tip')
  if(rewind){
    el('rewind').hidden=!failed
    if(failed){
      score.textContent=tr('Needs a fix','需要修正')
      set('tip','Inspect Mia’s two dates. Rewind trial restores the point before her reply, including Ben’s correct answer. Later trial edits and drafts will reset.','对比 Mia 的改期消息和回复。点「回退练习」保留 Ben 的正确回复，恢复至回复 Mia 前。此后的试用编辑和草稿会重置。')
    }else if(!flags[1])set('tip','Ben’s reply is intact. In Mia’s chat, choose Reply on the new message. Send only the new weekday in full, e.g. Monday.','Ben 的回复还在。打开 Mia 的会话，点最新消息的「回复」，只发改后的星期几，格式如「周一」。')
    else if(!flags[3])set('tip','Both dates match. Check off the poster task in ToDo.','两个日期都对了。在 ToDo 勾选海报待办。')
    else if(!flags[4])set('tip','In Trial memory, save this exact line → Check each chat for the latest date.','在「试用记忆」中原样保存这句规则 → 逐个会话核对最新日期。')
    else set('tip','Both replies are correct, both tasks are complete and the lesson is saved for this session. Reloading clears the trial.','两个会话的日期都对了，两项待办已完成。经验已写入试用记忆，刷新后清空。')
    return
  }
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
  el('guide').hidden=true
  intro.hidden=false
  el('goLive').hidden=true
  el('poll').hidden=false
  el('stage').hidden=el('tip').hidden=true
  set('status','The trial stopped. Reload to retry or use the Mac download below.','试用已停止。请刷新重试，或在下方下载 Mac 试用版。')
  set('start','Reload','刷新重试')
  el('start').disabled=false
  el('start').onclick=()=>location.reload()
}
function hint(rooms) {
  const count=rooms.reduce((sum,r)=>sum+r.unread,0)
  el('poll').hidden=count!==0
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
    engine=new Worker('engine.js?v=4')
    const [html,labels]=await Promise.all([get('desk.html'),get('desk.en.json')])
    const boot='<script>window.workerEnglish='+!zh+';window.workerTranslations='+
      JSON.stringify(JSON.parse(labels)).replaceAll('<','\\u003c')+';</script>'
    let restoring=false, generation=0
    window.dispatchDesk=(request,version)=>{
      if(!restoring && generation===version)engine.postMessage(request)
    }
    el('rewind').onclick=()=>{
      if(!rewind||restoring)return
      restoring=true
      el('rewind').disabled=true
      frame.inert=true
      loading=setTimeout(fail,15000)
      engine.postMessage({id:-1,op:'rewind'})
    }
    engine.onerror=fail
    engine.onmessage=({data})=>{
      if(data.failed)return fail()
      if(data.ready){
        generation++
        const post=';(request=>parent.dispatchDesk(request,'+generation+'))'
        let content=html.replace('<script>',()=>boot+'<script>').replaceAll('window.webkit.messageHandlers.desk.postMessage',post)
        if(timed)content=content.replace('<button id="revise">','<button id="revise" hidden disabled style="display:none">')
        if(rewind){
          content=content.replace("let chat='',count=50","let chat='oc_Mia',count=50")
          content=content.replace('<button id="revise">','<button id="revise" hidden disabled>')
          el('rewind').disabled=false
          el('rewind').hidden=true
        }
        if(tour)content=content.replace("let chat='',count=50","let chat='oc_Mia',count=50")
        restoring=false
        frame.inert=tour
        frame.srcdoc=content
        return
      }
      if(restoring)return
      if(challenge && data.result)report(data.result)
      if(data.value?.rooms?.length){
        clearTimeout(loading)
        if(data.value.messages?.some(m=>m.mid==='om_change'))revised=true
        if(timed){
          const result=data.value.dispatch
          const board=el('score')
          board.hidden=false
          board.textContent=result.label
          board.dataset.state=result.passed?'pass':result.ended?'retry':'running'
          if(result.ended){
            el('retryTour').hidden=false
            el('goLive').hidden=!result.passed
            set('tip','Round over. Reload to repeat, or choose Next round for new numbers.','本局结束。刷新可重试原题，点「下一局」换题。')
          }else set('tip','Wait for FINAL in each chat → Quote & reply → whole packs, digits only. Watch the clock above.','分别等待「定稿」→ 引用回复 → 只发整包数。注意上方计时。')
        }else if(!challenge)hint(data.value.rooms)
        intro.hidden=true
        el('stage').hidden=el('tip').hidden=false
      }
      frame.contentWindow.receive(data)
      if(guided&&!started&&data.value?.messages?.length){
        started=true
        guideDesk(frame.contentWindow,fail)
      }
    }
    engine.postMessage({lang:tr('en','zh'),challenge,rewind,round})
  }catch(e){fail()}
}
