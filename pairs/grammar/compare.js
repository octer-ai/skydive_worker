const zh = document.documentElement.lang === 'zh'
const tr = (a,b) => zh ? b : a
const $ = id => document.getElementById(id)
const modes = ['free','grammar','letter']
const sample = JSON.parse($('data').textContent)
let rows = sample
const normalized = (r,m) => m==='letter' && r[m]==='N' ? '-' : r[m]
const valid = (r,m) => ['A','B','AB',m==='letter'?'N':'-'].includes(r[m])
const hit = (r,m) => valid(r,m) && normalized(r,m)===r.expected
function el(tag, text, cls) {
  const node=document.createElement(tag)
  node.textContent=text
  if(cls) node.className=cls
  return node
}
function draw(){
  const lang=$('lang').value, flip=$('order').value==='1'
  const group=rows.filter(r=>r.lang===lang && r.flip===flip)
  const part=group.filter(r=>r.pair===$('pair').value)
  $('scores').replaceChildren(...modes.map((mode,i)=>{
    const total=rows.filter(r=>hit(r,mode)).length
    const pairs=rows.filter(r=>r.id.endsWith('0') && hit(r,mode) &&
      rows.some(s=>s.lang===r.lang && s.flip===r.flip && s.pair===r.pair && s.id.endsWith('1') && hit(s,mode))).length
    const card=el('div','')
    card.append(el('b',names[i]), el('strong',total+' / 32'),
      el('small',tr('Correct · '+pairs+'/16 pairs','答对 · '+pairs+'/16 组全对')),
      el('small',rows.filter(r=>valid(r,mode)).length+tr('/32 valid','/32 符合格式')))
    return card
  }))
  const changed=group.filter(r=>normalized(r,'grammar')!==normalized(r,'letter')).length
  $('delta').textContent=tr('Changing the label changed '+changed+' of these 8 decisions.','当前语言和编号下，更换符号改变了 8 次判断中的 '+changed+' 次。')
  $('cases').replaceChildren(...part.map((r,i)=>{
    const item=el('article','')
    item.append(el('h3',tr('Message history ','消息记录 ')+(i+1)),el('p',r.prompt.split('\n')[1]),
       el('b',tr('Worker expects ','工作台参考答案 ')+r.expected))
    modes.forEach((m,k)=>{
      const row=el('div','',hit(r,m)?'match':'miss')
      row.append(el('span',names[k]),el('code',r[m] || '∅'),
        el('span',hit(r,m)?tr('Correct','正确'):valid(r,m)?tr('Wrong','错误'):tr('Invalid','格式不符')))
      item.append(row)
    })
    return item
  }))
}
const names=zh?['自由回答','用 - 表示无人','用 N 表示无人']:['Free','Dash (-)','Letter (N)']
for(const id of ['lang','order','pair']) $(id).onchange=draw
$('file').onchange=async e=>{
  const f=e.target.files[0]
  if(!f)return
  try {
    if(f.size>262144)throw Error()
    const input=JSON.parse(await f.text()).rows
    if(!Array.isArray(input)||input.length!==sample.length)throw Error()
    rows=sample.map((r,i)=>{
      const q=input[i]
      if(['prompt','expected','lang','flip','id','pair'].some(k=>r[k]!==q[k]))throw Error()
      const copy={...r}
      for(const m of modes){
        if(typeof q[m]!=='string'||q[m].length>1024)throw Error()
        copy[m]=q[m].trim()
      }
      return copy
    })
    $('status').textContent=tr('Local report · 32 decisions','本机报告 · 32 次判断')
  }catch{
    rows=sample
    $('status').textContent=tr('File did not match. Showing sample.','文件不匹配，当前显示示例。')
  }
  draw()
}
$('restore').onclick=()=>{rows=sample;$('file').value='';$('status').textContent=$('status').dataset.label;draw()}
draw()
