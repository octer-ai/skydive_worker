function grade(harbor, summit) {
  if (![harbor,summit].every(s => /^[0-9]{1,5}$/.test(s.trim()))) return 'missing'
  if (+harbor !== 49) return 'first'
  switch (+summit) {
    case 58: return 'match'
    case 49: return 'copied'
    case 52: return 'spares'
    case 54: return 'order'
    default: return 'other'
  }
}
if (typeof module !== 'undefined') module.exports = grade
