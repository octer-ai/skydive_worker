const cdn = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
let run
async function boot() {
  importScripts(cdn+'pyodide.js')
  const py = await loadPyodide({indexURL:cdn})
  const [pkg, archive] = await Promise.all([py.loadPackage('sqlite3'), fetch('worker.pyz')])
  if (!archive.ok) throw Error('Archive unavailable')
  py.FS.writeFile('/tmp/worker.pyz', new Uint8Array(await archive.arrayBuffer()))
  run = py.runPython("import sys, json\nsys.path.insert(0, '/tmp/worker.pyz')\nfrom replay import replay\nlambda seq: json.dumps(replay(seq))")
}
onmessage = async ({data}) => {
  try {
    if (!run) await boot()
    postMessage(JSON.parse(run(data)))
  } catch (error) {
    console.error(error)
    postMessage(null)
  }
}
