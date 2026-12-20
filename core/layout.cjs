'use strict';
const fs=require('node:fs'),path=require('node:path');
const sizes={deck:[1920,1080],social:[1080,1440],ig:[1080,1350],square:[1080,1080],story:[1080,1920],a4:[1240,1754]};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const color=c=>{if(!/^#[a-f\d]{6}$/i.test(c))throw Error('Use #RRGGBB');return c};
function canvas(v={}){
 if(typeof v==='string')v={preset:v};
 const pair=sizes[v.preset||'deck'];
 if(!pair)throw Error('Unknown canvas');
 const {width=pair[0],height=pair[1],safe=0}=v;
 if(![width,height,safe].every(Number.isFinite)||Math.min(width,height)<=2*safe||safe<0||Math.max(width,height)>16384)throw Error('Bad canvas');
 return {width,height,safe,print:v.preset==='a4'?[210,297]:null};
}
function grid(p,count,gap=24,margin=p.safe){
 if(!Number.isInteger(count)||count<1||gap<0)throw Error('Bad grid');
 const step=(p.width-2*margin+gap)/count;
 if(step<=gap)throw Error('Columns too narrow');
 return (col,span=1)=>{if(col<0||span<1||col+span>count)throw Error('Bad span');return [margin+col*step,span*step-gap]};
}
function staticSVG(svg){
 if(!/<svg\b/i.test(svg)||/<(?:script|foreignObject)\b|<!DOCTYPE|\son\w+\s*=|(?:href\s*=\s*["']|url\(\s*["']?)\s*(?:https?:|file:|\/\/)/i.test(svg))throw Error('Expected self-contained static SVG');
}
function raster(src){
 if(src.startsWith('data:image/svg+xml;base64,'))staticSVG(Buffer.from(src.split(',')[1],'base64').toString('utf8'));
 if(/^data:image\/(png|jpeg|svg\+xml);base64,[a-z0-9+/=]+$/i.test(src))return src;
 const mime={'.jpg':'jpeg','.jpeg':'jpeg','.png':'png','.svg':'svg+xml'}[path.extname(src).toLowerCase()];
 if(!mime||/^(https?:|file:|data:)/i.test(src))throw Error('Use local JPG, PNG or SVG');
 const bytes=fs.readFileSync(src);if(mime==='svg+xml')staticSVG(bytes.toString('utf8'));
 return 'data:image/'+mime+';base64,'+bytes.toString('base64');
}
function font(f){
 const linux={'Songti SC':'Noto Serif CJK SC','PingFang SC':'Noto Sans CJK SC','Baskerville':'Georgia','Helvetica Neue':'Arial'};
 const windows={'Songti SC':'SimSun','PingFang SC':'Microsoft YaHei','Baskerville':'Georgia','Helvetica Neue':'Arial'};
 if(!/^[\p{L}\d _.-]+$/u.test(f))throw Error('Invalid font');
 const faces=process.platform==='win32'?windows:process.platform==='linux'?linux:{};
 return Object.hasOwn(faces,f)?faces[f]:f;
}
class Page{
 constructor(title,bg,opts={}){Object.assign(this,canvas(opts));this.title=title;this.bg=color(bg);this.items=[];this.notes='';this.inputs=new Set()}
 put(o,opts={}){
  const {x,y,w,h}=o,{bleed='',overlap='',rotate=0}=opts;
  if(![x,y,w,h,rotate].every(Number.isFinite)||w<=0||h<=0)throw Error('Invalid coordinates');
  if([bleed,overlap].some(x=>typeof x!=='string'))throw Error('Give a reason for a layout exception');
  if(!bleed&&(x<0||y<0||x+w>this.width+.01||y+h>this.height+.01))throw Error(this.title+' / element outside canvas: '+JSON.stringify([x,y,w,h]));
  if(x>=this.width||y>=this.height||x+w<=0||y+h<=0)throw Error('Off page');
  this.items.push({...o,bleed,overlap,rotate});return this
 }
 text(x,y,w,value,size,c,opts={}){
  const {face='Songti SC',align='left',leading=1.35,bold=false,italic=false,flow=false,maxLines=0}=opts;
  if(!Number.isFinite(size)||!Number.isFinite(leading)||!['left','center','right'].includes(align)||!value.trim()||size<=0||leading<=0||!Number.isInteger(maxLines)||maxLines<0)throw Error('Invalid text properties');
  return this.put({kind:'text',x,y,w,h:(flow&&maxLines?maxLines:value.split('\n').length)*size*leading,size,value,c:color(c),leading,align,face:font(face),bold,italic,flow,maxLines},opts)
 }
 art(x,y,w,h,svg,alt,opts={}){
  return this.image(x,y,w,h,'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64'),alt,'contain',opts)
 }
 image(x,y,w,h,src,alt,fit='contain',opts={}){
  const focus=opts.focus||[.5,.5];
  if(!alt||!['cover','contain'].includes(fit)||focus.length!==2||!focus.every(n=>Number.isFinite(n)&&n>=0&&n<=1))throw Error('Bad image description, fit or focus');
  if(!src.startsWith('data:'))this.inputs.add(fs.realpathSync(src));
  return this.put({kind:'image',x,y,w,h,src:raster(src),alt,fit,focus},opts)
 }
 shape(x,y,w,h,c,opts={}){
  const type=opts.type||'rect';if(!['rect','ellipse'].includes(type))throw Error('Shape type');
  return this.put({kind:'shape',type,x,y,w,h,c:color(c)},opts)
 }
 table(x,y,w,h,rows,opts={}){
  if(opts.size!==undefined&&(!Number.isFinite(opts.size)||opts.size<=0))throw Error('Bad table font size');
  if(!rows.length||!rows[0].length||rows.some(r=>r.length!==rows[0].length))throw Error('Ragged table');
  return this.put({kind:'table',rows:rows.map(r=>r.map(String)),x,y,w,h,c:color(opts.color||'#151815'),accent:color(opts.accent||'#e6e7e3'),size:opts.size||32,face:font(opts.face||'PingFang SC')},opts)
 }
 chart(x,y,w,h,data,opts={}){
  const {labels,values,unit,source}=data;
  if(opts.size!==undefined&&(!Number.isFinite(opts.size)||opts.size<=0))throw Error('Bad chart font size');
  if(!unit||!source||!Array.isArray(labels)||!labels.length||values.length!==labels.length||!values.every(v=>Number.isFinite(v)&&v>=0)||Math.max(...values)<=0)throw Error('Expected sourced positive series, labels and unit');
  return this.put({kind:'chart',x,y,w,h,labels:[...labels],values:[...values],source,unit,c:color(opts.color||'#151815'),accent:color(opts.accent||'#467D45'),size:opts.size||32,face:font(opts.face||'PingFang SC')},opts)
 }
 speaker(s){this.notes=String(s);return this}
}
module.exports={Page,canvas,grid,sizes,esc,color};
