// Keep the agent's throwaway Python runtime separate from the visitor's current replay.
;(async () => {
  const context = document.modelContext?.registerTool ? document.modelContext : navigator.modelContext
  if (!context?.registerTool) return
  let running = false
  const pattern = '^[abxdfrt]{1,16}$'
  await context.registerTool({
    name: 'replay_worker_queue',
    description: 'Test skydive_worker routing with two fictional requests, group A and private B. Returns each outcome, pending counts [A,B], and a replay link. Uses local Python and SQLite loaded from jsDelivr. No real delivery or chat access.',
    annotations: {readOnlyHint:true},
    inputSchema: {
      type: 'object', additionalProperties: false, required: ['events'],
      properties: {
        events: {type:'string', pattern, description:'1–16 codes in order. x: wrong chat, d: duplicate A, f: timeout A, r: recall A, t: reply to untagged note, a or b: simulated reply to A or B. Example: xdfrb.'}
      }
    },
    async execute(input) {
      const events = input?.events
      if (typeof events !== 'string' || !new RegExp(pattern).test(events) || Object.keys(input).length !== 1) {
        throw Error('Use only the events field with 1–16 letters from abxdfrt.')
      }
      if (running) throw Error('Wait for the current replay to finish.')
      const runner = new Worker('engine.js')
      running = true
      let timer
      try {
        const trace = await new Promise((resolve, reject) => {
          const fail = () => reject(Error('Local Python worker unavailable. Check CDN access or run worker.pyz offline.'))
          timer = setTimeout(fail, 45000)
          runner.onerror = runner.onmessageerror = fail
          runner.onmessage = ({data}) => Array.isArray(data) && data.length === events.length + 1 ? resolve(data) : fail()
          runner.postMessage(events)
        })
        return JSON.stringify({
          simulatedDelivery:true, queueOrder:['group A','private B'], trace,
          replay:'https://octer-ai.github.io/skydive_worker/lab/#'+events
        })
      } finally {
        clearTimeout(timer)
        runner.terminate()
        running = false
      }
    }
  })
})().catch(() => { /* Manual replay is independent of optional WebMCP support. */ })
