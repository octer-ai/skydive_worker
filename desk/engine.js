// The Mac practice adapters provide synthetic events and an in-memory message transport.
const kit = '../native/kit/'
const cdn = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
async function boot(lang) {
  importScripts(cdn+'pyodide.js')
  const py = await loadPyodide({indexURL:cdn})
  const modules = ['workbench', 'schedules', 'transport', 'sky', 'try']
  py.FS.mkdir('/tmp/desk')
  await Promise.all([py.loadPackage('sqlite3'), ...modules.map(async name=>{
    const response = await fetch(kit+name+'.py')
    if (!response.ok) throw Error('Missing module '+name)
    py.FS.writeFile('/tmp/desk/'+name+'.py',await response.text())
  })])
  py.globals.set('lang',lang)
  return py.runPython(`
from pathlib import Path
import sys, importlib, json
root = Path('/tmp/desk')
sys.path.insert(0,str(root))
trial = importlib.import_module('try')
session = trial.Session(root,lang)
def run(data):
    request = json.loads(data)
    packet = {'id': request['id']}
    try:
        packet['value'] = session.handle(request)
    except trial.Feedback as error:
        packet['error'] = str(error)
    return json.dumps(packet)
run
`)
}
let run
onmessage = async ({data})=>{
  try {
    if (!run) {
      run = await boot(data.lang)
      postMessage({ready:true})
    } else postMessage(JSON.parse(run(JSON.stringify(data))))
  } catch (err) {
    console.error(err.name)
    postMessage({failed:true})
  }
}
