"""Assemble a portable local review directory from the built, public examples."""
import sys,shutil,zipfile,json
from pathlib import Path
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=False)
static=Path('dist/studio')
shutil.copytree(static,out/'studio',ignore=shutil.ignore_patterns('.DS_Store','.matter-*'))
for key in ['product','eclipse','capture','minute']:
    shutil.copytree(Path('dist/motion')/key,out/'motion'/key,ignore=shutil.ignore_patterns('*draft*','first-look*','*-preview.json','.DS_Store'))
for directory in ['docs','research','benchmarks','studio','photo','motion','references','scripts','tests','agents','core','examples']:
    shutil.copytree(directory,out/'matter-deck'/directory,ignore=shutil.ignore_patterns('.DS_Store','__pycache__','*.log'))
for path in ['README.md','README.en.md','CHANGELOG.md','SKILL.md','QUALITY_REPORT.md','RIGHTS.md','LICENSE','package.json','package-lock.json','.gitignore']:
    dest=out/'matter-deck'/path
    dest.parent.mkdir(exist_ok=True,parents=True)
    shutil.copyfile(path,dest)
books=[
 ('science','月亮怎么遮住太阳','课堂讲稿'),('eclipse','一张纸片的实验','手机自读'),('poster','一线之差','日食海报'),('lab','光路、时间与纸片','三种试稿'),
 ('film','散场','导演提案'),('economy','两条收入线','统计研究'),('photo','入夜以前，灯已亮了','铁路档案'),('blues','听见第九小节','蓝调练习'),
 ('phase','错频','声学海报'),('launch','Matter Deck','产品提案'),('social','同一道题排三遍','发布组图'),('social-b','我删掉了什么','备选封面'),('print','六张纸','产品海报')]
body=''
for key,title,kind in books:
    d=out/'studio'/key
    n=len(json.loads((d/'layout.json').read_text()))
    links=[('book.pdf','PDF'),('book.pptx','PPTX'),('book-overview.jpg','总览'),('01-cover.png','首图'),('listen.html','试听'),('layout.json','排版源稿')]
    refs=''.join(f'<a href="studio/{key}/{uri}">{s}</a>' for uri,s in links if (d/uri).exists())
    body+=f'<article><a class="img" href="studio/{key}/book.html"><img loading="lazy" alt="{title}" src="studio/{key}/01-cover.jpg"></a><small>{kind}　/　{n} 页</small><h3><a href="studio/{key}/book.html">{title}</a></h3><nav>{refs}</nav></article>'
videos=''
for key,title in [('product','Matter Deck　·　36 秒'),('eclipse','日食　·　12 秒')]:
    videos+=f'<div><video preload="metadata" poster="motion/{key}/landscape-frames/'+('10-identity' if key=='product' else '01-question')+f'.png" controls playsinline src="motion/{key}/landscape.mp4"></video><h3>{title}</h3><nav><a href="motion/{key}/portrait.mp4">竖版影片</a><a href="motion/{key}/landscape.mp4">横版影片</a><a href="motion/{key}/landscape-preview.png">分镜</a><a href="motion/{key}/captions.srt">字幕</a></nav></div>'
page='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Matter Deck · Skill 示例</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#151815;background:#f5f4ed;font:17px "Helvetica Neue",Arial,"PingFang SC",sans-serif}
main,section,header,footer{padding:4vw 5vw}header{background:#f9ff54;display:flex;justify-content:space-between;align-items:center}header img{width:12vw}h1{letter-spacing:-.06em;font-size:clamp(54px,9vw,180px);line-height:1;margin:0}p{font-size:clamp(19px,2.1vw,44px);margin:.6em 0}section{background:#151815;color:#f5f4ed}a{color:inherit;text-decoration-thickness:1px;text-underline-offset:.3em}a:hover{color:#b23912}section a{color:#f9ff54}nav{display:flex;flex-wrap:wrap;gap:16px;font-size:15px;line-height:1.6}video{display:block;width:100%;aspect-ratio:16/9}section,.shelf{display:grid;grid-template-columns:1fr 1fr;gap:4vw}h2{font-size:clamp(28px,4vw,72px);margin:0 0 .7em;letter-spacing:-.04em}h3{font-size:clamp(23px,2vw,36px);margin:.35em 0}h3 a{text-decoration:none}
.shelf{grid-template-columns:repeat(3,minmax(0,1fr));gap:52px 2vw}.img{display:flex;align-items:center;justify-content:center;aspect-ratio:1.25;background:#deded6;margin-bottom:20px}.img img{height:88%;width:88%;object-fit:contain}
footer{background:#f9ff54}small{opacity:.78}header nav{margin-top:25px} @media(max-width:900px){.shelf{grid-template-columns:1fr 1fr}} @media(max-width:640px){section,.shelf{grid-template-columns:1fr;gap:36px}main,section,header,footer{padding:32px 5vw}header img{display:none}}
</style><header><div><h1>Matter Deck</h1><p>给 Codex 一份资料，看看能做成什么。</p><nav><a href="matter-deck/examples/transit.html">等车演示</a><a href="matter-deck/examples/paper.html">折纸演示</a><a href="studio/site/index.html">试一试日食交互页 ↗</a><a href="#work">浏览新增案例</a><a href="studio/blues/listen.html">试听蓝调和弦练习（30 秒）</a></nav></div><img src="studio/identity/mark.svg" alt=""></header><section>'''+videos+'''</section><main id="work"><h2>从同一个问题开始。</h2><div class="shelf">'''+body+'''</div></main><footer><nav><a href="studio/identity/banner/01-cover.png">Banner</a><a href="studio/identity/word/01-cover.svg">字标</a><a href="studio/identity/modules/01-cover.png">产品家族</a><a href="matter-deck/docs/social.md">小红书草稿</a><a href="matter-deck/README.md">安装说明</a><a href="matter-deck/research/COMPETITIVE_ANALYSIS.md">竞品研究</a><a href="matter-deck/benchmarks/README.md">五题实测</a><a href="matter-deck/QUALITY_REPORT.md">验收说明</a><a href="matter-deck/RIGHTS.md">作品权利</a></nav><br><small>本地案例　/　摄影 Jack Delano · Library of Congress　/　天文资料 NASA　/　统计资料 国家统计局</small></footer></html>'''
(out/'index.html').write_text(page)
with zipfile.ZipFile(out/'Matter-Deck-XHS.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted((out/'studio/social').glob('??-*.png')):z.write(p,'A/'+p.name)
    for p in ['studio/social-b/01-cover.png','docs/social.md','motion/product/portrait.mp4','motion/product/captions.srt','RIGHTS.md']:
        z.write(Path(p) if p in ['docs/social.md','RIGHTS.md'] else out/p,'B/01-cover.png' if 'social-b' in p else Path(p).name)
