// Mirror desk.html attach(), workbench.py clean_name() and transport.py reply()
// at 8b45223. See the source links on the page. Only metadata is needed.
function checkAttachment({name, type, size}) {
  const MiB = 1024 * 1024
  const pic = /^image\/(png|jpeg|gif|webp)$/i.test(type)
  const original = name || 'attachment'
  const clean = Array.from(original.replace(/[\\/:,\u0000-\u001f\u202a-\u202e\u2066-\u2069]/gu, '_')
    .replace(/^[ .]+|[ .]+$/gu, '')).slice(-75).join('') || 'attachment'
  const stream = /\.(mov|mp4|mkv|avi|webm|opus|ogg)$/i.test(clean) && !/^\.[^.]+$/.test(clean)
  const attachment = size > 0 && size <= 30 * MiB
  const image = pic && size > 0 && size <= 10 * MiB
  const advice = !size ? 'empty' : !attachment ? 'over' : image ? 'either' :
    pic ? 'bigImage' : stream ? 'stream' : 'file'
  return {original, clean, size, image, attachment, advice, stream}
}
