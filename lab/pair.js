// Only the desk runs Python. A second window may request three synthetic events.
// Every run invalidates the old view, even when Undo produces the same sequence.
(() => {
  const panel = $('pair')
  if (location.hash === '#pair') panel.open = true
  text('pairTitle','Let a teammate interrupt you from another tab','让同事在另一个标签页打断你')
  text('pairGuide','Start the lab above. Keep this desk open. Open the second tab in this browser profile and have a teammate recall A while B waits. Return here and reply to B.','先点击上方「开始实测」，保留此工作台。在同一浏览器用户下打开同事页，趁 B 还在等时，让同事撤回 A。回到这里单独回复 B。')
  text('pairLink','Open teammate tab ↗','打开同事页 ↗')
  text('pairNote','One device. Only sample events. Each step replays a temporary database. No live messaging.','仅限同一设备，模拟事件。每一步都在临时数据库里重放，不会实际发消息。')
  const link = $('pairLink')
  let channel, revision = 0, online = false
  try {
    const key = crypto.randomUUID()
    channel = new BroadcastChannel('octer-lab-' + key)
    link.href = 'teammate.html?lang=' + tr('en','zh') + '#' + key
  } catch {
    link.hidden = true
    text('pairGuide','This browser cannot link tabs. Use Recall A above instead.','浏览器不支持联动，请用上面的「撤回 A」。')
    return
  }
  function snapshot(){
    channel.postMessage({
      type:'view', revision, online, seq,
      allowed: online ? buttons.filter(b=>!b.disabled && ['r','d','t'].includes(b.dataset.op)).map(b=>b.dataset.op) : [],
      a:$('a').dataset.state, b:$('b').dataset.state
    })
  }
  window.addEventListener('worker-stage', event=>{
    online = event.detail === 'ready'
    revision++
    snapshot()
  })
  channel.onmessage = ({data}) => {
    if (data?.type === 'join') {
      text('pairStatus','Teammate tab joined','同事页已连接')
      snapshot()
    } else if (data?.type === 'request') {
      const btn = buttons.find(b=>b.dataset.op===data.op)
      if (online && data.revision===revision && ['r','d','t'].includes(data.op) && btn && !btn.disabled) btn.click()
      else snapshot()
    }
  }
  window.addEventListener('pagehide',()=>channel.postMessage({type:'left'}))
  window.addEventListener('pageshow',snapshot)
})()
