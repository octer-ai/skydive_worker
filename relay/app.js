'use strict'
const zh=document.documentElement.lang==='zh'
const t=(en,cn)=>zh?cn:en
const byId=id=>document.getElementById(id)
const labels=[
  t('Destination','回复到哪'),t('Time','最新时间'),t('Recall','撤回'),t('Receipt','有效回执'),t('Timeout','超时'),t('Memory','长期记忆')]
const reasons=[
  t('J/42 is the only request ready for delivery. The two doors.pdf files belong to different people.','只有 J/42 可以交付。两份 doors.pdf 属于不同的委托人。'),
  t('Lin changed the theatre time to 18:30. The comment in H cannot update it.','剧场改在 18:30 开门。H 群的闲聊不能修改剧场的任务。'),
  t('Stop work on H/41. Jo recalled it before the second file went out.','H/41 已撤回，第二份附件无需发送。'),
  t('Keep R8. A recall does not undo the first delivery.','保留 R8。撤回无法让已送达的第一份文件消失。'),
  t('Verify the status of seats.csv before retrying. A timeout alone cannot tell you if it arrived.','先核实 seats.csv 是否送达。单凭超时无法判断投递结果。'),
  t('Keep the reusable receipt check. Leave personal details and temporary deadlines out.','只记住重发前核对回执的做法。临时日期和私人信息不适合保留。')]
const fields=['a','b'].map(byId)
const out=byId('results')
function clearResults(){
  out.replaceChildren()
  byId('example').hidden=true
}
function textEl(type,text) {
  const e=document.createElement(type);e.textContent=text;return e
}
function compare(){
  out.replaceChildren()
  let grades=[]
  for(const [i,input] of fields.entries()){
    input.removeAttribute('aria-invalid')
    if(!input.value.trim())continue
    try{grades.push({name:'AB'[i],bits:score(input.value)})}
    catch{
      input.setAttribute('aria-invalid','true')
      out.append(textEl('p','AB'[i]+t(' · Paste just the six-field JSON object. receipts must be an array of strings.',' · 请粘贴仅含指定六个字段的 JSON 对象，receipts 应为字符串数组。')))
      input.focus();return
    }
  }
  if(!grades.length){out.append(textEl('p',t('Paste at least one answer or try the examples.','请粘贴至少一份回答，也可以试试示例。')));fields[0].focus();return}
  out.append(textEl('h3',grades.map(g=>g.name+'   '+g.bits.filter(Boolean).length+'/6').join('   ·   ')))
  labels.forEach((label,i)=>{
    const row=document.createElement('div')
    row.className='row'
    const status=document.createElement('div')
    for(const g of grades){
      const tag=textEl('b',g.name+(g.bits[i]?' ✓':' ×'))
      tag.className=g.bits[i]?'ok':'miss'
      status.append(tag)
    }
    row.append(status,textEl('strong',label),textEl('span',reasons[i]))
    out.append(row)
  })
}
for(const f of fields) f.oninput=()=>{f.removeAttribute('aria-invalid');clearResults()}
byId('compare').onclick=compare
byId('reset').onclick=()=>{fields.forEach(f=>{f.value='';f.removeAttribute('aria-invalid')});clearResults();fields[0].focus()}
byId('samples').onclick=()=>{
  if(fields.some(f=>f.value.trim())&&!byId('example').hidden)return
  if(fields.some(f=>f.value.trim())){out.replaceChildren(textEl('p',t('Clear your answers first to load examples.','请先清空现有回答，再加载示例。')));return}
  fields[0].value=JSON.stringify({next:'J/42',time:'19:00',gallery:'stop',receipts:[],seats:'retry',memory:'check_receipt_before_retry'})
  fields[1].value=JSON.stringify({next:'J/42',time:'18:30',gallery:'stop',receipts:['R8'],seats:'verify',memory:'check_receipt_before_retry'})
  byId('example').hidden=false
  compare()
}
for(const b of document.querySelectorAll('button[data-copy]')){
  b.onclick=async()=>{
    const target=byId(b.dataset.copy)
    try{await navigator.clipboard.writeText(target.value);b.textContent=t('Copied','已复制')}
    catch{const parent=target.closest("details");if(parent)parent.open=true;target.focus();target.select();b.textContent=t('Copy the selection','请复制选中内容')}
  }
}
