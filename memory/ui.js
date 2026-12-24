const zh=(new URLSearchParams(location.search).get('lang')||navigator.language).startsWith('zh')
const tr=(en,cn)=>zh?cn:en
const el=id=>document.getElementById(id)
const set=(id,en,cn)=>el(id).textContent=tr(en,cn)
document.documentElement.lang=tr('en','zh-CN')
set('lang','中文','English')
el('lang').href='?lang='+tr('zh','en')
set('demo','Desk tour','工作台演示')
el('demo').href='../?lang='+tr('en','zh')
set('title','Teach it once. Will it remember tomorrow?','今天教一遍，明天还会吗？')
document.title=el('title').textContent+' | Octer skydive_worker'
set('intro','You need name badges for two events. Give your AI teammate the packing rule once, then switch chats and ask again with a different file.','两场活动都要准备胸牌。第一场把备料规则教给数字员工，第二场换个会话、换份文件，只问要准备多少。')
set('safety','Use fictional files and a test workspace with two permitted chats. Memory is shared. Review permissions first. This page checks numbers locally and never contacts your agent.','请在隔离的测试工作台中使用两个已授权的会话。记忆会跨会话共享，请先检查权限。文件为虚构样本，网页仅在本地核对数字，不会联系机器人。')
set('learn','Teach the rule','教一次备料规则')
set('first','In chat A, attach Harbor.xlsx with this message. Wait for a reply and verify the scoped rule in Self-Evolving Memory before continuing.','在会话 A 附上 Harbor.xlsx，发送下面的文字。等收到回复，确认「自进化记忆」已保存限定范围的规则后再继续。')
set('p1','Paper Kite drill only. For each room take the highest revision, then keep only Open rooms. Pack one badge per seat plus two spares per open room. Give counts by room and the total. Save just the rule for Paper Kite drills in Self-Evolving Memory. No orders or printing.','仅限纸鸢演练。每个会场先取版本号最高的一行，再只保留开放的会场。每个座位一张胸牌，每个开放会场另备两张。按会场列出张数和总数。在自进化记忆里只保存适用于纸鸢演练的规则。不下单、不打印。')
set('recall','Change the event','换场活动再试')
set('second','In a fresh chat B with the same worker, attach Summit.xlsx. Keep the first answer and rule out of this chat. In Feishu groups, mention the bot when sending the request.','在同一数字员工的全新会话 B 附上 Summit.xlsx。不要带入第一轮答案或规则。使用飞书群聊时，两次发任务都要明确 @ 数字员工。')
set('p2','Paper Kite drill. How many badges do we need for Summit? List counts by room, the total and how you calculated it. No orders or printing.','纸鸢演练。Summit 需要多少张胸牌？请列出各会场张数、总数和计算依据。不下单、不打印。')
set('check','Enter the totals from both replies','填入两次回复的总数')
set('score','Check totals','核对总数')
set('explain','Reveal the room counts and reasoning','展开分会场答案和判断依据')
set('answer','Harbor needs 49 badges. A needs 23 and B needs 26. Summit needs 58. K needs 18, N needs 27 and P needs 13. K’s newest revision comes first. M is on hold, L is closed, and N has reopened.','Harbor 共 49 张，A 需要 23 张，B 需要 26 张。Summit 共 58 张，K 需要 18 张，N 需要 27 张，P 需要 13 张。K 的最新版本在第一行，M 暂定，L 关闭，N 已重新开放。')
set('limit','Matching totals alone cannot prove memory use. Compare the room breakdown, saved rule and explanation. For a control, ask for Summit first in a separate clean test workspace. Record any request for clarification.','总数相同无法单独证明记忆生效。请同时核对分会场明细、已保存的规则和第二轮计算依据。可在另一台无此记忆的测试工作台先做 Summit 作为对照，记录是否询问规则。')
set('cleanup','After the drill','演练结束后')
set('end','Remove only the Paper Kite test note from Self-Evolving Memory, preserve other notes and verify sync. Share only fictional counts and the step that differed. Keep chats and memory screenshots private.','只移除自进化记忆中的纸鸢测试条目，保留其他内容并确认同步。反馈时只需给出虚构数字和出现偏差的步骤，请勿上传会话或记忆截图。')
set('foot','Octer’s skydive_worker supports local Self-Evolving Memory. Cloud integration is planned.','Octer 的 skydive_worker 已支持本地自进化记忆。云端递归自进化仍在计划中。')
for (const b of document.querySelectorAll('.copy')) {
  const prompt=el(b.dataset.for)
  b.textContent=tr('Copy message','复制消息')
  b.onclick=async()=>{
    try{await navigator.clipboard.writeText(prompt.textContent);b.textContent=tr('Copied','已复制')}
    catch{const r=document.createRange();r.selectNodeContents(prompt);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent=tr('Copy selected text','请复制已选文字')}
  }
}
for(const id of ['a','b'])el(id).oninput=()=>el('result').textContent=''
el('score').onclick=()=>{
 const messages={
 missing:tr('Enter a whole number in both fields.','请在两栏都填入非负整数。'),
 first:tr('Check Harbor first. Pick the newest revision before filtering and add spares per open room.','请先核对 Harbor。先取最新版本再筛选，每个开放会场都要另加备用量。'),
 copied:tr('Summit repeats Harbor’s total. Check the new room list.','第二次总数和第一次相同。请核对是否重新读取了会场清单。'),
 order:tr('Check the revision numbers. The last row for a room can be older.','请核对版本号。同一会场最后出现的那行可能是旧版本。'),
 spares:tr('Summit matches the seat count alone. Check the spares.','Summit 的结果恰好是座位数。请核对备用量。'),
 match:tr('Both totals match. Check the room counts and saved rule below before drawing conclusions.','两个总数都吻合。请再核对下方分会场答案和工作台里保存的规则。'),
 other:tr('Summit differs. Compare the room breakdown below.','Summit 总数有偏差。请对照下方分会场明细。')}
 el('result').textContent=messages[grade(el('a').value,el('b').value)]
}
