const zh=document.documentElement.lang==='zh'
const t=(en,cn)=>zh?cn:en
const find=id=>document.getElementById(id)
const input=find('sql'), run=find('run'), result=find('result'), table=find('table')
const url='https://lite.datasette.io/?url='+encodeURIComponent(new URL('inbox.db',location.href).href)+'#/inbox?sql='
find('explore').href=url+encodeURIComponent('SELECT * FROM briefs ORDER BY shift, seq')
find('solve').href=url+encodeURIComponent(find('sample').textContent)
run.onclick=()=>{
  find('retry').hidden=true
  result.textContent=t('Checking…','校验中…')
  run.disabled=true
  table.replaceChildren()
  const w=new Worker('grade.js')
  const finish=message=>{
    clearTimeout(timer)
    w.terminate()
    result.textContent=message
    run.disabled=false
  }
  const timer=setTimeout(()=>finish(t('Time limit. Try a smaller query.','查询超时，请精简后再试。')),10000)
  w.onerror=()=>finish(t('Could not load SQLite. Try the database download.','未能加载 SQLite。可直接下载数据库。'))
  w.onmessage=({data})=>{
    if(data.error)return finish(data.error)
    for(const row of data.preview.slice(0,12)){
      const tr=table.insertRow()
      for(const text of row)tr.insertCell().textContent=String(text)
    }
    const score=data.marks.filter(Boolean).length
    const messages=[
      t('Return one row per shift and room. Ignore recalled briefs and open queues.','每个班次、会话只返回一行。排除撤回的需求和待处理未清零的班次。'),
      t('Try different names, a pending shift and a duplicate reply.','换人名、修改待处理数或出现重复回复后，结果有误。'),
      t('Check every reply, even if a later reply corrects it.','请检查每一条回复，即使后面纠正了也要计入。'),
      t('All checks passed. The original logs have 3 affected pairs across 2 shifts.','全部通过。原始样本有 2 个班次、3 组会话回错了日期。')]
    find('retry').hidden=score!==3
    finish(score+'/3 · '+messages[score]+(data.preview.length>12?t(' Showing 12 rows.',' 仅展示前 12 行。'):''))
  }
  w.postMessage(input.value)
}
find('use').onclick=()=>{input.value=find('sample').textContent;run.click()}
