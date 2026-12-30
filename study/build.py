"""From this folder: install genanki==0.13.1 and run python3 build.py."""
import json
from pathlib import Path
from html import escape
import genanki

repo='https://github.com/octer-ai/skydive_worker'
entries={e['number']:e for e in json.loads(Path('../contributions/entries.json').read_text())}
cards=json.loads(Path('questions.json').read_text())
assert len(set(r[0] for r in cards))==len(cards)==11
for cn in (False,True):
 def t(en,zh):return zh if cn else en
 lang=t('en','zh')
 title=t('Eleven decisions at the desk', '接手工作台，练习 11 个判断')
 intro=t('Eleven decisions based on community fixes and tests. Think through a handoff, then check it against the original contribution.','用 11 次社区贡献练习交接。先判断你会怎么处理，再看答案和原始提交。')
 file='Worker-'+lang
 model=genanki.Model(1813441012+cn,'Octer Worker '+lang,fields=[{'name':f} for f in ['Question','Answer','Source']],
 templates=[dict(name='Decision',qfmt='<small>OCTER / SKYDIVE_WORKER</small><p>{{Question}}</p>',afmt='{{FrontSide}}<hr id="answer"><p>{{Answer}}</p><small>{{Source}}</small>')],
 css='.card { font: 20px/1.55 sans-serif; text-align: left; padding: 1rem; max-width: 35em; margin: auto; }small { font-size: 14px; }hr { border: 0; border-top: 2px solid #56a88e; }')
 deck=genanki.Deck(1419145202+cn,'Octer skydive_worker::'+t('Team decisions','协作判断'))
 html=[];fields=['#separator:tab','#html:true']
 for i,(n,q,a,zq,za) in enumerate(cards):
  if cn:q,a=zq,za
  who=escape(entries[n]['handle'])
  source=f'<a href="{repo}/pull/{n}">{who} #{n}</a>'
  q,a=escape(q),escape(a)
  note=genanki.Note(model=model,fields=[q,a,source],guid=genanki.guid_for('octer-worker-decision',lang,n),tags=['octer_worker','pr_'+str(n)])
  deck.add_note(note)
  fields.append(q+'\t'+a+'<br><br>'+source)
  html.append(f'<article id="pr-{n}"><small>{i+1:02} / 11</small><h2>{q}</h2><details><summary>{t("Answer","答案")}</summary><p>{a}</p>{source}</details></article>')
 genanki.Package(deck).write_to_file(file+'.apkg')
 Path(file+'.txt').write_text('\n'.join(fields)+'\n')
 page=f'''<!doctype html>
<html lang="{t('en','zh-CN')}">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'">
<title>{title} | skydive_worker</title>
<meta name="description" content="{intro}">
<link rel="stylesheet" href="style.css"><script defer src="study.js"></script>
<nav><a href="{repo}">Octer / skydive_worker</a><a href="{t('zh.html','./')}">{t('中文','English')}</a></nav>
<h1>{title}</h1><p>{intro}</p>
<main>
<div id="status" role="status" tabindex="-1"></div>
{''.join(html)}
<div id="panel" hidden>
<button id="show">{t('Show answer','看答案')}</button>
<div id="choices" hidden><button id="again">{t('Again in 1 minute','再练 · 1 分钟后')}</button><button id="known">{t('Got it','答对了')}</button></div>
<p id="next"></p><small id="saveStatus">{t('Review dates stay in this browser, separately for each language. No sign-in.','复习进度只留在此浏览器，两种语言分开记录，无需登录。')}</small>
<div><button id="reset" hidden>{t('Reset this deck','重置这套题')}</button></div>
<div id="confirm" hidden><p>{t('Clear all local progress for this deck?','清空这套题的本地进度？')}</p>
<button id="restart">{t('Reset progress','确认重置')}</button> <button id="cancel">{t('Cancel','取消')}</button></div>
</div></main>
<section><h2>{t('Review on your own schedule','按自己的节奏复习')}</h2>
<p>{t('Open the deck in Anki to schedule these same 11 cards. Anki starts fresh and keeps its own progress. For text import, choose Basic and allow HTML. Pick one format.','在 Anki 中打开牌组，可按记忆情况安排这 11 道题的复习。进度与网页分开。也可以用文本版，导入时选基础题型并允许 HTML。两种格式选一种即可。')}</p>
<div class="row"><a download href="{file}.apkg" class="primary">{t('Anki deck','下载 Anki 牌组')} ↓</a><a download href="{file}.txt">{t('Tab-separated text','制表符文本')}</a>
<a href="https://docs.ankiweb.net/importing/packaged-decks.html">{t('Import guide','导入指南')}</a></div></section>
<footer><a href="../desk/?tour=1&amp;lang={lang}">{t('Take over a simulated desk','接手模拟工作台')}</a>
<a href="../contributions/{t('','zh.html')}">{t('Meet the contributors','查看贡献记录')}</a>
<a href="{repo}/tree/gh-pages/study">{t('Source','源码')}</a></footer>
</html>'''
 Path(t('index.html','zh.html')).write_text(page+'\n')
