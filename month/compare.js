'use strict';
// A small, deliberately restricted iCalendar preview, not an event importer.
function monthlyRule(text) {
  if (text.length > 131072 || /\0/.test(text)) return null;
  const lines = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'').trim().toUpperCase().split('\n');
  const containers = lines.filter(x=>/^(BEGIN|END):/.test(x));
  if (lines.some(x=>/^(METHOD|STATUS|EXDATE|EXRULE|RDATE|RECURRENCE-ID|TZID)[:;]/.test(x))) return null;
  if (containers.length) {
    const expect = ['BEGIN:VCALENDAR','BEGIN:VEVENT','END:VEVENT','END:VCALENDAR'];
    if (containers.join('|') !== expect.join('|') || lines[0]!==expect[0] || lines[lines.length-1]!==expect[3]) return null;
    const from=lines.indexOf(expect[1]), to=lines.indexOf(expect[2]);
    lines.splice(to); lines.splice(0,from+1);
  }
  const starts=lines.filter(s=>/^DTSTART[:;]/.test(s)), rules=lines.filter(s=>/^RRULE[:;]/.test(s));
  if (starts.length!==1 || rules.length!==1 ||
      lines.some(s=>/^(EXDATE|EXRULE|RDATE|RECURRENCE-ID|STATUS|TZID|METHOD)[:;]/.test(s))) return null;
  const date=starts[0].match(/^DTSTART;VALUE=DATE:(20\d\d)(\d\d)(\d\d)$/) ||
    starts[0].match(/^DTSTART(?:;VALUE=DATE-TIME)?:(20\d\d)(\d\d)(\d\d)T(?:[01]\d|2[0-3])[0-5]\d00$/);
  if (!date || !rules[0].startsWith('RRULE:')) return null;
  const start=date.slice(1,4).join('-');
  if(new Date(Date.UTC(+date[1],+date[2]-1,+date[3])).toISOString().slice(0,10)!==start) return null;
  const keys=new Set();
  let count=12;
  for(const part of rules[0].slice(6).split(';')) {
    const key=part.split('=')[0];
    if(keys.has(key)) return null;
    keys.add(key);
    if(part==='FREQ=MONTHLY' || part==='INTERVAL=1' || part==='BYMONTHDAY='+Number(date[3])) continue;
    if(!/^COUNT=[1-9]\d{0,8}$/.test(part)) return null;
    count=Math.min(+part.slice(6),12);
  }
  return keys.has('FREQ') ? {start,count} : null;
}
function compare(text, worker) {
  const rule=monthlyRule(text);
  if(!rule) return null;
  const {start,count}=rule;
  const [year,month,day]=start.split('-').map(Number);
  const byRule=[];
  for(let k=0;k<24 && byRule.length<count;k++){
    const d=new Date(Date.UTC(year,month-1+k,day));
    if(d.getUTCDate()===day) byRule.push(d.toISOString().slice(0,10));
  }
  return worker(start,12).slice(0,count).map((r,i)=>[r.date,byRule[i]]);
}
if(typeof module !== 'undefined') module.exports=compare;
