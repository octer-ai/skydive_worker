'use strict'
const zh = document.documentElement.lang.startsWith('zh')
const tr = (en, cn) => zh ? cn : en
const byId = id => document.getElementById(id)
const picker = byId('picker'), drop = byId('drop'), list = byId('list')
const tips = {
  empty: tr('Empty file. Check your export.', '空文件，请重新导出。'),
  over: tr('Too large. Compress or split it.', '超过单件上限，请压缩或拆分。'),
  either: tr('Image for a preview. Attachment for the original.', '要预览选图片，要保留原件选附件。'),
  bigImage: tr('Use Attachment to keep the original.', '超过图片上限，选「附件」保留原件。'),
  stream: tr('Use Attachment. Worker sends the original as a file.', '选「附件」。工作台按文件原件发送。'),
  file: tr('Choose Attachment.', '请选择「附件」。')
}
function cell(parent, tag, text, cls) {
  const el = document.createElement(tag)
  el.textContent = text
  if (cls) el.className = cls
  parent.append(el)
  return el
}
function render(files, sample=false) {
  list.replaceChildren()
  const rows = Array.from(files, checkAttachment)
  const grouped = new Map()
  for (const row of rows) {
    if (!row.attachment) continue
    const key = row.clean.normalize('NFC')
    grouped.set(key, (grouped.get(key) || 0) + 1)
  }
  const matches = row => row.attachment && grouped.get(row.clean.normalize('NFC')) > 1
  const total = rows.filter(matches).length
  const counts = rows.reduce((acc, row) => acc + Number(row.attachment), 0)
  byId('results').hidden = !rows.length
  byId('summary').textContent = rows.length ? (sample ? tr('Example · ', '示例 · ') : '') +
    tr(counts+' of '+rows.length+' fit as attachments', rows.length+' 个文件中，'+counts+' 个可选「附件」') : ''
  if (total) byId('summary').textContent += tr(' · '+total+' files share staged names', ' · '+total+' 个文件暂存后重名')
  for (const row of rows) {
    const block = cell(list, 'li', '')
    const name = cell(block, 'div', '', 'name')
    const safe = row.original.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/gu,'�')
    cell(name, 'bdi', safe)
    cell(name, 'small', row.size.toLocaleString(zh?'zh-CN':'en-US') + tr(' bytes',' 字节'))
    if (row.clean !== row.original) cell(name, 'small', tr('Staged as ', '暂存名 ')+ row.clean,'rename')
    if (matches(row)) cell(name, 'small', tr('Matching name. Rename to distinguish versions.', '暂存后重名，建议改名以区分版本。'), 'warning')
    for (const [label,valid] of [[tr('Image','图片'),row.image],[tr('Attachment','附件'),row.attachment]])
      cell(block, 'span', label + (valid ? ' ✓' : ' ×'), valid ? 'yes' : 'no')
    const hint = cell(block, 'p', tips[row.advice])
    if (row.attachment && row.stream && row.advice === 'stream') {
      const details = cell(hint, 'details', '')
      cell(details, 'summary', tr('How is it sent?', '查看发送方式'))
      const video = /\.(mov|mp4|avi|mkv|webm)$/i.test(row.clean)
      cell(details, 'small', tr(
        'Worker requests stream/file. CLI v1.0.102 uses ' + (video ? 'mp4/file. PR #3009 changes this to stream/file.' : 'opus/file. PR #3009 keeps this behavior.'),
        '工作台指定 stream/file。CLI v1.0.102 使用' + (video ? ' mp4/file。候选补丁 #3009 改为 stream/file。' : ' opus/file。候选补丁 #3009 保持原样。')))
      cell(details, 'a', tr('See the mock tests', '查看模拟测试')).href = '#compare'
    }
  }
}
picker.onchange = () => { render(picker.files); picker.value='' }
for(const type of ['dragenter','dragover','drop','dragleave']) {
  window.addEventListener(type,e=>{
    e.preventDefault()
    drop.classList.toggle('over',type==='dragover'||type==='dragenter')
    if(type==='drop' && e.dataTransfer.files.length) render(e.dataTransfer.files)
  })
}
byId('choose').onclick = () => picker.click()
byId('sample').onclick = () => render([
  {name:'poster.png',size:10485761,type:'image/png'},
  {name:'cut, final.MOV',size:10668687,type:'video/quicktime'},
  {name:'thumbnail.jpg',size:85712,type:'image/jpeg'},
  {name:'footage.zip',size:31457281,type:'application/zip'}
],true)
const collision = byId('collision')
if (collision) collision.onclick = () => render([
  {name:'cut, final.mov',size:1123480,type:'video/quicktime'},
  {name:'cut_ final.mov',size:1123501,type:'video/quicktime'}
],true)
byId('clear').onclick=()=>{render([]);byId('choose').focus()}
window.addEventListener('pagehide',()=>render([]))
