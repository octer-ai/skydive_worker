// The Mac practice adapters provide synthetic events and an in-memory message transport.
const kit = '../native/kit/'
const cdn = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
async function boot(lang, challenge=false, rewind=false, round=0) {
  importScripts(cdn+'pyodide.js')
  const py = await loadPyodide({indexURL:cdn})
  const modules = ['workbench', 'schedules', 'transport', 'sky', 'try']
  py.FS.mkdir('/tmp/desk')
  await Promise.all([py.loadPackage('sqlite3'), ...modules.map(async name=>{
    const response = await fetch(kit+name+'.py')
    if (!response.ok) throw Error('Missing module '+name)
    py.FS.writeFile('/tmp/desk/'+name+'.py',await response.text())
  })])
  if(round){
    const response=await fetch('dispatch.py')
    if(!response.ok)throw Error('Missing print orders')
    py.FS.writeFile('/tmp/desk/dispatch.py',await response.text())
  }
  py.globals.set('round_id',round)
  if(challenge){
    const response=await fetch('eval/checks.py')
    if(!response.ok)throw Error('Missing checks')
    py.FS.writeFile('/tmp/desk/checks.py',await response.text())
  }
  if(rewind){
    const response=await fetch('rewind.py')
    if(!response.ok)throw Error('Missing practice checkpoint')
    py.FS.writeFile('/tmp/desk/rewind.py',await response.text())
  }
  py.globals.set('rewind_mode',rewind)
  py.globals.set('challenge',challenge)
  py.globals.set('lang',lang)
  return py.runPython(`
from pathlib import Path
import sys, importlib, json
root = Path('/tmp/desk')
sys.path.insert(0,str(root))
trial = importlib.import_module('try')
session = trial.Session(root,lang)
if round_id:
    from dispatch import Dispatch
    session = Dispatch(session, round_id)
if challenge:
    from checks import measure
if rewind_mode:
    from rewind import Rehearsal
    rehearsal = Rehearsal(session)

def run(data):
    request = json.loads(data)
    if rewind_mode and request['op'] == 'rewind':
        rehearsal.restore()
        return json.dumps(dict(ready=True, restored=True))
    packet = {'id': request['id']}
    try:
        packet['value'] = session.handle(request)
    except trial.Feedback as error:
        packet['error'] = str(error)
    if challenge and request['op'] in ('state', 'send', 'revise', 'journal_save', 'save_evolution'):
        packet['result'] = measure(session)
    return json.dumps(packet)
run
`)
}
let run
onmessage = async ({data})=>{
  try {
    if (!run) {
      run = await boot(data.lang, data.challenge, data.rewind, data.round)
      postMessage({ready:true})
    } else postMessage(JSON.parse(run(JSON.stringify(data))))
  } catch (err) {
    console.error(err.name)
    postMessage({failed:true})
  }
}
