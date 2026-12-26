// Compare the live trial worker's JSON replies against the saved Python fixtures.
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
const run=await ctx.boot('en',true)
const call=(op,params={})=>JSON.parse(run(JSON.stringify({op,id:1,...params})))
const rows=fs.readFileSync(path.join(here,'results.csv'),'utf8').trim().split(/\r?\n/).slice(1)
for(const row of rows){
  const [lang,kind,pending,expected,outcome]=row.split(',')
  const zh=lang==='zh'
  const friday=zh?'周五':'Friday',thursday=zh?'周四':'Thursday'
  const rule=zh?'逐个会话核对最新日期。':'Check each chat for the latest date.'
  py.globals.set('lang',lang)
  py.runPython("import tempfile; session=trial.Session(Path(tempfile.mkdtemp()),lang)")
  const flags=()=>call('state').result
  assert.deepEqual(flags(),{flags:[false,false,false,false,false],failed:false})
  const send=(chat,mid,text,key)=>{const res=call('send',{kind:'text',key:key.repeat(32),chat,mid,text});assert(!res.error,res.error)}
  const b=()=>send('oc_Ben','om_b',kind==='swapped'?friday:thursday,'b')
  if(kind==='early')b()
  call('revise')
  if(kind==='reverse')b()
  send('oc_Mia',kind==='unbound'?'':'om_change',['swapped','stale'].includes(kind)?thursday:friday,'a')
  if(kind==='duplicate')send('oc_Mia','om_change',friday,'c')
  if(!['early','reverse','missing'].includes(kind))b()
  if(kind!=='unfinished')for(const task of call('journal_list').value)
    call('journal_save',{task:task.id,body:task.body,version:task.version,done:true})
  call('save_evolution',{version:0,body:kind==='wrong-memory'?'Wrong':rule})
  const unread=call('state').value.rooms.reduce((n,r)=>n+r.unread,0)
  const {flags:f,failed}=flags()
  const mask=f.map(Number).join('')
  const state=failed?'retry':mask==='11111'?'pass':'running'
  assert.deepEqual([String(unread),mask,state],[pending,expected,outcome],row)
}
console.log(rows.length,'Python and Pyodide cases match')
