'use strict'
// Only score the two-line exercise. Avoid guessing currency, decimals or separators.
function readQuote({text, confidence}) {
  const m = text.trim().match(/^TOTAL[ \t]+([0-9]{1,4})\r?\nLEFT[ \t]+([0-9]{1,4})$/i)
  return m && Number.isFinite(confidence) && confidence >= 80 ? [+m[1], +m[2]] : null
}
function verdict(a,b) {
  if (!a || !b) return 'review'
  if ([a,b].some(([total,left]) => total+left !== 500)) return 'budget'
  if (a[0] === 384 && b[0] === 420) return 'swap'
  if (a[0] === 336 && b[0] === 480) return 'both'
  if (a[0] === 336) return 'stale'
  if (b[0] === 480) return 'crossed'
  return a[0] === 420 && b[0] === 384 ? 'match' : 'other'
}
if (typeof module !== 'undefined') module.exports={readQuote,verdict}
