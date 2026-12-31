// Use a separate engine so the sweep never changes the visitor's own replay.
;(() => {
 const permutations = s => s ? [...s].flatMap(c=>permutations(s.replace(c,'')).map(t=>c+t)) : ['']
 const cases = permutations('adfrb')
 const panel=$('orders'), button=$('sweep'), status=$('report')
 text('question','Does an empty queue mean both people got replies?','待回复清零，两个人就都收到了回复吗？')
 text('setup','Try every order of five events. Reply to the group, reply privately, repeat a group event, time out a group reply and recall the group request. Pick a prediction first.','群内回复、私聊回复、群消息重复推送、群内发送超时、撤回群请求。把五件事排成 120 种顺序。先猜猜，多少种顺序下两个会话都有模拟回复？')
 text('guess','How many runs have two simulated replies?','预测次数')
 text('sweep','Test all 120 orders','实测 120 种顺序')
 text('scope','Uses Pyodide from jsDelivr and a fresh local database per order. A closed group request skips further reply attempts. This tests sequential events, not simultaneous execution.','从 jsDelivr 加载 Pyodide，每种顺序用一个新的临时库。群请求结束后，模拟器跳过后续发送尝试。只测事件先后，不测同时执行。')
 text('explore','Query in Datasette Lite ↗','在线查数据 ↗')
 text('dataset','Download SQLite ↓','下载 SQLite ↓')
 text('method','Method and SQL ↗','查看方法和 SQL ↗')
 text('first','Reply before recall →','先回复再撤回 →')
 text('second','Recall before reply →','先撤回再回复 →')
 for(const [id,order] of [['first','adrfb'],['second','rdafb']])$(id).href='?lang='+tr('en','zh')+'#'+order
 const sql='select final_pending, sent_a, sent_b, count(*) as runs from runs group by 1,2,3'
 $('explore').href='https://lite.datasette.io/?url='+encodeURIComponent(new URL('orders.db',location.href).href)+'#/orders?sql='+encodeURIComponent(sql)
 const choices=$('predicted')
 for (const n of [0,40,60,120]) choices.add(new Option(n,n))
 button.disabled=true
 choices.onchange=()=>button.disabled=choices.value===''
 text('flowLink','Download Node-RED flow ↓','下载 Node-RED 流程 ↓')
 text('guideLink','Import instructions','导入步骤')
 text('evidence','What happened to the group reply? Pick a case to replay.','群里究竟发生了什么？选一组再复跑。')
 text('helpOrder','A later receipt confirms one attempt. Without a shared key it cannot settle an earlier timeout. Each link opens one example. Select Replay to run it.','后一次成功的回执只能确认那次发送。没有共用的幂等键，第一次超时是否送达仍要核对。点任意组打开一个例子，再点复现。')
 const labels=[
  tr('No group send','没有尝试群回复'),tr('Receipt only','只有回执'),
  tr('Timeout only','只有超时'),tr('Timeout then receipt','超时后又收到回执')
 ]
 let engine, limit
 function stop(){
  clearTimeout(limit)
  if(engine) engine.terminate()
  engine=null
  choices.disabled=false
  button.disabled=false
  text('sweep','Run again','再测一次')
 }
 function fail(){
  stop()
  text('report','Could not finish. Retry or download the tested dataset below.','本次未跑完。请重试，或下载下方已验证的数据。')
 }
 button.onclick=()=>{
  if(engine||!choices.value)return
  const sets=labels.map(()=>[])
  let i=0,empty=0,both=0,timeout=0
  button.disabled=choices.disabled=true
  $('compare').hidden=true
  $('breakdown').hidden=true
  text('report','Starting a separate Python engine…','正在启动独立 Python 运行环境…')
  try { engine=new Worker('engine.js') }catch{fail();return}
  const active=engine
  const next=()=>{
   clearTimeout(limit)
   limit=setTimeout(fail,60000)
   active.postMessage(cases[i])
  }
  active.onerror=()=>{if(active===engine)fail()}
  active.onmessage=({data:rows})=>{
   if(active!==engine)return
   if(!Array.isArray(rows)||rows.length!==6||rows.map(r=>r.action).join('')!==cases[i])return fail()
   const last=rows[5]
   if(last.queue.every(n=>n===0))empty++
   const sent=new Set(rows.filter(r=>r.outcome==='sent').map(r=>r.action))
   if(sent.has('a')&&sent.has('b'))both++
   const unresolved=rows.some(r=>r.outcome==='timeout')
   if(unresolved)timeout++
   sets[Number(sent.has('a'))+2*Number(unresolved)].push(cases[i])
   i++
   if(i<cases.length){status.textContent=i+' / '+cases.length;next();return}
   stop()
   const pick=Number(choices.value)
   const feedback=pick===both?tr('Correct. ','猜对了。'):tr('You chose '+pick+'. ','你猜了 '+pick+' 种。')
   status.textContent=feedback+tr(
    empty+' runs ended empty. Both chats got a simulated reply in '+both+'. A group reply sent before recall still counts. Recall first and the simulator skips that reply. The timeout actually ran in '+timeout+' orders.',
    empty+' 种顺序最后都没有待回复，两个会话都发过模拟回复的有 '+both+' 种。先发再撤，发送记录还在。先撤再发，模拟器会跳过发送。真正执行了超时模拟的有 '+timeout+' 种。')
   $('buckets').replaceChildren(...sets.map((group,k)=>{
    const link=document.createElement('a')
    link.href='?lang='+tr('en','zh')+'#'+group[0]
    link.target='_blank'
    link.rel='noopener'
    const count=document.createElement('b')
    count.textContent=group.length+' / 120'
    link.append(count,labels[k]+' ↗')
    return link
   }))
   $('breakdown').hidden=false
   $('compare').hidden=false
  }
  next()
 }
 if(location.hash==='#orders'){
  panel.open=true
  panel.scrollIntoView({block:'start'})
 }
})()
