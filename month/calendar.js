'use strict';
function preview(iso, count) {
  if (!/^20\d\d-\d\d-\d\d$/.test(iso) || ![3,6,12].includes(count)) return [];
  const [year, month, day] = iso.split('-').map(Number);
  const start = Date.UTC(year, month - 1, day);
  const key = time => new Date(time).toISOString().slice(0, 10);
  if (key(start) !== iso) return [];
  return Array.from({length:count}, (_, i) => {
    const max = new Date(Date.UTC(year, month+i, 0)).getUTCDate();
    const run = Date.UTC(year, month-1+i, Math.min(day, max));
    const control = start + i*30*86400000;
    return {date:key(run), control:key(control), diff:(run-control)/86400000, short:max<day};
  });
}
if (typeof module !== 'undefined') module.exports = preview;
