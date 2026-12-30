'use strict'
const $ = id => document.getElementById(id)
const en = document.documentElement.lang === 'en'
const rows = Array.from(document.querySelectorAll('article'))
const answers = new Map()
// v1 stores choices in the fixed bilingual case order, independent of play order.
const tr=(english,chinese)=>en?english:chinese
const choices=['A','B','AB','-']
const baseline=location.hash==='#baseline-b'
const invitation=/^#v1-([0-3]{8})(?:-([0-3]{8}))?$/.exec(baseline?'#v1-11111111':location.hash)
const language=document.querySelector('nav a:last-child')
const peer=invitation?.[1], returned=invitation?.[2]
const localModel = location.hash==='#mlx'
$('challenge').hidden=localModel || Boolean(invitation)
if(localModel){
  const main=document.querySelector('main')
  document.querySelector('h1').textContent=main.dataset.title
  $('intro').textContent=main.dataset.intro
}
if(invitation || localModel || location.hash==='#step') language.hash=location.hash
else if(location.hash.startsWith('#v1-')){
  $('intro').textContent=tr('Incomplete link. You can still play solo or ask for the full link.',
    '链接不完整。可以先单人作答，也可以让同事重发完整链接。')
}
if(peer) $('intro').textContent=returned?
  tr('Shared results · Player 1 sent the invitation. Player 2 answered it.','共同结果 · 第 1 位发起邀请，第 2 位接力作答。'):
  tr('A teammate has finished. Make your eight choices before seeing theirs.','同事已答完。等你答完八题，再揭晓两人哪里有分歧。')

if(baseline)
  $('intro').textContent=tr('Try a fixed comparison. Player 1 always chose B. Which mistakes would you avoid?',
    '先和固定答案对比。第 1 位始终选 B，你能避开哪些错误？')

let shareLink
$('copy').addEventListener('click',async()=>{
  const link=shareLink
  $('manual').value=link
  $('manual').hidden=false
  try{
    await navigator.clipboard.writeText(link)
    if(link===shareLink) $('status').textContent=tr('Copied','已复制')
  }catch{
    if(link!==shareLink) return
    $('manual').select()
    $('status').textContent=tr('Copy the selected link below.','请复制下方选中的链接。')
  }
})
window.addEventListener('hashchange',()=>location.reload())
let deck
function start() {
  answers.clear()
  deck = rows.slice()
  for (let i=deck.length-1; i>0; i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  $('review').hidden=true
  $('game').hidden=false
  $('actions').hidden=false
  next()
}
function next() {
  if (deck.length) {
    $('count').textContent=(answers.size+1)+' / '+rows.length
    $('case').textContent=deck[0].querySelector('p').textContent
    return
  }
  finish()
}
function finish(){
  const mine=rows.map(row=>choices.indexOf(answers.get(row))).join('')
  shareLink=location.origin+location.pathname+'#v1-'+(peer?peer+'-':'')+mine
  $('manual').hidden=true
  $('status').textContent=''
  $('copy').textContent=peer?tr('Copy both results','复制两人结果链接'):tr('Copy invitation','复制邀请链接')
  $('privacy').textContent=peer?
    tr('Send the results back yourself. Anyone with the link can read both sets of choices.',
       '你可以自己把对照结果发回去。拿到链接的人都能看到双方选择。'):
    tr('Anyone with the link can read your eight choices. The quiz reveals them after the last question.',
       '链接里带有你的八个选择，拿到链接的人都能读取。页面会等对方答完再揭晓。')
  let hits=0, same=0, otherHits=0, bothWrong=0
  const misses=new Set()
  for (const row of rows) {
    const actual=answers.get(row)
    const expected=row.dataset.answer
    const ok=actual===expected
    if (ok) hits++
    else misses.add(row.dataset.pair)
    const tag=row.querySelector('b') || document.createElement('b')
    tag.className=ok?'ok':'miss'
    tag.textContent=(en?'You ':'你的答案 ')+actual+(en?' · Worker ':' · 工作台 ')+expected
    row.classList.toggle('diff',false)
    if(peer){
      const other=choices[peer[rows.indexOf(row)]]
      const diff=other!==actual
      row.classList.toggle('diff',diff)
      if(!diff) same++
      if(other===expected) otherHits++
      else if(!diff) bothWrong++
      tag.textContent=(diff?tr('Split · ','分歧 · '):'')+tr('P1 ','第 1 位 ')+other+
        tr(' · P2 ',' · 第 2 位 ')+actual+tr(' · Worker ',' · 工作台 ')+expected
    }
    row.append(tag)
    if(localModel){
      const extra=document.createElement('p')
      extra.textContent=tr('First token ','首词法 ')+row.dataset.token+
        tr(' · Complete label ',' · 完整法 ')+row.dataset.end
      extra.className='hint'
      row.append(extra)
    }
  }
  $('score').textContent=en?hits+'/8 decisions · '+(4-misses.size)+'/4 complete pairs':
    '单题 '+hits+'/8 · 整组 '+(4-misses.size)+'/4'
  $('summary').textContent=tr('Who would your teammate reply to?','同事会回复谁？')
  if(peer){
    $('score').textContent=tr('Agreed on ','两人判断相同 ')+same+'/8'+
      tr(' · Same mistake on ',' · 一起答错 ')+bothWrong+'/8'
    $('summary').textContent=tr('Player 1 ','第 1 位 ')+otherHits+'/8'+tr(' · Player 2 ',' · 第 2 位 ')+hits+
      '/8'+(same<8?tr(' · Look for “Split” below.',' · 下方已标出分歧。'):'')
  }
  if(localModel){
    const changed=key=>rows.filter(row=>answers.get(row)!==row.dataset[key]).length
    $('mine').textContent=tr('Your choices differed from the first-token result on ','你的答案和首词法有 ')+
      changed('token')+tr('/8 and from the complete-label result on ',' 处分歧，和完整法有 ')+
      changed('end')+tr('/8.',' 处分歧。')
    $('localModel').hidden=false
  }
  $('game').hidden=true
  $('review').hidden=false
  $('score').focus()
}
$('actions').addEventListener('click',event=>{
  if (event.target.tagName!=='BUTTON' || !deck.length || event.detail>1) return
  answers.set(deck.shift(),event.target.value)
  next()
})
$('again').addEventListener('click',()=>{
  if(invitation || location.hash){
    location.replace(location.pathname)
    return
  }
  start()
  $('actions').querySelector('button').focus()
})

if(returned){
  deck=[]
  rows.forEach((row,i)=>answers.set(row,choices[returned[i]]))
  finish()
}else start()
