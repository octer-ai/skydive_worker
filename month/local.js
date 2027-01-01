'use strict';
const get = id=>document.getElementById(id);
const zh=document.documentElement.lang==='zh-CN';
let revision=0;
function render(text) {
  const rows=compare(text,preview);
  get('runs').replaceChildren();
  get('result').hidden=!rows;
  get('export').hidden=get('export-note').hidden=!rows;
  get('export').onclick=rows ? () => downloadPreview(rows.map(row=>row[0])) : null;
  if(!rows){
    get('insight').textContent=zh?'这组数据暂不支持。请查看下方规则，或选择示例。':'Unsupported input. Check the limits below or use a sample.';
    return;
  }
  const gap=rows.findIndex(([a,b])=>a!==b);
  get('insight').textContent=gap===-1
    ? (zh?'本次预览的日期全部一致。':'All dates in this preview match.')
    : (zh?'第 '+(gap+1)+' 次就不同了。工作台在 '+rows[gap][0]+' 执行，日历规则排在 '+rows[gap][1]+'。'
         :'Run '+(gap+1)+' differs. Worker runs on '+rows[gap][0]+'. The calendar rule gives '+rows[gap][1]+'.');
  rows.forEach(([a,b],i)=>{
    const tr=document.createElement('tr');
    if(a!==b) tr.className='short';
    for(const s of [i+1,a,b]){
      const c=document.createElement('td'); c.textContent=s; tr.append(c);
    }
    get('runs').append(tr);
  });
}
function read(){
  revision++;get('file').value='';render(get('rule').value);
}
document.querySelectorAll('[data-start]').forEach(b=>b.addEventListener('click',()=>{
  get('rule').value='DTSTART;VALUE=DATE:'+b.dataset.start+'\nRRULE:FREQ=MONTHLY;COUNT=6';
  read();
}));
get('go').onclick=read;
get('rule').oninput=()=>{
  revision++; get('file').value=''; get('result').hidden=true; get('export').onclick=null;
  get('runs').replaceChildren(); get('insight').textContent=zh?'点击对照日期查看结果。':'Choose Compare dates to see results.';
};
get('file').onchange=async()=>{
  const id=++revision, file=get('file').files[0];
  if(!file)return;
  get('result').hidden=true; get('export').onclick=null;
  get('file').value='';get('rule').value='';
  let raw='';
  try{if(file.size<=131072)raw=await file.text();}catch{}
  if(id===revision)render(raw);
};
get('clear').onclick=()=>{
  revision++;get('rule').value='';get('file').value='';
  get('runs').replaceChildren();get('result').hidden=true; get('export').onclick=null;get('insight').textContent=zh?'已清空。':'Cleared.';
};
read();
