'use strict';
const $=id=>document.getElementById(id);
const cn=document.documentElement.lang==='zh-CN';
const t=(a,b)=>cn?b:a;
const entries=[...document.querySelectorAll('article')];
const key='worker.study.1.'+(cn?'zh':'en');
const day=86400000;
const gaps=[1,3,7,14,30];
let historyByCard={}, active=null, timer;
try{historyByCard=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify(historyByCard));}
  catch{$('saveStatus').textContent=t('Progress only lasts until reload.','进度仅本次有效。');}
}
function draw(){
  clearTimeout(timer);
  const now=Date.now();
  const due=e=>Number(historyByCard[e.id]?.due)||0;
  const ready=entries.filter(e=>due(e)<=now);
  active=ready[0];
  for(const el of entries){
    el.querySelector('summary').hidden=true;
    el.hidden=el!==active;
    el.querySelector('details').open=false;
  }
  $('choices').hidden=true;
  $('show').hidden=!active;
  $('reset').hidden=!Object.keys(historyByCard).length;
  $('confirm').hidden=true;
  $('status').textContent=t('Due now: ','本轮待练 ')+ready.length+' / '+entries.length;
  if(!active){
    const next=Math.min(...entries.map(due));
    $('next').textContent=t('Come back after ','下次复习时间 ')+new Date(next).toLocaleString(cn?'zh-CN':'en')+t('. No notifications.','。不会发送通知。');
    timer=setTimeout(draw, Math.min(next-now+100,day));
  }else{
    $('next').textContent='';
    const level=Number(historyByCard[active.id]?.level)||0;
    const gap=gaps[level]||1;
    $('known').textContent=cn?'答对了 · '+gap+' 天后':('Got it · '+gap+(gap===1?' day':' days'));
  }
}
function reveal(){
  if(!active)return;
  active.querySelector('details').open=true;
  $('show').hidden=true;
  $('choices').hidden=false;
}
function rate(correct){
  if(!active||!active.querySelector('details').open)return;
  const k=active.id, level=Number(historyByCard[k]?.level)||0;
  historyByCard[k]={level:correct?Math.min(level+1,gaps.length-1):0,due:Date.now()+(correct?(gaps[level]||1)*day:60000)};
  save();draw();
  ($('show').hidden?$('status'):$('show')).focus();
}
for(const e of entries)e.querySelector('details').addEventListener('toggle',ev=>{
  if(active===e){
    $('choices').hidden=!ev.target.open;
    $('show').hidden=ev.target.open;
  }
});
$('show').onclick=()=>{reveal();$('again').focus();};
$('again').onclick=()=>rate(false);
$('known').onclick=()=>rate(true);
$('reset').onclick=()=>{$('reset').hidden=true;$('confirm').hidden=false;};
$('cancel').onclick=()=>{$('reset').hidden=false;$('confirm').hidden=true;};
$('restart').onclick=()=>{historyByCard={};save();draw();};
$('panel').hidden=false;
draw();
