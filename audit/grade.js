// MIT · Octer. Each attempt gets a fresh, time-limited SQLite Web Worker.
importScripts('vendor/sql-wasm.js')
const fixtures = [
  {key:'original',sql:'',want:[['S04','Mia'],['S05','Ben'],['S05','Mia']]},
  {key:'changes',sql:`
    UPDATE shifts SET pending = 1 WHERE id='S05';
    UPDATE shifts SET pending = 0 WHERE id='S03';
    UPDATE replies SET said='Friday' WHERE shift='S04';
    UPDATE replies SET said='Tuesday' WHERE shift='S07' AND room='Mia';
    UPDATE replies SET room='Kai' WHERE room='Mia';
    UPDATE briefs SET room='Kai' WHERE room='Mia';`,
    want:[['S04','Ben'],['S07','Kai']]},
  {key:'extra',sql:`
    DELETE FROM replies;
    DELETE FROM briefs;
    DELETE FROM shifts;
    INSERT INTO shifts VALUES ('X1',0),('X2',1),('X3',0);
    INSERT INTO briefs VALUES ('X1','A',1,'Mon',1),('X1','B',2,'Tue',0),
       ('X1','A',3,'Wed',0),('X2','B',1,'Wed',0),('X3','C',1,'Fri',0);
    INSERT INTO replies VALUES ('X1','A',4,'Wed'),('X1','B',5,'Mon'),
       ('X2','B',2,'Tue'),('X3','C',2,'Thu'),('X3','C',3,'Fri');`,
    want:[['X1','B'],['X3','C']]}
]
onmessage=async ({data:sql})=>{
  try{
    if(!/^\s*(select|with)\b/i.test(sql)) throw Error('SELECT / WITH')
    const [SQL,bytes]=await Promise.all([initSqlJs({locateFile:f=>'vendor/'+f}),
      fetch('inbox.db').then(r=>r.arrayBuffer())])
    const marks=[]
    let preview=[]
    for(const test of fixtures){
      const db=new SQL.Database(new Uint8Array(bytes))
      if(test.sql)db.run(test.sql)
      db.run('PRAGMA query_only=ON')
      const stmt=db.prepare(sql)
      const rows=[]
      while(stmt.step()){
        if(rows.length>=100)throw Error('Max 100 rows / 最多 100 行')
        const row=stmt.get()
        if(row.some(v=>typeof v==='object'&&v!==null||String(v).length>160)) throw Error('Only short values / 仅支持短文本')
        rows.push(row)
      }
      stmt.free()
      db.close()
      if(!marks.length)preview=rows
      const norm=values=>JSON.stringify(values.map(x=>JSON.stringify(x)).sort())
      const correct=norm(rows)===norm(test.want)
      marks.push(correct)
      if(!correct)break
    }
    postMessage({preview,marks})
  }catch(e){postMessage({error:String(e.message).slice(0,180)})}
}
