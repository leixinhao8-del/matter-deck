'use strict';
const fs=require('node:fs'), path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
function dep(name){
  const roots=[__dirname,process.cwd(),path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node')];
  return require(require.resolve(name,{paths:roots}));
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=x=>{if(!Number.isFinite(x))throw Error('Invalid coordinates');return x};
function color(c){if(!/^#[a-f\d]{6}$/i.test(c))throw Error('Use #RRGGBB');return c}
function file(src){
  const mime={'.jpg':'jpeg','.jpeg':'jpeg','.png':'png','.svg':'svg+xml'}[path.extname(src).toLowerCase()];
  if(!mime)throw Error('Use local JPG, PNG or SVG');
  return 'data:image/'+mime+';base64,'+fs.readFileSync(src).toString('base64');
}
class Page{
  constructor(title,bg){this.title=title;this.bg=color(bg);this.items=[]}
  put(o){const {x,y,w,h}=o;[x,y,w,h].forEach(num);
    if(w<=0||h<=0||x<0||y<0||x+w>1920.01||y+h>1080.01)throw Error(this.title+' / element outside canvas: '+JSON.stringify([x,y,w,h]));
    if(o.kind==='text'){
      const fallback={'Songti SC':'Noto Serif CJK SC','PingFang SC':'Noto Sans CJK SC','Baskerville':'Georgia','Helvetica Neue':'Arial'};
      const windows={'Songti SC':'SimSun','PingFang SC':'Microsoft YaHei','Baskerville':'Georgia','Helvetica Neue':'Arial'};
      const faces=process.platform==='win32'?windows:process.platform==='linux'?fallback:{};
      if(Object.hasOwn(faces,o.face))o.face=faces[o.face];
    }
    this.items.push(o);return this;
  }
  text(x,y,w,value,size,c,opts={}){
    const {face='Songti SC',align='left',leading=1.35,bold=false,italic=false}=opts;
    if(!['left','center','right'].includes(align)||!value.trim()||size<=0||leading<=0)throw Error('Invalid text properties');
    return this.put({kind:'text',x,y,w,h:value.split('\n').length*size*leading,size,value,c:color(c),leading,align,face,bold,italic});
  }
  art(x,y,w,h,svg,alt){
    return this.image(x,y,w,h,'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64'),alt);
  }
  image(x,y,w,h,src,alt,fit='contain'){
    if(!alt||!['cover','contain'].includes(fit))throw Error('Supply an image description and valid fitting mode');
    return this.put({kind:'image',x,y,w,h,src:src.startsWith('data:image/')?src:file(src),alt,fit})
  }
}
function mark(o){
  const pos='position:absolute;left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px;height:'+o.h+'px;';
  if(o.kind==='image')return '<img alt="'+esc(o.alt)+'" style="'+pos+'object-fit:'+o.fit+'" src="'+esc(o.src)+'">';
  const fmt='font-family:&quot;'+esc(o.face)+'&quot;,serif;font-weight:'+(o.bold?700:400)+';font-style:'+(o.italic?'italic':'normal')+';text-align:'+o.align+';font-size:'+o.size+'px;line-height:'+o.leading+';color:'+o.c;
  return '<div class="txt" style="'+pos+fmt+'">'+esc(o.value)+'</div>';
}
function doc(name,pages){
  const html=pages.map(p=>'<section style="background:'+p.bg+'">'+p.items.map(mark).join('')+'</section>').join('');
  const options=pages.map((p,i)=>'<option>'+(i+1)+'　'+esc(p.title)+'</option>').join('');
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}</title><style>
  *{box-sizing:border-box}body{margin:0;background:#232525;overflow:hidden}main{position:absolute;transform-origin:0 0}
  section{position:relative;width:1920px;height:1080px;display:none}section.on{display:block}
  .txt{white-space:pre}nav{position:fixed;bottom:6px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:8px;color:white;font:14px sans-serif}
  select,button{font:inherit;max-width:32vw;background:#343737;color:white;border:1px solid #686868;padding:6px;cursor:pointer}
  @page{size:1920px 1080px;margin:0}
  @media print{body{background:white;overflow:visible}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  main{position:static;transform:none!important}section{display:block;break-after:page}section:last-child{break-after:auto}nav{display:none}}
  </style><main>${html}</main><nav><button id="back">上一页</button><select aria-label="目录">${options}</select><output></output><button id="next">下一页</button><button id="full">全屏</button></nav>
  <script>
  const main=document.querySelector('main'),pages=Array.from(main.children),menu=document.querySelector('select'),e=id=>document.getElementById(id);let i=0;
  function show(n){i=Math.max(0,Math.min(pages.length-1,n));pages.forEach((p,j)=>p.classList.toggle('on',i===j));menu.selectedIndex=i;document.querySelector('output').textContent=(i+1)+' / '+pages.length}
  function fit(){const k=Math.min(innerWidth/1920,(innerHeight-46)/1080);main.style.transform='scale('+k+')';main.style.left=(innerWidth-k*1920)/2+'px';main.style.top=(innerHeight-46-k*1080)/2+'px'}
  e('back').onclick=()=>show(i-1);e('next').onclick=()=>show(i+1);menu.onchange=()=>{show(menu.selectedIndex);menu.blur()};
  e('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{e('full').textContent='全屏受限'}};
  addEventListener('resize',fit);addEventListener('keydown',ev=>{if(ev.target===menu)return;const k={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:pages.length-1};if(ev.key in k){show(k[ev.key]);ev.preventDefault()}});
  let x;main.ontouchstart=ev=>x=ev.touches[0].clientX;main.ontouchend=ev=>{let d=ev.changedTouches[0].clientX-x;if(Math.abs(d)>60)show(i-Math.sign(d))};
  fit();show(0);
  </script></html>`;
}
async function ppt(name,pages,browser,base){
  const PowerPoint=dep('pptxgenjs'),deck=new PowerPoint();deck.layout='LAYOUT_WIDE';deck.title=name;deck.author='';
  const isolate=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2});
  await isolate.route(/^https?:/,r=>r.abort());
  for(const p of pages){
    const slide=deck.addSlide();slide.background={color:p.bg.slice(1)};
    for(const o of p.items){
      const box={x:o.x/144,y:o.y/144,w:o.w/144,h:o.h/144};
      if(o.kind==='text'){
        slide.addText(o.value,{...box,fontSize:o.size/2,fontFace:o.face,color:o.c.slice(1),bold:o.bold,italic:o.italic,align:o.align,
          objectName:o.value.slice(0,30),margin:0,valign:'middle',wrap:false,paraSpaceAfter:0,paraSpaceBefore:0,lang:'zh-CN',lineSpacing:o.leading*o.size/2});
      }else{
        // Render only the illustration, with transparency. Text never enters this image.
        await isolate.setContent('<style>html,body{margin:0;background:transparent}</style>'+mark({...o,x:0,y:0}));
        await isolate.evaluate(()=>document.images[0].decode());
        const bytes=await isolate.locator('img').screenshot({omitBackground:true});
        slide.addImage({...box,data:'data:image/png;base64,'+bytes.toString('base64'),altText:o.alt,objectName:o.alt});
      }
    }
  }
  await isolate.close();await deck.writeFile({fileName:base+'.pptx'});
}
async function build(base,name,pages,formats=['html','pdf','pptx']){
  if(!pages.length)throw Error('No slides');
  base=path.resolve(base);fs.mkdirSync(path.dirname(base),{recursive:true});
  const draft=doc(name,pages);
  if(formats.includes('html'))fs.writeFileSync(base+'.html',draft);
  const chrome=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const b=await dep('playwright').chromium.launch({headless:true,executablePath:fs.existsSync(chrome)?chrome:undefined,args:['--disable-background-networking','--disable-sync','--disable-gpu']});
  try{
    const tab=await b.newPage({viewport:{width:1440,height:900}});await tab.route(/^https?:/,r=>r.abort());
    if(formats.includes('html'))await tab.goto(pathToFileURL(base+'.html').href);else await tab.setContent(draft);
    await tab.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode()))});
    let issues=[];
    for(const [i,p] of pages.entries()){
      if(i)await tab.keyboard.press('ArrowRight');
      const result=await tab.evaluate(()=>{
        const s=document.querySelector('.on'),texts=[...s.querySelectorAll('.txt')];
        const errors=texts.filter(t=>t.scrollWidth>t.clientWidth+2||t.scrollHeight>t.clientHeight+2).map(t=>'overflow '+[t.scrollWidth,t.clientWidth,t.scrollHeight,t.clientHeight].join('/')+' '+t.textContent.slice(0,32));
        for(const [i,a] of texts.entries())for(const b of texts.slice(i+1)){
          const r=a.getBoundingClientRect(),q=b.getBoundingClientRect();
          if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>2 && Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>2)errors.push('text overlap '+a.textContent.slice(0,18)+' / '+b.textContent.slice(0,18));
        }
        return {errors,index:Array.from(s.parentNode.children).indexOf(s)}
      });
      if(result.index!==i)throw Error('Navigation failed');
      issues.push(...result.errors.map(m=>(i+1)+' '+p.title+' '+m));
    }
    await tab.setViewportSize({width:860,height:580});await tab.keyboard.press('Home');
    await tab.selectOption('select',{index:pages.length-1});
    if(!await tab.locator('section').last().isVisible())throw Error('Menu failed');
    await tab.click('#back');await tab.click('#next');
    if(!await tab.locator('section').last().isVisible())throw Error('Buttons failed');
    if(issues.length)throw Error(issues.join('\n'));
    if(formats.includes('pdf'))await tab.pdf({path:base+'.pdf',printBackground:true,preferCSSPageSize:true});
    if(formats.includes('pptx'))await ppt(name,pages,b,base);
    console.log('Checked '+pages.length+' slides. Wrote '+formats.join(', ')+' at '+base);
  }finally{await b.close()}
}
module.exports={Page,build,esc};
