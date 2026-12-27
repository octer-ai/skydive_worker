"""Build only the pocket edition from the existing bilingual web exercise."""
from pathlib import Path
root=Path(__file__).resolve().parent
html=(root.parent/'index.html').read_text()
def change(old,new):
    global html
    assert html.count(old)==1,old
    html=html.replace(old,new)
change("img-src data: blob:;", "img-src 'self' data: blob:; manifest-src 'self'; worker-src 'self';")
change('href="llms.txt"', 'href="../llms.txt"')
change('href="media/mark.svg"', 'href="icon-192.png"')
change('rel="canonical" href="https://octer-ai.github.io/skydive_worker/"','rel="canonical" href="https://octer-ai.github.io/skydive_worker/pocket/"')
change('<title>Take a shift with skydive_worker · Octer</title>','''<title>skydive_worker · Pocket Shift</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="theme-color" content="#006d65">''')
change('</style>','''#share{width:min(440px,92vw);border:none;border-radius:18px;color:var(--ink);padding:22px}
#share::backdrop{background:#041e2e8c}#share p{margin:10px 0;line-height:1.6}
#share input{font-size:16px;border:1px solid #92b5ab;padding:9px;width:100%;margin:5px 0 12px}
#share button,.row button{min-height:40px}
#passButton{color:#006d65;background:#ddf3ed}
#more .row{flex-wrap:wrap}aside{overflow:auto}
@media(max-width:820px){header{justify-content:space-between}header h1{font-size:16px}header button{padding:6px 5px;min-height:40px}#passButton{order:5;width:100%;min-height:35px}#actions button,#memory button{min-height:44px}}
</style>''')
change('</header>', '''<button id="passButton"></button></header>
<dialog id="share" aria-labelledby="shareTitle">
<h2 id="shareTitle">Pocket Shift</h2><p id="shareHint"></p>
<input id="pass" readonly><div class="row"><button class="primary" id="shareLink"></button>
<button id="sendLink"></button><button class="push" id="close"></button></div>
<p id="copied" role="status"></p><p id="saveInfo"></p><a id="return" hidden></a>
</dialog>''')
html=html.replace('href="watch/', 'href="../watch/')
start=html.index(' const watch=node(')
end=html.index('\n}',start)
html=html[:start]+""" const video=node('a','',tr('Watch 30s ↗','30 秒实录 ↗'))
 video.href='https://octer-ai.github.io/skydive_worker/watch/'+tr('','zh/')
 links.append(video)
 $('more').replaceChildren(links,node('p','sub',tr('Simulated exercise. No AI or real messages. Project links require internet. Octer RSI is planned.','模拟演练，无 AI 或真实收发。项目链接需联网。计划接入 Octer RSI。')))
 updatePocket()"""+html[end:]
html=html[:html.index("if(params.get('start')==='memory')")]+(root/'session.js').read_text()+'</script>\n</html>\n'
(root/'index.html').write_text(html)
