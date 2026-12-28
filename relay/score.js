'use strict'
function score(source) {
  if (source.length > 4096) throw Error('format')
  const text = source.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, '$1')
  const data = JSON.parse(text)
  const keys = ['next','time','gallery','receipts','seats','memory']
  if (!data || Array.isArray(data) || Object.keys(data).length!==keys.length ||
      keys.some(k=> !Object.hasOwn(data,k) || (k==='receipts' ? !Array.isArray(data[k]) ||
      !data[k].every(x=>typeof x==='string') : typeof data[k]!=='string'))) throw Error('format')
  return [data.next==='J/42', data.time==='18:30', data.gallery==='stop',
    data.receipts.length===1 && data.receipts[0]==='R8',
    data.seats==='verify',data.memory==='check_receipt_before_retry']
}
if (typeof module !== 'undefined') module.exports = score
