const cdn = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
async function start() {
  importScripts(cdn+'pyodide.js')
  const py = await loadPyodide({indexURL:cdn})
  const root = '/tmp/repair/'
  py.FS.mkdirTree(root+'src')
  await Promise.all([py.loadPackage('sqlite3'), ...['judge','src/transport','src/workbench','src/schedules','src/case'].map(async file=>{
    const response=await fetch(file+'.py')
    if(!response.ok) throw Error(file)
    py.FS.writeFile(root+file+'.py',await response.text())
  })])
  return py.runPython("import sys; sys.path.insert(0, '/tmp/repair'); from judge import check; check")
}
let judge
onmessage=async ({data})=>{
  try {
    judge ??= await start()
    postMessage(JSON.parse(judge(data)))
  } catch(error) {
    console.error(error)
    postMessage({error:true})
  }
}
