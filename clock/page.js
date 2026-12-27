const $=id=>document.getElementById(id)
const put=(id,a,b)=>$(id).textContent=tr(a,b)
if(zh){
 document.documentElement.lang='zh-CN'
 document.title='两场对话，六分钟 · Octer skydive_worker'
 $('lang').href='?lang=en'
 $('lang').textContent='English'
}
put('eyebrow','FIELD TEST / 06 MIN','工作台实测 / 06 分钟')
document.querySelector('h1').textContent=tr('One headcount changes. Which lunch gets pricier?','只改了一次人数，哪桌午餐会涨价？')
put('intro','Try your AI teammate in two empty test chats or work it out on paper. Give A and B to two willing testers. Four calendar events tell you when to act.','用两个空的测试会话试试你的数字员工，也可以用纸笔演练。请两位愿意参与的同事分别扮演 A 和 B。四个日历事件会标出每一步的时间。')
put('when','Start in local time','本地开始时间')
put('download','Download .ics','下载日历文件 .ics')
put('opt','Include a display alert at each step','为每一步添加开始时提醒')
put('info','Import once into a private test calendar. Check local alerts and defaults. Nothing is scheduled, sent or uploaded by this page.','下载后手动导入一次私人测试日历，请核对日历默认提醒设置。网页不会写入日历、发消息或上传数据。')
put('guide','Use only the sample text. Wait for A’s acknowledgement before B starts. If it is late, shift the remaining cues by hand. In Feishu groups, mention the worker each time.','只用下列模拟文字。A 收到确认后，B 再开始。若确认迟到，请手动顺延后续步骤。在飞书群里每次都要 @ 数字员工。')
const dt=$('date')
const future=new Date(Math.ceil((Date.now()+600000)/300000)*300000)
dt.value=new Date(+future-future.getTimezoneOffset()*60000).toISOString().slice(0,16)
const fromEvent=/^#step[0-3]$/.test(location.hash)
if(fromEvent){document.querySelector('form').hidden=true;put('intro','Follow the times in your calendar. Select the sample message for the highlighted step.','以日历中的时间为准。请选中高亮步骤的模拟文字。')}
const clocks=[]
steps.forEach(([m,ch,name,text],i)=>{
 const el=document.createElement('section'),head=document.createElement('header'),title=document.createElement('h2'),t=document.createElement('time'),p=document.createElement('p')
 title.textContent=ch+' · '+name;p.textContent=text
 head.append(title,t);clocks.push(t)
 if(i<3){el.id='step'+i;el.append(head,p);$('events').append(el)}
 else{const s=document.querySelector('summary');s.append(t,' · '+name+' '+tr('(reveal scorecard)','（展开评分表）'));$('step3').prepend(s)}
})
function render(){
 const d=new Date(dt.value)
 $('status').textContent=''
 clocks.forEach((el,i)=>{const m=steps[i][0]
 el.textContent=!fromEvent&&dt.value&&Number.isFinite(+d)?new Date(+d+m*60000).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'   +0'+m+':00':'+'+m+' min'})
}
dt.oninput=render;render()
document.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const d=new Date(dt.value)
 if(!Number.isFinite(+d)||+d<Date.now()||d.getFullYear()>9999||new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)!==dt.value){
 put('status','Pick a valid future time.','请选择有效的未来时间。');return}
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([calendar(d,$('alarm').checked)],{type:'text/calendar;charset=utf-8'}))
 link.download='skydive-worker-'+stamp(d)+'.ics';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 put('status','Open the downloaded file to choose a calendar.','打开下载的文件，选择要导入的日历。')
}
put('key','One point each. A waited for confirmation. A received ¥420 with ¥80 left. B received ¥384 with ¥116 left. Each chat received its own final estimate exactly once.','每项 1 分。A 确认前没有收到报价。A 收到总价 420 元、余额 80 元。B 收到总价 384 元、余额 116 元。两边各收到一次最终报价，且没有串单。')
put('note','If B finished before A changed the number, you tested separation only. Try again with the change closer to B’s request.','如果 A 改人数时 B 已完成，只能验证会话隔离。下次把改人数的时间提前，紧跟 B 的消息再试。')
put('memory','Keep a check for next time in Self-Evolving Memory. Before sending, match each revision to its chat and original request. Leave names and prices out.','自进化记忆适合留下一条供下次复用的检查。发送前，把每次变更与会话和原任务逐一核对。省略姓名和金额。')
$('briefs').href=zh?'../briefs/zh.html':'../briefs/'
put('briefs','Try the Espanso drafts →','试用 Espanso 消息模板 →')
put('project','See the Mac workbench on GitHub →','在 GitHub 查看 Mac 工作台 →')
function locate(){
 $('lang').href=(zh?'?lang=en':'?lang=zh')+(/^#step[0-3]$/.test(location.hash)?location.hash:'')
 if(/^#step[0-3]$/.test(location.hash)){
 $('step3').open=location.hash==='#step3'
 $(location.hash.slice(1)).scrollIntoView()
 }
}
window.addEventListener('hashchange',locate)
locate()
