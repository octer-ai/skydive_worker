// Node companion to the static demo. Input is restricted to two local PNG files.
const path=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {createWorker,PSM}=require('tesseract.js')
const {readQuote,verdict}=require('./check')
function load(file) {
  const entry=fs.lstatSync(file)
  if(!entry.isFile() || entry.size>5242880) throw Error('Use a regular PNG file up to 5 MiB')
  const data=fs.readFileSync(file)
  if(data.length<33 || data.subarray(0,8).toString('hex')!=='89504e470d0a1a0a' ||
     data.toString('ascii',12,16)!=='IHDR' || data.readUInt32BE(16)*data.readUInt32BE(20)>5000000)
    throw Error('Use a PNG crop up to 5 megapixels')
  return data
}
async function main(args) {
  if(args.length!==0 && args.length!==2) throw Error('Usage: node verify.cjs [alice.png ben.png]')
  const langPath=path.resolve(__dirname,'node_modules/@tesseract.js-data/eng/4.0.0_best_int')
  const worker=await createWorker('eng',1,{langPath,cacheMethod:'none'})
  try {
    await worker.setParameters({tessedit_pageseg_mode:PSM.SINGLE_BLOCK})
    const scan=async file=>readQuote((await worker.recognize(load(file))).data)
    if(args.length===2) {
      const alice=await scan(args[0]),ben=await scan(args[1])
      const status=verdict(alice,ben)
      console.log(JSON.stringify({alice,ben,status}))
      process.exitCode=status==='match'?0:status==='review'?2:1
      return
    }
    const values={}
    for (const name of ['alice','ben','crossed','stale','bad-sum','missing'])
      values[name]=await scan(path.resolve(__dirname,'fixtures',name+'.png'))
    for(const [a,b,result] of [['alice','ben','match'],['alice','crossed','crossed'],
      ['stale','ben','stale'],['alice','missing','review'],['ben','alice','swap'],
      ['stale','crossed','both'],['alice','bad-sum','budget'],['alice','alice','other']]) {
      assert.equal(verdict(values[a],values[b]),result)
      console.log(a,b,result)
    }
    for(const text of ['TOTAL 4O0\nLEFT 80','TOTAL 420.00\nLEFT 80','TOTAL 420\nLEFT 80\nLEFT 80'])
      assert.equal(readQuote({text,confidence:99}),null)
    assert.equal(readQuote({text:'TOTAL 420\nLEFT 80',confidence:65}),null)
    console.log('8 paired checks and 4 parsing guards passed')
  } finally {await worker.terminate()}
}
main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=2})
