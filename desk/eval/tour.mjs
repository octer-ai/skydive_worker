// Exercise the guided handoff in both languages using the same Python engine as the demo.
// Supply the directory containing pyodide.js and the matching SQLite wheel.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import vm from 'node:vm'

const here=path.dirname(fileURLToPath(import.meta.url))
const runtime=path.resolve(process.argv[2])
const {default:pkg}=await import(pathToFileURL(path.join(runtime,'pyodide.js')))
const py=await pkg.loadPyodide({indexURL:runtime+path.sep})
const desk=path.dirname(here)
const ctx=vm.createContext({
  importScripts(){}, loadPyodide:async()=>py,
  fetch:resource=>({ok:true,text:()=>fs.readFileSync(path.join(desk,resource),'utf8')})
})
vm.runInContext(fs.readFileSync(path.join(desk,'engine.js'),'utf8'),ctx)
const read=name=>fs.readFileSync(path.join(desk,name+'.js'),'utf8')
for(const lang of ['zh','en'])for(const stop of [0,1,2,3,4,5]){
  const run=await ctx.boot(lang,true,false)
  const nodes={},el=id=>nodes[id]??={dataset:{},hidden:true,href:''}
  const timers=new Set()
  const win={document:{getElementById:el},change(){},showJournal(){}}
  let failed=false
  const page=vm.createContext({
    location:{search:'?tour=1&lang='+lang},URLSearchParams,
    document:{getElementById:el,querySelector:el,documentElement:{},addEventListener(){},removeEventListener(){}},
    matchMedia:()=>({matches:false}),clearTimeout:h=>timers.delete(h),
    setTimeout:f=>{timers.add(f);return f}
  })
  Object.assign(el('iframe'),{contentWindow:win,hasAttribute:()=>true,inert:true,focus(){}})
  vm.runInContext(read('tour')+'\n'+read('start'),page)
  const raw=(op,params={})=>{
    const r=JSON.parse(run(JSON.stringify({id:1,op,...params})))
    assert(!r.error,r.error)
    if(r.result)page.report(r.result)
    return r.value
  }
  win.rpc=raw
  const state=chat=>raw('state',{chat,count:50})
  win.refresh=()=>state('oc_Mia')
  win.refresh()
  page.guideDesk(win,()=>{failed=true})
  assert.equal(timers.size,1)
  for(let i=0;i<stop;i++){
    await el('forward').onclick()
    assert.equal(failed,false)
    if(i===2)assert.equal(timers.size,0)
  }
  const score=el('score').dataset
  assert.equal(score.flags,['00000','10000','10100','10100','11110','11111'][stop])
  const check=()=>['oc_Mia','oc_Ben'].map(chat=>state(chat).messages.filter(m=>m.own).length)
  const expected=[+(stop>=4),+(stop>=2)]
  assert.deepEqual(check(),expected)
  if(stop<5)el('take').onclick()
  assert.equal(el('iframe').inert,false)
  assert.equal(timers.size,0)
  await el('forward').onclick()
  assert.deepEqual(check(),expected)
  if(stop===3){
    raw('send',{chat:'oc_Mia',mid:'om_change',kind:'text',text:lang==='zh'?'周五':'Friday',key:'c'.repeat(32)})
    const t=raw('journal_list')[0]
    raw('journal_save',{task:t.id,body:t.body,version:t.version,done:true})
    raw('save_evolution',{body:lang==='zh'?'逐个会话核对最新日期。':'Check each chat for the latest date.',version:0})
    assert.equal(score.state,'pass')
    assert.deepEqual(check(),[1,1])
  }
  console.log(lang,stop,score.flags,'ok')
  py.runPython("import shutil; shutil.rmtree(root)")
}
