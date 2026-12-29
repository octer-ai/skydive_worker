const diff=require('./diff.js'),assert=require('node:assert/strict');
const src='- [x] A: 12 seats\n- [ ] B: Slides';
assert.equal(diff(src,'- [ ] B: Slides\r\n- [X] A: 12 seats').rows.length,0);
assert.deepEqual(diff(src,'- [ ] B: Slides\n- [x] A: 18 seats').rows,[{id:'A',old:'[x] 12 seats',next:'[x] 18 seats',type:'edit'}]);
assert.equal(diff(src,src.replace('[ ]','[x]')).rows[0].id,'B');
assert.deepEqual(diff('会场：12\nB: x','B: x\n会场: 18').rows,[{id:'会场',old:'12',next:'18',type:'edit'}]);
assert.deepEqual(diff('A: a\nB: b','C: a\nB: b').rows.map(r=>r.type),['remove','add']);
assert.equal(diff('constructor: a','constructor: <b>literal</b>').rows[0].next,'<b>literal</b>');
for (const [bad,key] of [['a: 1\na: 2','duplicate'],['id:   ','format'],['','empty'],['a','format'],['a: '+'a'.repeat(100000),'size'],[Array.from({length:501},(_,i)=>i+': task').join('\n'),'size']]) {
 for(const side of [0,1]) assert.throws(()=>diff(...(side?[src,bad]:[bad,src])),e=>e.key===key&&e.side===side);
}
console.log('18 checks OK');
