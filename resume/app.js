'use strict'
const zh=document.documentElement.lang==='zh-CN'
const tr=(en,cn)=>zh?cn:en
const $=id=>document.getElementById(id)
const keys=['A','B','C','D','E','F']
const words={
  pending:tr('Not checked','未检查'),verified:tr('Exact match','逐字一致'),
  missing:tr('Missing','缺文件'),review:tr('Review','待核对'),
  done:tr('Done','已完成'),queued:tr('Queued','排队中'),inFlight:tr('Saving…','保存中…')
}
let trial,notes,writer,base,reviewed
function lock(value){
  for(const e of document.querySelectorAll('button,select'))e.disabled=value
}
function report(text,style=''){
  $('result').className=style
  $('result').textContent=text
}
function paint(status={},done=false){
  const cells=keys.map(key=>{
    const card=document.createElement('li')
    const mark=status[key]||'pending'
    card.className=mark
    const phase=done||key<'C'?'done':key==='C'?'inFlight':'queued'
    for(const [tag,label] of [['b',key],['span',words[phase]],['strong',words[mark]]]){
      const field=document.createElement(tag)
      field.textContent=label
      card.append(field)
    }
    return card
  })
  $('folders').replaceChildren(...cells)
}
async function discard(){
  writer?.terminate()
  writer=null
  if(trial){
    try{await base.removeEntry(trial,{recursive:true})}
    catch(e){if(e.name!=='NotFoundError')throw e}
    trial=null
  }
  reviewed=null
}
async function guarded(task){
  lock(true)
  try{await task()}catch{
    writer?.terminate()
    $('inspect').hidden=$('resume').hidden=true
    report(tr('Could not complete the check. Try a current browser with site storage enabled, or download the Python kit.','检查未完成。请使用允许网站存储的新版浏览器，或下载 Python 练习包。'),'alert')
  }finally{lock(false)}
}
async function start(){
  await discard()
  $('inspect').hidden=$('resume').hidden=true
  $('board').hidden=true
  report(tr('Creating six private test folders…','正在创建六个隔离的测试目录…'))
  base=await navigator.storage.getDirectory()
  notes=await (await fetch('notes.json')).json()
  trial='worker-six-'+crypto.randomUUID()
  writer=new Worker('writer.js')
  await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('timeout')),12000)
    writer.onerror=()=>{clearTimeout(timeout);reject(Error('writer'))}
    writer.onmessage=e=>{clearTimeout(timeout);writer.terminate();e.data==='barrier'?resolve():reject(Error('interrupted'))}
    writer.postMessage({name:trial,notes,mode:$('mode').value})
  })
  const root=await base.getDirectoryHandle(trial)
  const file=await (await root.getFileHandle('progress.json')).getFile()
  const data=JSON.parse(await file.text())
  if(data.done.join('')!=='AB'||data.inFlight!=='C'||data.queued.join('')!=='DEF')throw Error('unexpected log')
  paint()
  $('board').hidden=false
  $('inspect').hidden=false
  $('run').textContent=tr('Restart trial','重新演练')
  report(tr('The writer stopped. The log lists C as saving. Is C already on disk?','写入进程已停。日志里的 C 还在保存中。文件到底写好了没有？'))
}
async function inspect(){
  const root=await base.getDirectoryHandle(trial)
  const state={}
  for(const k of keys){
    const dir=await root.getDirectoryHandle(k)
    const entries=[]
    for await(const entry of dir.values())entries.push(entry)
    if(!entries.length)state[k]='missing'
    else if(entries.length!==1||entries[0].name!=='note.txt'||entries[0].kind!=='file')state[k]='review'
    else {
      const file=await entries[0].getFile()
      const wanted=new TextEncoder().encode(notes[k])
      state[k]=file.size===wanted.length&&new Uint8Array(await file.arrayBuffer()).every((b,i)=>b===wanted[i])?'verified':'review'
    }
  }
  return state
}
async function show(){
  const state=await inspect()
  paint(state)
  $('resume').hidden=true
  if(keys.some(k=>state[k]==='review'||k<'C'&&state[k]!=='verified')){
    report(tr('Pause. A saved note differs or a folder has extra files. Inspect the marked folder before any further writes.','先暂停。文件内容不符或目录里有多个文件，需人工检查标记项。未补写任何文件。'),'alert')
    return
  }
  reviewed=JSON.stringify(state)
  const missing=keys.filter(k=>state[k]==='missing').join(' · ')
  if(!missing)return finish()
  $('resume').hidden=false
  $('resume').textContent=tr('Create only ','只补写 ')+missing
  report(state.C==='verified'?tr('C already matches. Leave it alone.','C 已经逐字匹配，不要再写一次。'):tr('C is missing. Include it when you resume.','C 还没写入，恢复时需要补上。'),'good')
}
function finish(){
  $('inspect').hidden=$('resume').hidden=true
  report(tr('All six notes match. Verified files were left untouched. The log above still shows the interruption point.','六份文件全部核对通过。原先正确的文件保持不变。上方日志保留中断时的状态。'),'good')
}
async function resume(){
  const state=await inspect()
  if(JSON.stringify(state)!==reviewed)return show()
  const root=await base.getDirectoryHandle(trial)
  for(const k of keys.filter(k=>state[k]==='missing')){
    const dir=await root.getDirectoryHandle(k)
    for await(const _ of dir.values())throw Error('changed')
    const entry=await dir.getFileHandle('note.txt',{create:true})
    const out=await entry.createWritable()
    await out.write(notes[k])
    await out.close()
  }
  await show()
}
$('run').onclick=()=>guarded(start)
$('inspect').onclick=()=>guarded(show)
$('resume').onclick=()=>guarded(resume)
$('mode').onchange=()=>guarded(start)
$('clear').onclick=()=>guarded(async()=>{
  await discard()
  $('board').hidden=$('resume').hidden=$('inspect').hidden=true
  $('run').textContent=tr('Run interruption','模拟中断')
  report(tr('Test folder removed.','已清理本次演练目录。'))
})
window.addEventListener('pagehide',()=>{discard().catch(()=>{});$('board').hidden=$('inspect').hidden=$('resume').hidden=true;report('')})
