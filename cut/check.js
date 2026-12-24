'use strict';
const zh = document.documentElement.lang.startsWith('zh');
const tr = (en, cn) => zh ? cn : en;
const out = document.querySelector('output'), file = document.querySelector('input');
const buttons = [...document.querySelectorAll('button')];
function wait(v,type) {
  return new Promise((resolve,reject) => {
    function stop() {
      v.removeEventListener(type,ok); v.removeEventListener('error',bad); clearTimeout(timer);
    }
    function ok(){stop(); resolve()}
    function bad(){stop(); reject(new Error(type))}
    const timer=setTimeout(bad,18000);
    v.addEventListener(type,ok); v.addEventListener('error',bad);
  });
}
async function run(mode){
  const local = mode==='local', repaired = mode==='repair';
  if(local && !file.files.length)return;
  const v=document.createElement('video');
  const url=local ? URL.createObjectURL(file.files[0]) : document.querySelector('[download]').href;
  file.disabled=true; buttons.forEach(b=>b.disabled=true);
  out.textContent=tr('Reading six frames…','正在抽查六帧…');
  try{
    v.muted=true; v.playsInline=true; v.preload='auto';
    const ready=wait(v,'loadeddata'); v.src=url; await ready;
    if(!Number.isFinite(v.duration))throw Error();
    const duration=v.duration-(repaired?2.5:0);
    const format=Math.abs(v.videoWidth/v.videoHeight-16/9)<0.02;
    const canvas=document.createElement('canvas');
    canvas.width=128; canvas.height=72;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    const misses=[];
    for (const [frame,encoded] of reference) {
      const t=(frame+.5)/24;
      if(t>=duration){ misses.push(t.toFixed(1));continue }
      const done=wait(v,'seeked');
      v.currentTime=t+(repaired && t>=12?2.5:0); await done;
      ctx.drawImage(v,0,0,128,72);
      const px=ctx.getImageData(0,0,128,72).data, gray=atob(encoded);
      let total=0;
      for(let i=0;i<gray.length;i++){
        const j=i*4;
        total+=(px[j]*.2126+px[j+1]*.7152+px[j+2]*.0722-gray.charCodeAt(i))**2;
      }
      if(Math.sqrt(total/gray.length)>11)misses.push(t.toFixed(1));
    }
    const pass=Math.abs(duration-30)<=.15 && format && !misses.length;
    const label=local?tr('Your file','所选文件'):repaired?tr('Sample · repeat skipped','样片 · 跳过重复段'):tr('Sample · rough cut','样片 · 原粗剪');
    out.textContent=label+'   '+duration.toFixed(2)+' s   ·   '+(6-misses.length)+'/6 '+tr('matches','帧匹配')+'\n'+
      (pass?tr('Picture spot check passed. Listen for audio jumps before delivery.','画面抽检通过。交付前请听一遍，检查声音是否跳切。'):
      tr('Check the edit. ','请复核剪辑。')+(!format?tr('Use 16:9. ','请使用 16:9。'):'')+
      (misses.length?tr('Inspect these seconds: ','复核这些秒数 ')+misses.join(' / '):tr('Aim for 30 seconds.','目标时长 30 秒。')));
  }catch{
    out.textContent=tr('Could not read this video. Try an H.264 MP4 in a current browser.','未能读取视频。请用新版浏览器，选择 H.264 编码的 MP4。');
  }finally{
    v.removeAttribute('src'); v.load();
    if(local)URL.revokeObjectURL(url);
    file.value=''; file.disabled=false; buttons.forEach(b=>b.disabled=false);
  }
}
buttons.forEach(b=>b.addEventListener('click',()=>run(b.dataset.mode)));
file.addEventListener('change',()=>run('local'));
