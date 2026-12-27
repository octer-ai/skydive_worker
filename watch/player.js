const v=document.querySelector('video'), steps=[...document.querySelectorAll('.chapters a')], cta=document.querySelector('.primary'), statusLine=document.getElementById('status')
const zh=document.documentElement.lang==='zh-CN'
function select(i){
 steps.forEach((s,n)=>n===i?s.setAttribute('aria-current','true'):s.removeAttribute('aria-current'))
 cta.href=steps[i].dataset.try
 cta.querySelector('span').textContent=steps[i].dataset.label
}
let selected=-1
function mark(){
 const i=v.currentTime>=19?2:v.currentTime>=9?1:0
 if(i!==selected){selected=i;select(i)}
}
const allowed=[0,9,19]
function cue(play){
 const n=Number(new URL(location.href).searchParams.get('t'))
 v.currentTime=allowed.includes(n)?n:0
 mark()
 if(play)v.play().catch(()=>{statusLine.textContent=zh?'按播放器中的播放键继续。':'Press play in the video to continue.'})
}
steps.forEach(s=>s.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault();history.replaceState(null,'',s.href);statusLine.textContent='';cue(true)
}))
v.addEventListener('timeupdate',mark)
v.addEventListener('error',()=>{statusLine.textContent=zh?'视频暂时无法播放，请打开下方的完整实录。':'Video unavailable. Use the full recording link below.'})
if(v.readyState>=1)cue(false)
else v.addEventListener('loadedmetadata',()=>cue(false),{once:true})
const share=document.querySelector('button')
share.hidden=false
share.onclick=async()=>{
 const link=steps[Math.max(0,selected)].href
 try{await navigator.clipboard.writeText(link);statusLine.textContent=(zh?'已复制片段链接 · ':'Chapter link copied · ')+steps[Math.max(0,selected)].querySelector('time').textContent}
 catch{statusLine.textContent=link}
}

// Freeze the selected chapter so the handoff code stays still while scanning.
const phone=document.querySelector('.phone')
if(phone){
 const transfer=document.getElementById('transfer')
 const lang=zh?'zh':'en'
 function freeze(){
   v.pause()
   mark()
   const state=['new.Mia','changed.Mia','both.Ben'][selected]
   transfer.href='https://octer-ai.github.io/skydive_worker/pocket/#'+state+'.'+lang
   transfer.querySelector('img').src=(zh?'../':'')+'shift-'+lang+'-'+selected+'.png'
   transfer.querySelector('span').textContent=steps[selected].querySelector('time').textContent+' · '+steps[selected].dataset.label
 }
 phone.addEventListener('toggle',()=>{if(phone.open)freeze()})
 v.addEventListener('play',()=>{phone.open=false})
 v.addEventListener('seeked',()=>{if(phone.open&&v.paused)freeze()})
}
