// Guided run for the disposable browser practice kit only.
// Use the same local RPC and SQLite queue as a visitor, without issuing DOM clicks.
function guideDesk(win, reportError){
  const inside=id=>win.document.getElementById(id)
  if(!inside('practice') || win!==frame.contentWindow || !frame.hasAttribute('srcdoc'))
    return reportError()
  const controls=el('guide'), advance=el('forward'), pause=el('pause'), take=el('take')
  const memory=tr('Check each chat for the latest date.','逐个会话核对最新日期。')
  const steps=[
    [tr('Mia needs a poster on Thursday. Ben needs an invitation the same day. Both requests are in ToDo.',
        'Mia 的海报和 Ben 的邀请函都定在周四。右边的 ToDo 分别记着这两件事。')],
    [tr('Mia just moved the poster to Friday. Ben’s date stays on Thursday.',
        'Mia 刚把海报改到周五。Ben 的邀请函仍按周四交付。'),async()=>{
      await win.rpc('revise')
      inside('revise').hidden=true
      await win.refresh()
    }],
    [tr('Ben gets Thursday in his own chat. Only his task leaves ToDo.',
        '在 Ben 的会话里回复周四。只有他的待办移入已完成。'),async()=>{
      win.change('oc_Ben')
      await answer('oc_Ben','om_b',tr('Thursday','周四'),'b')
    }],
    [tr('Your turn. What day should Mia get? Take over to reply yourself, or watch the rest.',
        '轮到你了。Mia 该收到哪一天的答复？可以接手回复，也可以继续观看。'),async()=>{
      win.change('oc_Mia')
      await win.refresh()
    }],
    [tr('Mia gets Friday on her revised request. The two tasks are now complete.',
        '在 Mia 最新的请求下回复周五。两件工作都已完成。'),async()=>{
      await answer('oc_Mia','om_change',tr('Friday','周五'),'a')
    }],
    [tr('The lesson saved in trial memory is “Check each chat for the latest date.” Reloading clears the session.',
        '试用记忆中保存了「逐个会话核对最新日期。」刷新页面即可清空这次模拟。'),async()=>{
      const rules=await win.rpc('rules')
      await win.rpc('save_evolution',{body:memory,version:rules.evolution.version})
    }]
  ]
  async function answer(chat,mid,text,key){
    const tasks=await win.rpc('journal_list')
    const item=tasks.find(t=>t.source===mid)
    if(!item) throw Error('Missing fictional request')
    await win.rpc('send',{chat,mid,text,kind:'text',key:key.repeat(32)})
    await win.rpc('journal_save',{task:item.id,body:item.body,version:item.version,done:true})
    await win.showJournal(false)
    await win.refresh()
  }
  let index=0, running=!matchMedia('(prefers-reduced-motion: reduce)').matches
  let busy=false, stopped=false, timer
  function schedule(){
    clearTimeout(timer)
    if(stopped || busy)return
    const choice=index===3
    pause.hidden=choice
    pause.textContent=running?tr('Pause','暂停'):tr('Play','播放')
    advance.textContent=choice?tr('Watch the rest','继续观看'):tr('Next','下一步')
    if(running && !document.hidden)timer=setTimeout(next,4500)
  }
  function finish(manual){
    stopped=true
    guided=false
    clearTimeout(timer)
    document.removeEventListener('visibilitychange',schedule)
    frame.inert=false
    controls.hidden=true
    set('mode',manual?'Your turn · simulation':'Guided run · simulation',manual?'已接手 · 模拟操作':'演示完成 · 模拟操作')
    if(manual){
      el('score').dataset.flags=''
      win.refresh()
      frame.focus()
    }else{
      set('testLink','Try it yourself','自己试一次')
      el('testLink').href=tr('?check=1','?check=1&lang=zh')
      el('retryTour').hidden=false
    }
  }
  function display(){
    el('tip').textContent=(index+1)+' / '+steps.length+'　'+steps[index][0]
  }
  async function next(){
    if(stopped||busy)return
    clearTimeout(timer)
    busy=true
    advance.disabled=pause.disabled=take.disabled=true
    if(index===3)running=true
    try{
      index++
      await steps[index][1]()
      if(index===3)running=false
      if(index===steps.length-1){
        if(el('score').dataset.state!=='pass')throw Error('Checks did not pass')
        finish(false)
      }
      display()
    }catch{
      finish(true)
      reportError()
      return
    }finally{
      busy=false
      advance.disabled=pause.disabled=take.disabled=false
    }
    schedule()
  }
  advance.onclick=next
  pause.onclick=()=>{running=!running;schedule()}
  take.onclick=()=>{if(!busy&&!stopped)finish(true)}
  controls.hidden=false
  document.addEventListener('visibilitychange',schedule)
  display()
  schedule()
}
