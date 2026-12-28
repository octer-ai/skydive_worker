// Check repeated restores, a corrected reply and a stable receipt in the trial worker.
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
for (const lang of ['zh','en']){
  if(lang==='en')py.runPython("rehearsal.before.close(); import shutil; shutil.rmtree(root)")
  const run=await ctx.boot(lang,true,true)
  const call=(op,params={})=>{
    const result=JSON.parse(run(JSON.stringify({op,id:1,...params})))
    assert(!result.error,result.error)
    return result
  }
  const snapshot=chat=>call('state',{chat,count:50})
  const ben=()=>snapshot('oc_Ben').value.messages.filter(x=>x.own).map(x=>[x.mid,x.text])
  const receipt=ben()
  assert.equal(receipt.length,1)
  assert.equal(receipt[0][1],lang==='zh'?'周四':'Thursday')
  assert.equal(snapshot('oc_Mia').result.failed,true)
  const send=text=>call('send',{mid:'om_change',chat:'oc_Mia',text,key:'m'.repeat(32),kind:'text'})
  const restore=()=>{
    assert.equal(call('rewind').restored,true)
    const s=snapshot('oc_Mia')
    assert.deepEqual(ben(),receipt)
    assert.deepEqual(s.result,{flags:[true,false,true,false,false],failed:false})
    assert.equal(s.value.messages.filter(m=>m.own).length,0)
    assert.equal(call('journal_list').value.length,1)
  }
  restore()
  send('Monday')
  assert.equal(snapshot('oc_Mia').result.failed,true)
  restore()
  send(lang==='zh'?'周五':'Friday')
  const task=call('journal_list').value[0]
  call('journal_save',{task:task.id,body:task.body,version:task.version,done:true})
  const rule=lang==='zh'?'逐个会话核对最新日期。':'Check each chat for the latest date.'
  call('save_evolution',{version:0,body:rule})
  assert.deepEqual(snapshot('oc_Mia').result,{flags:[true,true,true,true,true],failed:false})
  assert.deepEqual(ben(),receipt)
  restore()
  console.log(lang,'stale → rewind → wrong → rewind → pass → rewind, same Ben receipt')
}
