'use strict';
function compare(left, right) {
  function parse(text, side) {
    const map = new Map();
    if (text.length > 100000) throw {side, key:'size'};
    const lines = text.split(/\r\n?|\n/);
    for (const [i,raw] of lines.entries()) {
      const s = raw.trim();
      if (!s) continue;
      if (map.size >= 500) throw {side,key:'size'};
      const part = s.match(/^(?:[-*+]\s+)?(?:\[([ xX])\]\s+)?([\p{L}\p{N}#_.-]{1,64})[：:]\s*(.+)$/u);
      if (!part) throw {side,key:'format',line:i+1};
      const [,check,id,body] = part;
      if (map.has(id)) throw {side,key:'duplicate',line:i+1,id};
      map.set(id,(check===undefined ? '' : check===' ' ? '[ ] ' : '[x] ')+body.trim());
    }
    if (!map.size) throw {side,key:'empty'};
    return map;
  }
  const a = parse(left,0), b = parse(right,1);
  const rows = [];
  for (const id of new Set([...a.keys(),...b.keys()])) {
    const old=a.get(id), next=b.get(id);
    if (old===next) continue;
    rows.push({id, old, next, type: old===undefined?'add':next===undefined?'remove':'edit'});
  }
  return {a:a.size,b:b.size,rows};
}
if (typeof module !== 'undefined') module.exports=compare;
