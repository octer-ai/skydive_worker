// No names, message content or arbitrary URL text are imported into the page.
const stages=['new','edit','changed','quote','sent','both','reverse','done','reverse-done']
function stageName(){
 if(!started)return 'new'
 if(!logged)return 'edit'
 if(!sent&&!quoted)return 'changed'
 if(!sent)return 'quote'
 if(!quoted)return 'sent'
 if(quoteTime==='09:04')return saved?'reverse-done':'reverse'
 return saved?'done':'both'
}
function resume(key){
 const [stage,who,lang]=key.split('.')
 if(!stages.includes(stage)||!['Mia','Ben'].includes(who)||!['en','zh'].includes(lang))return reset()
 started=stage!=='new'
 logged=changed=!['new','edit'].includes(stage)
 quoted=logged&&!['changed','sent'].includes(stage)
 sent=logged&&!['changed','quote'].includes(stage)
 saved=stage.endsWith('done')
 quoteTime=stage==='quote'||stage.startsWith('reverse')?'09:04':'09:06'
 chat=started?who:'Mia'
 en=language?language==='en':lang==='en'
 warning=null
 render()
}
const slot='octer.pocket.v1'
let shared=Boolean(location.hash), cached=false, local=true
const current=()=>[stageName(),chat,tr('en','zh')].join('.')
function updatePocket(){
 if(!shared)try{localStorage.setItem(slot,current())}catch{local=false}
 const url=new URL('./',location.href)
 url.hash=current()
 $('pass').value=url.href
 $('passButton').textContent=tr('Pass this shift','交给同事')
 $('shareHint').textContent=tr('Only the practice step, open chat and language travel in the link. A shared shift opens separately from your own.','链接只包含演练步骤、当前模拟会话和语言。接力题与个人进度分开。')
 $('shareLink').textContent=tr('Copy link','复制链接')
 $('sendLink').hidden=!navigator.share
 $('sendLink').textContent=tr('Share…','分享…')
 $('return').hidden=!shared
 $('return').textContent=tr('Return to my shift','回到自己的进度')
 $('return').href=new URL('./',location.href).href
 $('saveInfo').textContent=tr('Add to Home Screen or install from your browser. Check for “Offline ready” before disconnecting. App links and video require internet.','从浏览器添加到主屏幕或安装。看到「可离线演练」后可断网。项目链接和视频仍需联网。')
 $('pass').setAttribute('aria-label',tr('Shift link','接力链接'))
 $('close').textContent=tr('Close','关闭')
 $('copied').textContent=''
 const off=cached?tr('Offline ready','可离线演练'):tr('Online version','在线版')
 $('demo').textContent=tr('Practice · ','演练 · ')+off+(shared?tr(' · Shared',' · 接力'):local?tr(' · Auto-saved',' · 自动保存'):'')
}
$('passButton').onclick=()=>$('share').showModal()
$('close').onclick=()=>$('share').close()
$('shareLink').onclick=async()=>{
 try{await navigator.clipboard.writeText($('pass').value);$('copied').textContent=tr('Link copied','已复制链接')}
 catch{$('pass').select();$('copied').textContent=tr('Copy the selected link','请手动复制选中的链接')}
}
$('sendLink').onclick=async()=>{
 try{await navigator.share({title:'skydive_worker · Pocket Shift',url:$('pass').value})}
 catch(error){if(error.name!=='AbortError')$('copied').textContent=tr('Use Copy link','请使用复制链接')}
}
function restore(){
 shared=Boolean(location.hash)
 let progress=location.hash.slice(1)
 if(!shared)try{progress=localStorage.getItem(slot)}catch{local=false}
 if(progress)resume(progress)
 else reset()
}
window.addEventListener('hashchange',restore)
restore()
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(async reg=>{
   if(reg.scope===new URL('./',location.href).href){
     cached=true
     updatePocket()
   }
 }).catch(()=>{})
}
