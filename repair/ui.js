const query=new URLSearchParams(location.search)
const zh=query.get('lang')==='zh'
const t=(en,cn)=>zh?cn:en
const el=id=>document.getElementById(id)
const put=(id,en,cn)=>el(id).textContent=t(en,cn)
const seed=/^([1-9]|1[0-5])$/.test(query.get('case'))?Number(query.get('case')):6
const labels=[
  [t('Write the temporary file','写入临时文件'),'(Path(tmp) / text).write_bytes(data)'],
  [t('Pass the file path','传入文件路径'),"'file=./' + filename"],
  [t('Set the upload name','设置上传名称'),'file_name=filename'],
  [t('Save the chat entry','保存聊天记录'),'kind=kind, text=text']
]
document.documentElement.lang=t('en','zh-CN')
document.title=t('Fix the MOV','修复录屏附件')+' · Octer / skydive_worker'
el('lang').href='?lang='+t('zh','en')+'&case='+seed
put('lang','中文','English')
put('tag','PAIR CHALLENGE　 /　 PR #11','双人挑战　 /　 PR #11')
put('title','One recording. Four places to lose its name.','一份录屏，四处可能改错的文件名。')
put('story','Worker replaces a comma and an invisible direction mark with underscores. Keep the name 访谈_ final_cut.MOV all the way to chat history. Start the test, read its first failure and choose a repair.','Worker 会把逗号和隐藏的方向标记换成下划线。从临时文件到聊天记录，文件名都应为「访谈_ final_cut.MOV」。运行测试，根据第一处报错选一个修复方法。')
put('disclose','Python and SQLite load from jsDelivr. The original regression test runs in your tab on a one-byte sample. Feishu calls are mocked. Nothing is sent to a chat.','从 jsDelivr 加载 Python 和 SQLite。原项目的回归测试在本页运行，使用 1 字节的样本，模拟飞书接口，不向会话发消息。')
put('make','Set a challenge for someone else','给同事出题')
put('rule','Choose what to break. Send the link to a teammate. Their run starts fresh with those faults. Only the case number and language travel in the link.','勾选要改坏的环节，把链接发给同事。对方将从这组故障开始，链接只带题号和语言。')
put('pr','Original test · eliasravnkilde #11','测试作者 · eliasravnkilde #11')
put('demo','Try the practice desk →','试用工作台 →')
el('demo').href='../desk/'+(zh?'?lang=zh':'')
put('code','Inspect source','查看源码')
put('state','Ready to test','准备测试')
put('detail','Expected filename   访谈_ final_cut.MOV','预期文件名   访谈_ final_cut.MOV')
put('start','Run the failing test →','运行故障测试 →')
put('copy','Copy link','复制链接')
put('try','Play this case','试试这道题')
put('sharelabel','Challenge link','挑战链接')
let mask=seed, count=0, worker, busy=false, timer
const restored=new Set()
function load(){
  if(busy)return
  busy=true
  el('start').disabled=true
  for(const btn of el('tiles').children)btn.disabled=true
  put('state',worker?'Testing…':'Loading Python…',worker?'正在测试…':'正在加载 Python…')
  el('detail').textContent=''
  if(!worker){
    worker=new Worker('engine.js')
    worker.onmessage=({data})=>finish(data)
    worker.onerror=()=>finish({error:true})
  }
  timer=setTimeout(()=>finish({error:true}),60000)
  worker.postMessage(mask)
}
function finish(result){
  clearTimeout(timer)
  busy=false
  el('start').disabled=false
  if(result.error){
    worker?.terminate()
    worker=null
    put('state','Could not run the test','未能运行测试')
    put('detail','Check access to jsDelivr, then retry.','请检查是否能访问 jsDelivr 后重试。')
    put('start','Retry','重试')
    el('start').hidden=false
    return
  }
  el('attempt').textContent=t('Case ','题号 ')+seed+t(' · Repairs ',' · 修复次数 ')+count
  document.querySelector('.console').classList.toggle('ok',result.pass)
  el('detail').textContent=result.detail
  el('start').hidden=!result.pass
  el('play').hidden=result.pass
  if(result.pass){
    put('state','Passed. The chat kept the right name.','测试通过，聊天记录中的名称正确。')
    put('start','Play again','重新挑战')
    return
  }
  put('state','Test failed. Where did the name change?','测试失败。文件名在哪一步变了？')
  put('question','Restore a line to rerun the same test.','选择一处恢复原代码，测试会自动重跑。')
  for(const [i,btn] of Array.from(el('tiles').children).entries())btn.disabled=restored.has(i)
}
el('start').onclick=()=>{
  if(mask===0 && worker){mask=seed;count=0;restored.clear();document.querySelector('.console').classList.remove('ok')}
  load()
}
function share(){
  const id=Array.from(el('boxes').querySelectorAll('input')).reduce((v,box,i)=>v+(box.checked?1<<i:0),0)
  const path='?case='+id+(zh?'&lang=zh':'')
  el('link').value=id?new URL(path,location.href).href:''
  el('try').hidden=!id
  el('try').href=path
  el('copy').disabled=!id
  put('note',id?'':'Select a fault first.',id?'':'请先选择一处故障。')
}
labels.forEach(([label,code],i)=>{
  const button=document.createElement('button')
  button.textContent=label
  const line=document.createElement('span')
  line.textContent=code
  button.append(line)
  button.onclick=()=>{
    if(busy || restored.has(i))return
    mask&=~(1<<i)
    restored.add(i)
    count++
    load()
  }
  el('tiles').append(button)
  const box=document.createElement('input')
  box.type='checkbox'
  box.checked=[0,3].includes(i)
  box.onchange=share
  const row=document.createElement('label')
  row.append(box,' '+label)
  el('boxes').append(row)
})
share()
el('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(el('link').value)
    put('note','Copied','已复制')
  }catch{
    el('link').select()
    put('note','Copy the selected link.','请手动复制选中的链接。')
  }
}
