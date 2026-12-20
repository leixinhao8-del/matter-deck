"""Reproduce the *renderer* probe after reviewing and placing upstream files.
Run from the repository root. Never downloads or installs third-party code.
"""
import json, hashlib, os, time, subprocess, statistics, tempfile, html, shutil
from pathlib import Path
from PIL import Image, ImageChops
from itertools import combinations

ROOT=Path(__file__).resolve().parent
LAB=Path(os.environ.get('MATTER_REVIEWED_TOOLS', ROOT.parent/'dist'/'research')).resolve()
SPECS={
 'epic':['OrRon_EpicInfographics/skills/epic-infographics/scripts/render.mjs'],
 'guizang':['op7418_guizang-social-card-skill/scripts/render.mjs','op7418_guizang-social-card-skill/scripts/gz-fonts.mjs'],
 'infocard':['shaom_infocard-skills/skills/editorial-card-screenshot/scripts/capture_card.sh'],
}
def sha(b):return hashlib.sha256(b).hexdigest()
def trusted():
    hashes=json.loads((ROOT/'reviewed.json').read_text())
    for files in SPECS.values():
        for f in files:
            if sha((LAB/f).read_bytes()) != hashes[f]:
                raise ValueError('Reviewer hash mismatch. Do not execute. '+f)
def slide(b):
    i=['science','business','cinema','culture','product'].index(b['id'])
    ink,paper=[['#102C52','#EDF3F5'],['#103B29','#FCF6EB'],['#FEF5DF','#2B1728'],['#EDD7BB','#30261B'],['#191A1A','#FFCE6A']][i]
    heading='Songti SC' if i==2 else 'PingFang SC'
    title,body=html.escape(b['title']),html.escape(b['body'])
    return f'''<!doctype html><html lang="zh-CN"><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'">
<style>*{{margin:0;box-sizing:border-box}}
.poster{{position:relative;width:1920px;height:1080px;color:{ink};background:{paper}}}
h1,p{{position:absolute;white-space:pre;font-weight:400}}
h1{{font-family:'{heading}',serif;left:105px;top:185px;width:1730px;height:169.6px;font-size:106px;line-height:1.6}}
p{{font-family:'PingFang SC',serif;left:110px;top:510px;width:1700px;height:192.24px;font-size:54px;line-height:1.78}}</style>
<section class="poster slide" id="result"><h1>{title}</h1><p>{body}</p></section></html>'''
def probe():
    trusted()
    output=Path(os.environ.get('MATTER_RESULT',LAB/'render-probe')).resolve()
    output.mkdir(parents=True,exist_ok=False)
    briefs=json.loads((ROOT/'briefs.json').read_text())
    results=[]
    commands={
     'epic':['node',SPECS['epic'][0],'brief.html','result.png','--preset','wide','--scale','1'],
     'guizang':['node',SPECS['guizang'][0],'brief.html','--no-embed','--out','.'],
     'infocard':['zsh','-f',SPECS['infocard'][0],'brief.html','result.png','16:9']}
    for i,b in enumerate(briefs):
        tools=list(SPECS);tools=tools[i%3:]+tools[:i%3]
        for tool in tools:
            folder=output/tool/b['id'];folder.mkdir(parents=True)
            inp=folder/'brief.html';inp.write_text(slide(b))
            with tempfile.TemporaryDirectory(dir=LAB) as d:
                isolated=Path(d)
                binary=Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
                wrapper=isolated/'chrome'
                wrapper.write_text(f'#!/bin/sh\nexec "{binary}" --user-data-dir="$HOME/chrome-profile" --no-first-run --disable-sync --disable-background-networking "$@"\n')
                wrapper.chmod(0o700)
                env={'PATH':os.environ['PATH'],'HOME':d,'TMPDIR':d,'LANG':'en_US.UTF-8','CHROME_BIN':str(wrapper),'PLAYWRIGHT_BROWSERS_PATH':os.environ.get('PLAYWRIGHT_BROWSERS_PATH',str(Path.home()/'Library/Caches/ms-playwright'))}
                cmd=[str(LAB/x) if x in SPECS[tool] else x for x in commands[tool]]
                t=time.perf_counter()
                try:r=subprocess.run(cmd,env=env,cwd=folder,capture_output=True,text=True,timeout=25)
                except subprocess.TimeoutExpired:
                    results.append({'brief':b['id'],'tool':tool,'status':'timeout'});continue
                dt=time.perf_counter()-t
                row={'brief':b['id'],'tool':tool,'elapsed_s':round(dt,3),'input_sha256':sha(inp.read_bytes()),'status':r.returncode}
                if r.returncode: print((r.stderr or r.stdout)[:500]);row['error']=(r.stderr or r.stdout).splitlines()[0][:100]
                png=folder/'result.png'
                if png.exists():
                    im=Image.open(png); row.update(size=list(im.size),bytes=png.stat().st_size,rgb_sha256=sha(im.convert('RGB').tobytes()))
                results.append(row);print(row['brief'],tool,row['status'],row.get('size'),row.get('elapsed_s'),flush=True)
        (output/'runs.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
    pair=[]
    for i,b in enumerate(briefs):
        for x,y in combinations(SPECS,2):
            files=[output/t/b['id']/'result.png' for t in (x,y)]
            if not all(f.exists() for f in files):continue
            a,c=[Image.open(f).convert('RGB') for f in files]
            if a.size!=c.size:continue
            diff=ImageChops.difference(a,c)
            peak=max(m for _,m in diff.getextrema())
            pair.append({'brief':b['id'],'a':x,'b':y,'max_rgb_delta':peak})
    (output/'pixel-checks.json').write_text(json.dumps(pair,indent=2)+'\n')
    for tool in SPECS:
        times=[r['elapsed_s'] for r in results if r['tool']==tool and r['status']==0]
        print(tool,len(times),statistics.median(times) if times else 'no valid runs')
if __name__=='__main__': probe()
