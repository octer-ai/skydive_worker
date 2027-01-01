// Try 2028-01-30 or 2027-01-31 and run npm start again.
const example = '2027-01-30';
const ICAL = require('ical.js');
const { rrulestr } = require('rrule');
const expected = require('./worker.json');

function compare(start) {
  const dates = expected[start];
  if (!dates) throw Error('Choose one of: ' + Object.keys(expected).join(', '));
  const day = Number(start.slice(-2));
  const days = Array.from({length:day-27}, (_,i)=>28+i).join(',');
  const rule = 'FREQ=MONTHLY;COUNT=' + dates.length + ';BYMONTHDAY=' + days + ';BYSETPOS=-1';
  const iter = ICAL.Recur.fromString(rule).iterator(ICAL.Time.fromString(start));
  const js = rrulestr(rule, {dtstart:new Date(start+'T00:00:00Z')}).all();
  const rows = dates.map((date,i) => ({
    Worker:date, 'rrule 2.8.1':js[i].toISOString().slice(0,10),
    'ical.js 2.2.1':iter.next()?.toString()
  }));
  console.log(start, rule);
  console.table(rows);
  const mismatch = rows.findIndex(x => x.Worker !== x['ical.js 2.2.1']);
  console.log(mismatch === -1 ? 'All ical.js dates match.' : 'First ical.js difference at run ' + (mismatch+1));
  if (rows.some(x => x.Worker !== x['rrule 2.8.1'])) process.exitCode=1;
}
if (process.argv[2] === '--all') Object.keys(expected).forEach(compare);
else compare(process.argv[2] || example);
