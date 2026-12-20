'use strict';
const fs=require('node:fs'),path=require('node:path');
const {mark,doc}=require('./browser.cjs');
const {preflight,reviewCopy}=require('./critic.cjs');
const {svgPage}=require('./visual.cjs');
const {writePresentation}=require('./office.cjs');
const suffix=i=>String(i+1).padStart(2,'0')+(i===0?'-cover':'-content');
const allowed=['png','jpg','html','svg','pdf','pptx','overview','zip'];
async function browser(){
 const chrome=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 return require('playwright').chromium.launch({headless:true,executablePath:fs.existsSync(chrome)?chrome:undefined,args:['--disable-background-networking','--disable-sync','--disable-gpu']})
}
async function build(base,name,original,formats=['html','pdf','pptx'],{scale=1,session=null}={}){
 if(!original.length||!formats.length||formats.some(f=>!allowed.includes(f)))throw Error('Missing pages or unsupported format');
 const {width,height}=original[0],pages=structuredClone(original),has=f=>formats.includes(f);
 if(pages.some(p=>p.width!==width||p.height!==height))throw Error('Build each size separately');
 if(!Number.isFinite(scale)||scale<=0||scale*Math.max(width,height)>16384)throw Error('Bad export scale');
 base=path.resolve(base);
 const dest=path.dirname(base),key=path.basename(base),inputs=new Set(pages.flatMap(p=>[...p.inputs]));
 fs.mkdirSync(dest,{recursive:true});
 const stage=fs.mkdtempSync(path.join(dest,'.matter-')),tmp=path.join(stage,key);
 const write=(file,value)=>fs.writeFileSync(path.join(stage,file),value);
 let b,tab;
 const report={title:name,canvas:[width,height],scale,formats,passes:[],slides:pages.map(p=>({title:p.title,items:p.items.map(x=>x.kind)}))};
 try{
  b=session||await browser();
  tab=await b.newPage({viewport:{width,height:height+46},deviceScaleFactor:scale});
  await tab.route(/^https?:/,r=>r.abort());
  let html;
  for(let pass=0;pass<2;pass++){
   html=doc(name,pages);
   await tab.goto('about:blank');await tab.setContent(html);
   const dims=await tab.evaluate(async()=>{
    await document.fonts.ready;
    return Promise.all([...document.images].map(async im=>{await im.decode();return [im.naturalWidth,im.naturalHeight]}))
   });
   let idx=0;for(const p of pages)for(const o of p.items)if(o.kind==='image')[o.nw,o.nh]=dims[idx++];
   const slim=pages.map(p=>({safe:p.safe,width,height,items:p.items.map(({src,...o})=>o)}));
   const check=await tab.evaluate(preflight,{pages:slim,pass});
   report.passes.push(check);
   if(!check.repairs.length){
    check.issues.push(...reviewCopy(pages));
    const failures=check.issues.filter(m=>m.level==='must');
    if(failures.length)throw Object.assign(Error(JSON.stringify(failures)),{report});
    break
   }
   for(const {i,j,value} of check.repairs){
    const o=pages[i].items[j];o.value=value;
    if(!o.maxLines||value.split('\n').length<=o.maxLines)o.h=value.split('\n').length*o.leading*o.size;
   }
  }
  if(has('html'))write(key+'.html',html);
  await tab.evaluate(()=>show(0));
  const thumbs=[];
  for(const [i,p] of pages.entries()){
   if(i)await tab.keyboard.press('ArrowRight');
   if(!await tab.locator('section').nth(i).isVisible())throw Error('Navigation failed');
   const filename=suffix(i);
   if(has('svg'))write(filename+'.svg',svgPage(p));
   if(has('png')||has('jpg')||has('overview')){
    const clip={x:0,y:0,width,height};
    if(has('png'))write(filename+'.png',await tab.screenshot({clip}));
    if(has('jpg')||has('overview')){
     const jpg=await tab.screenshot({clip,type:'jpeg',quality:92});
     if(has('jpg'))write(filename+'.jpg',jpg);
     if(has('overview'))thumbs.push(jpg.toString('base64'))
    }
   }
  }
  await tab.setViewportSize({width:860,height:580});
  await tab.keyboard.press('Home');
  if(!await tab.locator('section').first().isVisible())throw Error('Home failed');
  await tab.selectOption('select',{index:pages.length-1});
  if(!await tab.locator('section').last().isVisible())throw Error('Menu failed');
  await tab.click('#back');await tab.click('#next');
  if(!await tab.locator('section').last().isVisible())throw Error('Buttons failed');
  if(has('pdf'))await tab.pdf({path:tmp+'.pdf',printBackground:true,preferCSSPageSize:true});
  if(has('overview')){
   const cols=Math.min(pages.length,width>=height?2:3),w=width>=height?600:360,h=Math.round(w*height/width);
   await tab.setViewportSize({width:(w+12)*cols+12,height:Math.ceil(pages.length/cols)*(h+12)+12});
   await tab.setContent('<style>body{background:#dadbd9;margin:12px;display:grid;gap:12px;grid-template-columns:repeat('+cols+',1fr)}</style>'+thumbs.map(t=>'<img width="'+w+'" height="'+h+'" src="data:image/jpeg;base64,'+t+'">').join(''));
   await tab.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())));
   await tab.screenshot({path:tmp+'-overview.jpg',quality:90,scale:'css'})
  }
  if(has('pptx'))await writePresentation(require('pptxgenjs'),name,pages,b,tmp,mark);
  write(key+'-critique.json',JSON.stringify(report,null,2));
  if(has('zip')){
   const zip=new (require('jszip'))();
   for(const f of fs.readdirSync(stage))zip.file(f,fs.readFileSync(path.join(stage,f)));
   write(key+'.zip',await zip.generateAsync({type:'nodebuffer'}))
  }
  const files=fs.readdirSync(stage);
  for(const f of files){
   const target=path.join(dest,f);
   if(fs.existsSync(target)&&(fs.lstatSync(target).isSymbolicLink()||!fs.statSync(target).isFile()||inputs.has(fs.realpathSync(target))))throw Error('Protected input '+f);
  }
  for(const f of files)fs.renameSync(path.join(stage,f),path.join(dest,f));
  console.log('Checked '+pages.length+' pages, '+formats.join(', ')+' -> '+path.relative(process.cwd(),base));
  return report
 }finally{
  if(tab)await tab.close();if(b&&!session)await b.close();
  fs.rmSync(stage,{recursive:true,force:true});
 }
}
module.exports={build,browser,suffix};
