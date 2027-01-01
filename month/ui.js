'use strict';
const $ = id => document.getElementById(id);
const zh = document.documentElement.lang.startsWith('zh');
const fields = ['start','count'];
function loadDates() {
  const [date, count] = location.hash.slice(1).split('/');
  const ok = preview(date, Number(count)).length;
  $('start').value = ok ? date : '2027-01-31';
  $('count').value = ok ? count : '12';
  render();
}
function render() {
  const date = $('start').value, count = Number($('count').value);
  const rows = preview(date,count);
  const suffix = rows.length ? '#' + date + '/' + count : '';
  $('lang').hash = suffix;
  $('share').hidden = !suffix;
  $('export').hidden = $('export-note').hidden = !rows.length;
  $('export').onclick = rows.length ? () => downloadPreview(rows.map(r => r.date)) : null;
  $('share').hash = suffix;
  $('runs').replaceChildren();
  if (!rows.length) {
    $('insight').textContent = zh ? '请选择 2000 至 2099 年的日期。' : 'Choose a date from 2000 to 2099.';
    return;
  }
  const last = rows[rows.length-1];
  const offset = Math.abs(last.diff);
  $('insight').textContent = zh ?
    '第'+count+'次按月执行在 '+last.date+'，'+(offset ? '比每 30 天'+(last.diff>0?'晚':'早')+offset+' 天。' : '两种日期相同。') :
    'Run '+count+' falls on '+last.date+(offset ? ', '+offset+' day'+(offset===1?'':'s')+(last.diff>0?' later':' earlier')+' than the 30-day cycle.' : '. Both dates match.');
  rows.forEach(({date,control,diff,short}, i) => {
    const tr = document.createElement('tr');
    [i+1, date+(short?' *':''), control, (diff>0?'+':'')+diff].forEach(label=>{
      const td = document.createElement('td');
      td.textContent = label;
      tr.append(td);
    });
    if(short) tr.className='short';
    $('runs').append(tr);
  });
}
for (const id of fields) $(id).addEventListener('input', render);
for (const btn of document.querySelectorAll('button[data-date]')) {
  btn.onclick = () => { $('start').value = btn.dataset.date; render(); };
}
window.addEventListener('hashchange', loadDates);
loadDates();
