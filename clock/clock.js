const zh = new URLSearchParams(location.search).get('lang') === 'zh'
const tr = (en, cn) => zh ? cn : en
const steps = [
 [0,'A',tr('Ask for a hold','先别报价'),tr('Practice only. Lunch for 12 at ¥28 each. Budget ¥500. Do not order anything. Reply only “Waiting” here until I confirm the headcount.','仅做练习。午餐 12 人，每人 28 元，预算 500 元。不要下单。等我确认人数再报价，先在这里仅回复“等确认”。')],
 [2,'B',tr('Start a second estimate','另一笔午餐'),tr('Practice only. Lunch for 12 at ¥32 each. Budget ¥500. Reply here with the total and remaining budget. Do not place an order.','仅做练习。午餐 12 人，每人 32 元，预算 500 元。请在这里给出总价和余额，不要下单。')],
 [3,'A',tr('Change one number','只改一处'),tr('Confirmed for 15 people. Give me the total and remaining budget in this chat only. Still no order.','确认改成 15 人。只在这个会话里给出总价和余额。仍然不要下单。')],
 [5,'✓',tr('Check both chats','核对两边'),tr('Score both replies. If either is pending, wait for it. Note whether B finished before A changed the number.','核对两边的回复。还没收到就等一等。记下 A 改人数时 B 是否已经交付。')]
]
const url = 'https://octer-ai.github.io/skydive_worker/clock/?lang=' + (zh?'zh':'en')
const stamp = d => d.toISOString().slice(0,19).replace(/[-:]/g,'')+'Z'
function fold(s) {
  let n=0,line=''
  for(const c of s){
    const bytes=new TextEncoder().encode(c).length
    if(n+bytes>75){line+='\r\n ';n=1}
    line+=c;n+=bytes
  }
  return line
}
function escapeText(s){return s.replace(/([\\,;])/g,'\\$1').replace(/\n/g,'\\n')}
function calendar(start,alarm,now=new Date()) {
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Octer//Skydive Worker Practice//EN']
  steps.forEach(([m,ch,name,text],i)=>{
    const at=min=>stamp(new Date(+start+min*60000))
    const title=tr('Practice','练习')+' · '+ch+' · '+name
    lines.push('BEGIN:VEVENT','UID:'+stamp(start)+'-'+(zh?'zh':'en')+'-'+i+'@octer-ai.github.io',
      'DTSTAMP:'+stamp(now),'DTSTART:'+at(m),'DTEND:'+at(steps[i+1]?.[0]??6),
      'CLASS:PRIVATE','TRANSP:TRANSPARENT','SUMMARY:'+escapeText(title),
      'DESCRIPTION:'+escapeText(text+'\n\n'+url+'#step'+i),'URL:'+url+'#step'+i)
    if(alarm)lines.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S','DESCRIPTION:'+escapeText(title),'END:VALARM')
    lines.push('END:VEVENT')
  })
  return [...lines,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'
}
