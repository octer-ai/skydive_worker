'use strict'
const $ = id => document.getElementById(id)
const en = document.documentElement.lang === 'en'
const rows = Array.from(document.querySelectorAll('article'))
const answers = new Map()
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
  let hits=0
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
    row.append(tag)
  }
  $('score').textContent=en?hits+'/8 decisions · '+(4-misses.size)+'/4 complete pairs':
    '单题 '+hits+'/8 · 整组 '+(4-misses.size)+'/4'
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
  start()
  $('actions').querySelector('button').focus()
})
start()
