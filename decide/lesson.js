'use strict'
const zh=document.documentElement.lang==='zh-CN'
const tr=(en,cn)=>zh?cn:en
const cards=zh?[
 ['同事临时换了片尾。另一位同事还在等比价，先怎么安排？',
  ['用新要求覆盖整份待办','只更新剪辑任务，保留比价待办','先交旧版，再问要不要重做'],1,
  '变更只影响剪辑。保留另一项工作的发起人和进度，交片后还能接着做。'],
 ['新版已经交付，比价也算完了。把结果发给谁？',
  ['回到提出比价的原会话','和视频放在同一条消息里','发给最后一个改需求的人'],0,
  '每份结果都跟着自己的任务走。先核对发起人和原会话，再回复并确认送达。'],
 ['下一次剪片还能复用什么？',
  ['记下本次项目的全部聊天','以后所有视频都换成今天的片尾','交付前按最新要求核对导出文件的最后一帧'],2,
  '把适用场景和验证方法写进自进化记忆。客户信息、凭据和临时要求留在记忆之外。']
]:[
 ['The end card changes mid-edit. A second teammate still needs a price comparison. What changes in the queue?',
  ['Replace the queue with the new brief','Update the edit and keep the comparison open','Deliver the old cut before asking again'],1,
  'Only the edit changed. Keeping the second request and its owner lets Worker resume it after delivery.'],
 ['The revised cut is delivered. The price comparison is ready. Where does it go?',
  ['Back to the chat that requested the comparison','Alongside the video in the same message','To whoever last changed the brief'],0,
  'Follow each task back to its requester. Check the destination and confirm delivery before closing the task.'],
 ['What belongs in Self-Evolving Memory for the next video?',
  ['The full client conversation','Always use today’s end card','Before delivery, check the exported last frame against the latest brief'],2,
  'Keep the situation and the reusable check. Leave out customer details, credentials and one-off instructions.']
]
const byId=id=>document.getElementById(id)
const v=byId('movie'), panel=byId('panel'), title=byId('question'), tip=byId('tip'), actions=byId('actions')
const marks=[8.7,15.1,21.6]
let step=0,points=0,phase='intro',textOnly=false
function show(label,heading,note,focus=true){
  byId('label').textContent=label
  title.textContent=heading
  tip.textContent=note
  actions.replaceChildren()
  if(focus)title.focus({preventScroll:true})
}
function action(label,fn,primary=false){
  const button=document.createElement('button')
  button.textContent=label
  if(primary)button.classList.add('primary')
  button.addEventListener('click',fn)
  actions.append(button)
}
function intro(){
  phase='intro'
  show(tr('INTERACTIVE VIDEO · 30 SEC','互动视频 · 30 秒'),tr('Two teammates. Three decisions.','两位同事，三次决定。'),tr('Watch the Mac desktop. Playback pauses three times for you to choose the next move.','看 Mac 桌面上的工作过程。短片会暂停三次，由你决定下一步。'),false)
  action(tr('Play and decide','播放并开始'),play,true)
  action(tr('Use text only','纯文字体验'),read)
}
function read(){
  v.pause()
  textOnly=true
  if(step<cards.length)ask()
  else finish()
}
function play(){
  if(textOnly)return step<cards.length?ask():finish()
  phase='playing'
  show(tr('IN PROGRESS','正在播放'),tr('Watch the task list','留意右侧待办'),step<3?tr('Next decision','下次选择')+' · 00:'+String(Math.floor(marks[step])).padStart(2,'0'):tr('See how the lesson carries forward.','看看这条经验下次如何使用。'),false)
  action(tr('Skip to decision','跳到选择'),()=>{
    if(step===3)return read()
    if(v.readyState>0)v.currentTime=marks[step]
    else textOnly=true
    ask()
  })
  if(step===3)actions.firstChild.textContent=tr('Show results','查看结果')
  v.play().catch(()=>{if(phase==='playing')read()})
}
function ask(){
  if(step>=cards.length)return
  phase='decision'
  v.pause()
  const [q,choices,correct,explanation]=cards[step]
  show(tr('DECISION ','选择 ')+(step+1)+' / 3',q,'')
  choices.forEach((choice,i)=>action(choice,()=>{
    if(phase!=='decision')return
    phase='feedback'
    const right=i===correct
    if(right)points++
    step++
    show(right?tr('CORRECT','答对了'):tr('REVIEW','核对一下'),choices[correct],explanation)
    action(step===3&&textOnly?tr('See results','查看结果'):tr('Continue','继续'),play,true)
  }))
}
function finish(){
  if(phase==='done')return
  if(step!==3)return ask()
  phase='done'
  v.pause()
  show(tr('YOUR RESULT','本次得分'),points+' / 3',tr('Update only the affected task. Reply to its requester. Keep a reusable check.','只改受影响的任务，分别回到原会话交付，记住可复用的核对方法。'))
  if(window.recordLesson)byId('record').textContent=window.recordLesson(points)
  action(tr('Try again','再试一次'),()=>{
    step=points=0
    textOnly=false
    if(v.readyState>0)v.currentTime=0
    intro()
  })
  if(!window.recordLesson){
    const practice=document.createElement('a')
    practice.href=tr('../desk/','../desk/?lang=zh')
    practice.textContent=tr('Now handle two chats in the practice desk →','现在进入试用工作台，亲手处理两段对话 →')
    actions.append(practice)
  }
  const link=document.createElement('a')
  link.textContent=tr('Open the project ↗','查看项目 ↗')
  link.href='https://github.com/octer-ai/skydive_worker'
  link.target='_blank'
  link.rel='noopener noreferrer'
  actions.append(link)
}
function tick(){
  if(phase==='playing'&&step<3&&v.currentTime>=marks[step])ask()
}
v.ontimeupdate=tick
v.onseeked=tick
v.onplay=()=>{
  if(phase==='intro')play()
  else if(phase!=='playing')v.pause()
}
v.onended=()=>{if(phase==='playing')finish()}
v.onerror=()=>{if(phase==='playing')read()}
intro()
