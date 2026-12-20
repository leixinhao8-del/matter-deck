'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const norm=x=>Number.isFinite(x)&&x>=0&&x<=1;

// The browser's object-position is a fraction of the overhang, not a subject coordinate.
// Solve an interval per axis, then clip to the nearest allowable crop.
function frame(asset,w,h,fit='cover'){
 const {width:sw,height:sh,subject=[.5,.5],protect=[0,0,1,1]}=asset;
 if(![sw,sh,w,h].every(x=>Number.isFinite(x)&&x>0)||!['cover','contain'].includes(fit))
  throw Error('Positive source and frame dimensions and a valid fitting mode are required');
 if(!Array.isArray(subject)||subject.length!==2||!Array.isArray(protect)||protect.length!==4||
    ![...subject,...protect].every(norm)||protect[0]>=protect[2]||protect[1]>=protect[3])throw Error('Invalid subject or protected area');
 const full=reason=>({fit:'contain',focus:[.5,.5],crop:[0,0,1,1],reason,scale:Math.min(w/sw,h/sh)});
 if(fit==='contain')return full('Full view requested');
 const scale=Math.max(w/sw,h/sh),span=[Math.min(1,w/(sw*scale)),Math.min(1,h/(sh*scale))];
 const start=[],focus=[];
 for(let i=0;i<2;i++){
  const min=Math.max(0,protect[i+2]-span[i]),max=Math.min(1-span[i],protect[i]);
  if(min>max+1e-9)return full('Protected area would be clipped');
  start[i]=Math.min(max,Math.max(min,subject[i]-span[i]/2));
  focus[i]=(1-span[i]<1e-9)?.5:start[i]/(1-span[i]);
 }
 return {fit:'cover',focus,crop:[start[0],start[1],start[0]+span[0],start[1]+span[1]],scale,reason:'Protected area included'};
}
function select(list,{chronological=false}={}){
 const seen=new Map(),ids=new Set(),accepted=[],outtakes=[];
 for(const item of Array.from(list).sort((a,b)=>(a.order??Infinity)-(b.order??Infinity))){
  if(!item.id||ids.has(item.id))throw Error('Give each photo a distinct id');
  ids.add(item.id);
  if(item.keep===false)outtakes.push({id:item.id,reason:item.reason||'Not selected'});
  else if(item.sha256&&seen.has(item.sha256))outtakes.push({id:item.id,reason:'Exact copy of '+seen.get(item.sha256)});
  else {accepted.push(item);if(item.sha256)seen.set(item.sha256,item.id)}
 }
 if(chronological)accepted.sort((a,b)=>(a.date||'~').localeCompare(b.date||'~'));
 if(!accepted.length)throw Error('No photos selected');
 const hero=accepted.find(a=>a.hero)||accepted[0];
 return {hero:hero.id,sequence:accepted.map(a=>a.id),outtakes};
}
async function sample(src){
 const im=new Image();im.src=src;await im.decode();
 const c=document.createElement('canvas'); c.width=96;c.height=96;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,96,96);
 const pixels=ctx.getImageData(0,0,96,96).data;
 const bins=new Map();
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]<192)continue;
  const rgb=[pixels[i],pixels[i+1],pixels[i+2]],key=rgb.map(v=>v>>5).join('');
  const bucket=bins.get(key)||{n:0,v:[0,0,0]};
  bucket.n++;bucket.v=bucket.v.map((x,k)=>x+rgb[k]);bins.set(key,bucket);
 }
 const palette=Array.from(bins.values()).sort((a,b)=>b.n-a.n).slice(0,5).map(({v,n})=>'#'+v.map(x=>Math.round(x/n).toString(16).padStart(2,'0')).join(''));
 return {width:im.naturalWidth,height:im.naturalHeight,palette};
}
async function inventory(list,base,{sheet,chronological=false}={}){
 const {chromium}=require('playwright');
 const browserPath=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 const browser=await chromium.launch({headless:true,executablePath:fs.existsSync(browserPath)?browserPath:undefined,
  args:['--disable-background-networking','--disable-sync','--disable-gpu']});
 const baseDir=fs.realpathSync(base),items=[];
 try{
  const tab=await browser.newPage({viewport:{width:1260,height:800}});
  await tab.route('**/*',r=>r.abort());
  await tab.setContent('<body style="margin:0;background:#15181a;color:white;display:grid;grid-template-columns:repeat(3,420px);font:22px Arial"></body>');
  const inputs=new Set();
  for(const spec of list){
   const filename=fs.realpathSync(path.resolve(baseDir,spec.file)),ext=path.extname(filename).toLowerCase();
   if(!filename.startsWith(baseDir+path.sep)||!['.jpg','.jpeg','.png'].includes(ext))throw Error('Expected a local JPG or PNG under the project directory');
   inputs.add(filename);
   const bytes=fs.readFileSync(filename),sha256=hash(bytes);
   if(spec.sha256&&spec.sha256!==sha256)throw Error(spec.id+' source digest changed');
   const src='data:image/'+(ext==='.png'?'png':'jpeg')+';base64,'+bytes.toString('base64');
   const stats=await tab.evaluate(sample,src);
   items.push({...spec,...stats,sha256});
   if(sheet)await tab.evaluate(async({spec,src,stats})=>{
    const frame=document.createElement('div'),im=new Image();
    im.src=src;await im.decode();im.style.cssText='width:380px;height:328px;display:block;object-fit:contain;margin:0 0 16px';
    frame.style.cssText='padding:20px 20px 14px;';frame.append(im);
    const caption=document.createElement('div');
    caption.textContent=spec.id+'  ·  '+stats.width+' × '+stats.height+(spec.keep===false?'  /  out':'');
    frame.append(caption);document.body.append(frame);
   },{spec,src,stats});
  }
  if(sheet){
   if(path.extname(sheet).toLowerCase()!=='.png'||inputs.has(path.resolve(sheet)))throw Error('Invalid contact-sheet target');
   const data=await tab.screenshot({fullPage:true,type:'png'});
   fs.mkdirSync(path.dirname(sheet),{recursive:true});
   fs.writeFileSync(sheet,data,{flag:'wx'});
  }
  return {...select(items,{chronological}),items};
 }finally{await browser.close()}
}
function place(page,base,asset,box,fit='cover',opts={}){
 const plan=frame(asset,box[2],box[3],fit);
 page.image(...box,path.resolve(base,asset.file),asset.alt,plan.fit,{...opts,focus:plan.focus});
 return {id:asset.id,box,...plan};
}
// Equal adjacent leaves, no spine gap. A single shared viewport prevents
// independent recentering. Only use on photos reviewed for central details.
function spread(left,right,base,asset,fit='contain'){
 const {width:w,height:h}=left;
 if(left===right||w!==right.width||h!==right.height)throw Error('Expected two different equal leaves');
 const plan=frame(asset,2*w,h,fit);
 const flags={bleed:'Continuous image across two adjacent pages',focus:plan.focus};
 for(const [i,p] of [left,right].entries()){
  p.image(-i*w,0,2*w,h,path.resolve(base,asset.file),asset.alt,plan.fit,flags);
 }
 return {id:asset.id,seamX:(plan.crop[0]+plan.crop[2])/2,...plan};
}
module.exports={frame,select,inventory,place,spread};
if(require.main===module){
 const input=process.argv[2],dest=process.argv[3];
 if(!input||!dest)throw Error('Use node photo/index.cjs manifest.json fresh-output-directory');
 const list=JSON.parse(fs.readFileSync(input,'utf8'));
 inventory(list,path.dirname(path.resolve(input)),{sheet:path.join(dest,'contact.png'),chronological:process.argv.includes('--time')})
  .then(data=>{
   fs.writeFileSync(path.join(dest,'selection.json'),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
   console.log(data.sequence.join(' → '));
  }).catch(e=>{console.error(e.message);process.exitCode=1});
}
