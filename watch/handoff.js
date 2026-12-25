(() => {
  const panel = document.getElementById('handoff')
  const local = panel.lang === 'zh-CN'
  const say = (en,cn) => local ? cn : en
  const field = panel.querySelector('input')
  const result = panel.querySelector('output')
  const prompt = panel.querySelector('blockquote').textContent
  const copy = panel.querySelector('[data-copy]')
  const share = panel.querySelector('[data-share]')
  const note = panel.querySelector('[role=status]')
  const reveal = () => {
    if (location.hash === '#handoff') {
      panel.open = true
      panel.scrollIntoView({block:'start'})
    }
  }
  window.addEventListener('hashchange',reveal)
  reveal()
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      note.textContent = say('Copied. Choose your private test chat.','已复制，请核对测试私聊。')
    } catch { note.textContent = say('Select the request above to copy it.','请选中上方任务文字复制。') }
  }
  if (navigator.share && (!navigator.canShare || navigator.canShare({text:prompt}))) {
    share.hidden = false
    share.onclick = async () => {
      note.textContent = ''
      try { await navigator.share({text:prompt}) }
      catch (error) {
        if (error.name !== 'AbortError') note.textContent = say('Use Copy request instead.','请用复制任务按钮。')
      }
    }
  }
  field.onchange = async () => {
    const file = field.files[0]
    if (!file) return
    field.disabled = true
    result.textContent = say('Checking locally…','正在本机核对…')
    try {
      if (file.size > 30 * 1024 * 1024) {
        result.textContent = say('Too large to be this sample. Select the returned MOV.','文件过大，与样片不符。请选择收到的 MOV。')
        return
      }
      const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
      const hex = Array.from(new Uint8Array(hash), v=>v.toString(16).padStart(2,'0')).join('')
      const feedback = hex === panel.dataset.mov
        ? say('Exact MOV match. Check that you picked the returned copy and that it quotes your request.','MOV 与原件完全一致。请确认选的是收到的副本，并核对是否引用了原请求。')
        : hex === panel.dataset.mp4
        ? say('Same demo, different container. This is the MP4, not the requested MOV.','这是同一段演示的 MP4，和要求交付的 MOV 不符。')
        : say('Different bytes. Check the version, language and whether the file was converted.','文件内容不同。请核对版本、语言和是否发生过转码。')
      result.textContent = feedback + '  SHA-256  ' + hex
    } catch {
      result.textContent = say('Unable to read this file. Download it first and use an up-to-date browser over HTTPS.','读取失败。请先下载文件，再用新版浏览器通过 HTTPS 打开本页。')
    } finally { field.value=''; field.disabled=false }
  }
})()
