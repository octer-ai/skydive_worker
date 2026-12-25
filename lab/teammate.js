'use strict'
const $=id=>document.getElementById(id)
const zh=new URLSearchParams(location.search).get('lang')==='zh'
const tr=(en,cn)=>zh?cn:en
document.documentElement.lang=zh?'zh-CN':'en'
$('home').href='./?lang='+(zh?'zh':'en')+'#pair'
$('home').textContent=tr('New desk','新工作台')
document.title=$('title').textContent=tr('You called off the shoot.','拍摄取消了。')
$('prompt').textContent=tr('Recall the call sheet request. Someone else still needs a venue map. Does their request survive?','在制作群撤回通告单请求。另一位同事还在等场地图，那条请求会不会也消失？')
$('one').textContent=tr('A · Group · Call sheet','A · 制作群 · 通告单')
$('two').textContent=tr('B · DM · Venue map','B · 私聊 · 场地图')
$('note').textContent=tr('Local exercise only. The last two buttons simulate duplicate delivery and a reply attempt on an untagged note. No real chats.','仅限本地演练。后两项模拟重复投递和尝试回复未 @ 的消息，不连接真实聊天。')
const words={r:tr('Recall A','撤回 A'),d:tr('Replay A’s incoming event','重复推送 A 的收件事件'),t:tr('Try replying to an untagged note','尝试回复未 @ 的群消息')}
const names={pending:tr('Pending','待回复'),recalled:tr('Recalled','已撤回'),answered:tr('Replied','已回复')}
const buttons=[...document.querySelectorAll('button')]
const disconnect=tr('Open this page from the desk on the same browser profile. Keep that tab open.','请从同一浏览器用户下的工作台打开同事页，并保持工作台打开。')
const show=s=>$('status').textContent=s
let channel,revision
function disable(){for(const b of buttons)b.disabled=true}
for(const btn of buttons){
  btn.textContent=words[btn.dataset.op]
  btn.onclick=()=>{
    disable()
    show(tr('Waiting for the desk…','等待工作台确认…'))
    channel.postMessage({type:'request',op:btn.dataset.op,revision})
  }
}
show(disconnect)
if (/^#[0-9a-f-]{36}$/.test(location.hash) && 'BroadcastChannel' in window) {
  channel=new BroadcastChannel('octer-lab-'+location.hash.slice(1))
  channel.onmessage=({data:v})=>{
    if(v?.type==='left'){disable();show(disconnect);return}
    if(v?.type!=='view')return
    revision=v.revision
    for(const btn of buttons)btn.disabled=!v.online||!v.allowed.includes(btn.dataset.op)
    for(const id of ['a','b'])$(id).textContent=names[v[id]]||'—'
    $('trace').textContent=v.seq?tr('Replay · ','复现码 · ')+v.seq:''
    if(!v.online)show(tr('Start the lab on the desk or wait for it to finish loading.','请回工作台开始实测，或等待加载完成。'))
    else if(v.seq.length===16)show(tr('Reset the desk to try again.','请回工作台重置。'))
    else if(v.a==='recalled'&&v.b==='answered')show(tr('A was recalled. Only B received a simulated reply.','A 已撤回，只有 B 收到模拟回复。'))
    else if(v.a==='recalled')show(tr('B is still waiting. Return to the desk and reply to B.','B 仍在等。请回工作台回复 B。'))
    else if(v.a==='answered')show(tr('A already got a reply. Reset the desk to try recalling first.','A 已收到回复。请回工作台重置，试试提前撤回。'))
    else show(tr('Connected. Try recalling A now.','已连接。试试现在撤回 A。'))
  }
  const join=()=>channel.postMessage({type:'join'})
  window.addEventListener('pageshow',join)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)join()})
}
