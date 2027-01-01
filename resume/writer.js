// Synthetic interruption fixture. The page terminates this worker at the barrier.
self.onmessage = async ({data:{name, mode, notes}}) => {
  try {
    const parent = await navigator.storage.getDirectory()
    const root = await parent.getDirectoryHandle(name, {create:true})
    for (const key of Object.keys(notes)) await root.getDirectoryHandle(key, {create:true})
    async function write(key, text, file='note.txt') {
      const dir = await root.getDirectoryHandle(key)
      const entry = await dir.getFileHandle(file,{create:true})
      const stream = await entry.createWritable()
      await stream.write(text)
      await stream.close()
    }
    await write('A', notes.A)
    await write('B', notes.B)
    const journal = await root.getFileHandle('progress.json',{create:true})
    const stream = await journal.createWritable()
    await stream.write(JSON.stringify({done:['A','B'],inFlight:'C',queued:['D','E','F']}))
    await stream.close()
    if (mode !== 'before') await write('C', mode==='wrong' ? notes.B : mode==='blank' ? '' : notes.C)
    if (mode === 'duplicate') await write('C',notes.C,'copy.txt')
    if (mode === 'changed') await write('B','Newer manual edit.\n')
    self.postMessage('barrier')
  } catch {self.postMessage('failed')}
}
