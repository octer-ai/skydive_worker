// MIT · Octer skydive_worker · Uses synthetic prompts only. No server or chat account.
import {getLlama, LlamaChatSession, QwenChatWrapper} from 'node-llama-cpp'
import {readFile, writeFile, stat} from 'node:fs/promises'
import {resolve} from 'node:path'

const [, , path, out] = process.argv
if (!out || !(await stat(path)).isFile()) throw Error('Usage: node run.mjs local-qwen3.gguf new-report.json')
const labels = ['A', 'B', 'AB', '-']
const swap = s => ({A:'B', B:'A', AB:'AB', '-':'-'})[s]
const rows = []
for (const lang of ['en','zh']) {
  const lines = await readFile(new URL(lang+'.jsonl', import.meta.url),'utf8')
  for (const line of lines.trim().split('\n')) {
    const {input, id, target, metadata:{pair}} = JSON.parse(line)
    const [rules, story] = input.split('\n')
    for (const flip of [false,true]) {
      const prompt = rules+'\n'+(flip ? story.replace(/\b[AB]\b/g,swap) : story)
      rows.push({lang,id,pair,flip,prompt,expected:flip ? swap(target) : target})
    }
  }
}
const llama = await getLlama({build:'never'})
try {
  const model = await llama.loadModel({modelPath:resolve(path)})
  const syntax = 'root ::= "A" | "B" | "AB" | "-"'
  const modes = {
    free:undefined,
    grammar:await llama.createGrammar({grammar:syntax}),
    letter:await llama.createGrammar({grammar:syntax.replace('"-"', '"N"')})
  }
  const context = await model.createContext({contextSize:1024, sequences:1})
  for (const row of rows) {
    for (const mode of Object.keys(modes)) {
      const session = new LlamaChatSession({
        contextSequence:context.getSequence(),
        chatWrapper:new QwenChatWrapper({variation:'3', thoughts:'discourage'})
      })
      try {
        const input = mode === 'letter' ? row.prompt.replace(' -', ' N') : row.prompt
        if (mode === 'letter' && row.prompt === input) throw Error('Missing label')
        const answer = await session.prompt(input,{
          temperature:0, seed:42, maxTokens:16, repeatPenalty:false,
          grammar:modes[mode]
        })
        row[mode] = answer.trim()
      } finally {
        session.dispose({disposeSequence:true})
      }
    }
  }
  const report = {node:process.version, backend:llama.gpu, release:llama.llamaCppRelease, syntax, rows}
  await writeFile(out,JSON.stringify(report,null,2)+'\n',{flag:'wx'})
  for (const mode of Object.keys(modes)) {
    const normalize = s => mode === 'letter' && s === 'N' ? '-' : s
    const valid = rows.filter(r=>labels.includes(normalize(r[mode])) && !(mode==='letter' && r[mode]==='-'))
    const hits = valid.filter(r=>normalize(r[mode])===r.expected)
    const pairs = hits.filter(r=>r.id.endsWith('0') && hits.some(s=>
      s.lang===r.lang && s.flip===r.flip && s.pair===r.pair && s.id.endsWith('1')))
    console.log(mode,valid.length+'/32 valid,',hits.length+'/32 correct,',pairs.length+'/16 complete pairs')
  }
} finally {
  await llama.dispose()
}
