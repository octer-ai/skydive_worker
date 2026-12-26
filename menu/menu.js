'use strict'
const $ = id=>document.getElementById(id)
const zh = new URLSearchParams(location.search).get('lang')==='zh'
if(zh){
  document.documentElement.lang='zh-CN'
  document.title='多久没进展，该跟进了？ · Octer skydive_worker'
  const copy={
    language:'English',question:'多久没进展，该跟进了？',
    intro:'把时钟往前拨，再给最早的待办记一次进展。菜单栏显示超过 72 小时未更新的待办数和待办总数。',
    caption:'菜单栏模拟',clock:'从现在往后推',update:'更新海报进度',reset:'重置',
    hint:'先试 +2 小时，再试 +3 小时。演练使用虚构任务，不会发消息。',note:'显示距上次更新的时间',
    heading:'在 Mac 菜单栏看待办数',
    how:'这个可选的 xbar 脚本默认在内存中演示。切到 Worker 模式后，每 5 分钟只读本机工作日志的任务状态和时间，显示统计数字。不会显示姓名或任务正文，也不会联网或发送提醒。',
    download:'下载 Python 脚本 ↓',review:'检查源码',
    instructions:'Mac 需要安装命令行工具并提供 Python 3.9+。请先检查源码，再在下载目录打开终端，运行以下命令试用。',
    example:'VAR_LANGUAGE=Chinese /usr/bin/python3 -I worker-follow-up.5m.py',
    setup:'如需菜单栏显示，请把脚本放到 xbar 插件目录，在该目录运行下面的命令并刷新插件。先用 Sample 体验，再按需在插件设置里选择 Worker 读取本机工作日志。将脚本移出插件目录即可卸载。',
    scope:'Worker 模式需要已安装的 skydive_worker。工作日志数据库可能含私密信息，请只运行核对过的源码。上方网页演练不接触该数据库。',desk:'离线试用 Mac 工作台'
  }
  for (const id in copy) $(id).textContent=copy[id]
  $('language').href='?lang=en'
  $('desk').href='../native/#zh'
}
let changed=null
function draw(){
  const now=Number($('hours').value)
  const tasks=zh?['海报初稿','邀请函','场地确认']:['Poster draft','Invitations','Venue check']
  const ages=[changed===null?76+now:now-changed,70+now,2+now]
  $('elapsed').textContent='+'+now+(zh?' 小时':' h')
  $('rows').replaceChildren()
  ages.forEach((n,i)=>{
    const line=document.createElement('div'),tag=document.createElement('span')
    line.className='row'
    line.append(tasks[i])
    tag.textContent=n+(zh?' 小时':' h')+(n>72?(zh?' · 待跟进':' · Check in'):'')
    if(n>72)tag.className='over'
    line.append(tag)
    $('rows').append(line)
  })
  $('score').textContent=(zh?'示例 ':'Sample ')+ages.filter(n=>n>72).length+'/3'
}
$('hours').oninput=()=>{if(changed!==null && Number($('hours').value)<changed)changed=null;draw()}
$('update').onclick=()=>{changed=Number($('hours').value);draw()}
$('reset').onclick=()=>{changed=null;$('hours').value=0;draw()}
draw()
