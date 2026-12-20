"""Post-export audit. Run at repo root after building the sample books."""
from pathlib import Path
from zipfile import ZipFile
import json
import xml.etree.ElementTree as ET
import fitz
from PIL import Image,ImageChops,ImageStat
import re
root=Path('dist/studio')
report={}
for base in sorted(root.glob('*/book.pdf')):
    d=base.parent
    pages=json.loads((d/'layout.json').read_text())
    data=json.loads((d/'book-critique.json').read_text())
    pdf=fitz.open(base)
    assert len(pdf)==len(pages)==len(data['slides'])
    checks={'pages':len(pdf),'png_pdf_mae':[],'issues':data['passes'][-1]['issues']}
    assert not [i for i in checks['issues'] if i['level']=='must']
    for i,(page,design) in enumerate(zip(pdf,pages)):
        stem=f'{i+1:02}'+('-content' if i else '-cover')
        png=Image.open(d/(stem+'.png')).convert('RGB')
        assert list(png.size)==[design['width'],design['height']]
        assert Image.open(d/(stem+'.jpg')).size==png.size
        ET.parse(d/(stem+'.svg'))
        q=page.get_pixmap(matrix=fitz.Matrix(png.width/page.rect.width,png.height/page.rect.height))
        rendered=Image.frombytes('RGB',(q.width,q.height),q.samples).crop((0,0,*png.size))
        err=sum(ImageStat.Stat(ImageChops.difference(png,rendered)).mean)/3
        checks['png_pdf_mae'].append(round(err,3))
        if any(o['kind']=='text' for o in design['items']):assert page.get_text().strip(),(d,i)
    if (d/'book.pptx').exists():
        with ZipFile(d/'book.pptx') as arc:
            assert arc.testzip() is None
            assert len([n for n in arc.namelist() if re.fullmatch(r'ppt/slides/slide\d+.xml',n)])==len(pages)
            objects={}
            for i,design in enumerate(pages,1):
                tree=ET.fromstring(arc.read(f'ppt/slides/slide{i}.xml'))
                for k,tag in [('text','sp'),('image','pic'),('table','tbl'),('chart','chart')]:
                    count=len(tree.findall('.//{*}'+tag))
                    if tag=='sp':count=sum(1 for node in tree.findall('.//{*}sp') if node.find('.//{*}t') is not None)
                    assert count==sum(o['kind']==k for o in design['items']),(d,i,k,count)
                    objects[k]=objects.get(k,0)+count
            if d.name=='economy':
                chart=ET.fromstring(arc.read('ppt/charts/chart1.xml'))
                vals=[float(t.text) for t in chart.findall('.//{*}val/{*}numRef/{*}numCache/{*}pt/{*}v')]
                assert vals[::-1]==[9542,21608,33925,53359,98809],vals
                assert any(x.endswith('.xlsx') for x in arc.namelist())
            checks['native']=objects
            office=Path('dist/office-final-'+d.name+'/book.pdf')
            if office.exists():
                op=fitz.open(office)
                assert len(op)==len(pdf)
                checks['office_pages']=len(op)
    report[d.name]=checks
for key in ('paper','transit'):
    if Path('dist/baseline/'+key+'.pdf').exists():
        a,b=[fitz.open('dist/'+k+'/'+key+'.pdf') for k in ['baseline','regress']]
        assert len(a)==len(b)==4
        assert all(x.get_pixmap().samples==y.get_pixmap().samples for x,y in zip(a,b))
        print(key,'4/4 same PDF pixels')
print('books',len(report),'pages',sum(k['pages'] for k in report.values()))
print('max mean pixel error',max((max(x['png_pdf_mae']),k) for k,x in report.items()))
Path('dist/inspection.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
