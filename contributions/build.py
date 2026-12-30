"""Run after render.swift to publish both versions of the gallery."""
from pathlib import Path
from html import escape
import json

here = Path(__file__).resolve().parent
repo = 'https://github.com/octer-ai/skydive_worker'
base = 'https://octer-ai.github.io/skydive_worker/contributions/'
entries = json.loads((here / 'entries.json').read_text())

for cn in (False, True):
    def t(en, zh):
        return zh if cn else en

    lang = t('en', 'zh-CN')
    title = t('Community contributions', '社区贡献')
    cards = []
    for item in entries:
        n = int(item['number'])
        handle = escape(item['handle'])
        label = escape(item[t('en','zh')])
        desc = escape(item[t('desc','detail')])
        pr = f'{repo}/pull/{n}'
        sha = item['sha']
        png = f"pr-{n}{t('', '-zh')}.png"
        assert (here / png).is_file()
        alt = f'{handle} · skydive_worker #{n} · {label}'
        md = f'[![{alt}]({base}{png})]({pr})'
        extra = ''
        if n == 25:
            extra = f'<p><a href="../study/{t("", "zh.html")}">{t("Practice this cutoff and ten other decisions", "试试这道截止时间题和另外十个判断")} →</a></p>'
        if n == 20:
            extra = f'<p><a href="../changes/{t("", "zh.html")}">{t("Compare two checklists locally", "在本地比对两版清单")} →</a></p>'
        if n == 18:
            extra = f'<p><a href="../trace/{t("", "zh.html")}">{t("See the 51st message in Perfetto", "在 Perfetto 中查看第 51 条消息")} →</a></p>'
        if n == 16:
            extra = f'<p><a href="../recall/{t("", "zh.html")}">{t("Trace four failures in one test", "跟读同一个测试的四次失败")} →</a></p>'
        if n == 14:
            extra = f'<p><a href="../bisect/{t("", "zh.html")}">{t("Try the two-commit Git exercise", "用 Git 找出两次提交")} →</a></p>'
        if n == 13:
            extra = f'<p><a href="../retry/{t("", "zh.html")}">{t("Compare two delivery receipts", "对比两种重试的回执")} →</a></p>'
        cards.append(f'''<article id="pr-{n}">
<a href="{pr}"><img width="1280" height="540" src="{png}" alt="{alt}"></a>
<section><h2>{label}</h2><p>{desc}</p>{extra}
<p><a href="{pr}">{handle} · #{n}</a> · <a href="{repo}/commit/{sha}">{sha[:7]}</a> · {item["date"]} UTC</p>
<div><button hidden>{t("Copy profile Markdown","复制主页 Markdown")}</button>
<a href="{png}" download>{t("Download PNG","下载 PNG")}</a></div>
<details><summary>{t('View Markdown','查看 Markdown')}</summary>
<textarea readonly aria-label="Markdown #{n}" rows="5">{md}</textarea></details>
<span role="status"></span></section></article>''')
    page = f'''<!doctype html>
<html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · skydive_worker</title>
<style>
body{{margin:auto;padding:4vw;max-width:1160px;background:#f5f6ef;color:#102d2d;font:16px/1.55 system-ui}}
nav,div{{display:flex;align-items:center;gap:16px;flex-wrap:wrap}}nav{{justify-content:space-between}}
h1{{font-size:clamp(30px,5vw,58px);line-height:1.12;letter-spacing:-.035em;margin:48px 0 14px}}
body>p{{max-width:69ch}}a,summary{{color:#08635a;text-underline-offset:3px}}summary{{cursor:pointer}}
main{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(425px,100%),1fr));gap:24px;margin:32px 0}}
article{{background:white;border:1px solid #daded4;border-radius:18px;overflow:hidden;min-width:0;scroll-margin:20px}}
article:target{{outline:3px solid #079579}}img{{width:100%;display:block;height:auto}}
section{{padding:4%}}h2{{margin:0;font-size:21px}}p{{margin:8px 0 16px;overflow-wrap:anywhere}}
button{{background:#10393a;color:white;padding:10px 14px;border:0;border-radius:8px;cursor:pointer;font:inherit}}
details{{margin-top:14px}}textarea{{box-sizing:border-box;width:100%;font-size:16px}}span{{color:#08635a}}
</style>
<nav><a href="{repo}">Octer / skydive_worker</a><a id="language" href="{t('zh.html','./')}">{t('中文','English')}</a></nav>
<h1>{title}</h1>
<p>{t('A selection of merged changes. Open a card to inspect the original pull request. To show your own contribution on GitHub, paste its Markdown into your profile README.', '这里收录了部分已合并的改动。点开卡片可查看原始 PR。想在 GitHub 展示自己的贡献，可以把对应的 Markdown 粘到个人主页 README。')}</p>
<a href="{repo}/blob/main/CONTRIBUTING.md">{t('Make your first contribution','首次参与指南')}</a> · <a href="../desk/{t('','?lang=zh')}">{t('Try the practice desk','试用模拟工作台')}</a>
<main>{''.join(cards)}</main>
<script>
const lang = document.querySelector('#language');
function localize() {{ lang.hash = location.hash }}
localize(); addEventListener('hashchange', localize);
for (const button of document.querySelectorAll('button')) {{
  button.hidden = false;
  button.onclick = async () => {{
    const box = button.closest('section'), text = box.querySelector('textarea'), msg = box.querySelector('[role=status]');
    try {{
      await navigator.clipboard.writeText(text.value);
      msg.textContent = '{t("Copied. Paste it into your profile README.","已复制，可粘贴到个人主页 README。")}';
    }} catch {{
      box.querySelector('details').open = true; text.focus(); text.select();
      msg.textContent = '{t("Copy the selected Markdown.","请手动复制选中的 Markdown。")}';
    }}
  }}
}}
</script></html>'''
    (here / t('index.html','zh.html')).write_text(page+'\n')
