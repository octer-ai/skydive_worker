'use strict'
const zh = document.documentElement.lang.startsWith('zh')
const t = (en,cn)=>zh?cn:en
const el = id=>document.getElementById(id)
const messages = {
  match:t('Both amounts match. Check each crop against the original chat.','两份金额都对。还需回到原会话，确认截图和收件人。'),
  crossed:t('Ben’s total uses 15 guests. Only Alice changed. Ben needs 12 × 32 = 384, with 116 left.','乙按 15 人算了。只有甲改人数，乙仍是 12 × 32 = 384，剩 116。'),
  stale:t('Alice’s total still uses 12 guests. Update it to 15 × 28 = 420, with 80 left.','甲仍按 12 人算。应更新为 15 × 28 = 420，剩 80。'),
  both:t('The change landed in the other chat. Alice needs 420 and Ben needs 384.','改动落到了另一边。甲应为 420，乙应为 384。'),
  swap:t('The totals appear reversed. Check which chat each image came from.','两份报价看起来放反了。请检查截图所属会话。'),
  budget:t('At least one total plus balance differs from 500. Check the digits first.','至少一份总额加余额不等于 500。先核对识别出的数字。'),
  other:t('The totals do not match the brief. Alice needs 420 and Ben needs 384.','金额与需求不符。甲应为 420，乙应为 384。'),
  review:t('Check manually. A crop is unclear or missing the required two lines.','需要人工核对。图片不够清晰，或没有按要求显示两行。')
}
let worker, busy=false
const sides=['a','b'], urls={}
const states={crossed:['alice','crossed'],match:['alice','ben'],stale:['stale','ben'],review:['alice','missing']}
const idle=t('Ready to scan','等待识别')
function resetResults() {
  for (const s of sides) el('read-'+s).textContent=idle
  el('status').textContent=''
  el('status').className=''
}
function setImage(s,src) {
  if(urls[s]) URL.revokeObjectURL(urls[s])
  if(src instanceof File) urls[s]=URL.createObjectURL(src)
  else delete urls[s]
  el('img-'+s).src=urls[s]||'fixtures/'+src+'.png'
}
function choose(id){
  resetResults()
  states[id].forEach((name,i)=>setImage(sides[i],name))
  for(const btn of document.querySelectorAll('[data-case]'))btn.setAttribute('aria-pressed',String(btn.dataset.case===id))
}
function lock(on){
  busy=on
  for(const c of document.querySelectorAll('input,button')) c.disabled=on
}
for (const btn of document.querySelectorAll('[data-case]')) btn.onclick=()=>choose(btn.dataset.case)
for (const s of sides) el('file-'+s).onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file || busy) return
  lock(true)
  resetResults()
  try {
    if(file.size>5242880) throw Error()
    const head=new DataView(await file.slice(0,33).arrayBuffer())
    if(head.byteLength<33 || head.getUint32(0)!==0x89504e47 || head.getUint32(4)!==0x0d0a1a0a ||
      head.getUint32(12)!==0x49484452 || head.getUint32(16)*head.getUint32(20)>5000000) throw Error()
    for(const btn of document.querySelectorAll('[data-case]'))btn.setAttribute('aria-pressed','false')
    setImage(s,file)
  } catch {el('status').textContent=t('Use a PNG under 5 MiB and 5 megapixels. Previous image retained.','请使用 5 MiB、500 万像素以内的 PNG。原图已保留。')}
  finally {lock(false)}
}
function release(){
  if(worker) worker.terminate()
  worker=null
}
el('scan').onclick=async()=>{
  if(busy) return
  lock(true)
  resetResults()
  const status=el('status')
  status.textContent=t('Starting local OCR…','正在启动本机识别…')
  try {
    if(!worker) {
      const base=new URL('vendor/',document.baseURI).href.slice(0,-1)
      worker=await Tesseract.createWorker('eng',1,{workerBlobURL:false,workerPath:base+'/worker.min.js',
        corePath:base,langPath:base,cacheMethod:'none'})
      await worker.setParameters({tessedit_pageseg_mode:Tesseract.PSM.SINGLE_BLOCK})
    }
    const results=[]
    for(const [i,s] of sides.entries()){
      status.textContent=t('Reading image ','正在读取图片 ')+(i+1)+' / 2'
      const image=el('img-'+s)
      await image.decode()
      const {data}=await worker.recognize(image)
      const values=readQuote(data)
      results.push(values)
      el('read-'+s).textContent=values?t('Read ','识别结果 ')+values.join(' + ')+' = '+(values[0]+values[1]):t('Check crop manually','请人工核对截图')
    }
    const result=verdict(...results)
    status.className=result==='match'?'ok':'flag'
    status.textContent=messages[result]
  } catch {release();status.textContent=t('Could not scan. Check the PNG and connection, then retry.','未能读取，请检查图片和网络后重试。')}
  finally {lock(false)}
}
el('clear').onclick=()=>{release();choose('crossed')}
window.addEventListener('pagehide',()=>{release();choose('crossed')})
