const $=id=>document.getElementById(id);
const lang=document.documentElement.lang.startsWith('zh');
const t=(en,zh)=>lang?zh:en;
const names=[t('First list','初稿清单'),t('Latest list','最新清单')];
const sources=[$('old'),$('now')];
const sample=sources.map(s=>s.value);
const words={add:t('Added','新增'),remove:t('Removed','移除'),edit:t('Edited','修改')};
let result='';
function show(){
  $('items').replaceChildren();
  $('save').disabled=true;
  $('status').className='';
  result='';
  let diff;
  try { diff=compare(...sources.map(s=>s.value)); }
  catch(e) {
    const prefix=names[e.side]+(e.line?t(' · line ',' · 第 ')+e.line+t('',' 行'):'')+' · ';
    const text={duplicate:t('Duplicate ID ','编号重复 ')+e.id,format:t('Use ID: description','请使用 编号：内容'),empty:t('Enter at least one item','请填入至少一项'),size:t('Limit 500 items and 100,000 characters','限 500 项和 10 万个字符')};
    $('status').textContent=prefix+text[e.key];
    $('status').className='notice';
    return;
  }
  const {a,b,rows}=diff;
  const headline=t(a+' → '+b+' items · '+rows.length+' changed',a+' → '+b+' 项 · '+rows.length+' 处变动');
  $('status').textContent=headline+(rows.length?'':t(' · Same entries regardless of order',' · 忽略顺序后内容一致'));
  if (!rows.length) return;
  result=headline+'\n';
  const node=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
  for (const {id,old,next,type} of rows){
    const item=document.createElement('article');
    const heading=words[type]+'  ·  '+id;
    item.append(node('strong',heading));
    result+='\n'+heading+'\n';
    for (const [sign,txt] of [['−',old],['+',next]]) {
      if(txt===undefined)continue;
      const line=sign+'  '+txt;
      item.append(node(sign==='+'?'ins':'del',line));
      result+=line+'\n';
    }
    $('items').append(item);
  }
  $('save').disabled=false;
}
const epoch=[0,0];
sources.forEach((field,i)=>{
  field.oninput=()=>{epoch[i]++;show();};
  const file=$('file'+i);
  file.onchange=async()=>{
    const f=file.files[0];
    file.value='';
    if (!f)return;
    const n=++epoch[i];
    let value;
    try {
      if (f.size>400000 || !/\.(md|txt)$/i.test(f.name)) throw Error();
      value=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
      if (value.length>100000 || value.includes('\0')) throw Error();
    } catch {
      if(epoch[i]!==n)return;
      field.value='';
      show();
      $('status').textContent=names[i]+t(' · Choose a UTF-8 .txt or .md file up to 100,000 characters',' · 请选择 10 万字符内的 UTF-8 .txt 或 .md 文件');
      return;
    }
    if(epoch[i]===n){field.value=value;show();}
  };
});
for (const key of ['clear','sample']) $(key).onclick=()=>{
  sources.forEach((field,i)=>{epoch[i]++;field.value=key==='clear'?'':sample[i];});
  show();sources[0].focus();
};
$('save').onclick=()=>{
  if (!result)return;
  const href=URL.createObjectURL(new Blob([result],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=href;a.download='changes.txt';a.click();
  setTimeout(()=>URL.revokeObjectURL(href),3000);
};
show();
