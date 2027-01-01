'use strict';

// Build a preview from calculated dates only. No source calendar metadata is copied.
function calendarFile(dates, chinese, now = new Date()) {
  if (!dates.length || dates.length > 12) throw new RangeError('Expected 1–12 dates');
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Octer//Worker date preview//EN'];
  for (const [i, day] of dates.entries()) {
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || new Date(day).toISOString().slice(0,10) !== day ||
        (i && dates[i-1] >= day)) throw new RangeError('Expected ordered dates');
    const key = day.replace(/-/g, '');
    const title = chinese ? '工作台月报预览' : 'Worker monthly preview';
    lines.push('BEGIN:VEVENT', 'UID:preview-' + dates[0] + '-' + key + '@octer.ai',
      'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + key,
      'SUMMARY:' + title + ' ' + (i + 1) + '/' + dates.length,
      'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  return lines.concat('END:VCALENDAR','').join('\r\n');
}

function downloadPreview(dates) {
  const data = calendarFile(dates, document.documentElement.lang.startsWith('zh'));
  const link = document.createElement('a');
  link.download = 'worker-preview-' + dates[0] + '.ics';
  link.href = URL.createObjectURL(new Blob([data], {type:'text/calendar;charset=utf-8'}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

if (typeof module !== 'undefined') module.exports = calendarFile;
