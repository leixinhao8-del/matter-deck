'use strict';
// Frame numbers, not floating point seconds, decide every cut.
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const ident=/^[a-z][a-z0-9_-]*$/i;
const color=/^#[a-f0-9]{6}$/i;
const extensions=['png','jpeg','jpg','webp','svg'];
const engines=new Set(['text','rect','disk','line','image','curve']);
const programs={
  'matter-launch':['open','result','lab','deck','cards','poster','site','photo','subjects','brand','end'],
  'solar-motion':['question','angle','compare']
};
const params=['x','y','w','h','size','radius','angle','opacity','scale','reveal','progress','stroke','x2','y2','focusX','focusY'];

function validateLayer(l,duration,assets){
  assert(engines.has(l.type),'Invalid layer type');
  if(l.type==='text')assert(typeof l.text==='string'&&l.text.trim(),'Missing text');
  if(l.type==='image')assert(Object.hasOwn(assets,l.asset),'Undeclared image '+l.asset);
  if(l.type==='curve')assert(Array.isArray(l.points)&&l.points.length>1&&l.points.every(p=>p.length===2&&p.every(Number.isFinite)),'Expected coordinate pairs');
  if(l.type==='line')assert(Number.isFinite(l.x2)&&Number.isFinite(l.y2),'Line needs endpoints');
  if(l.color!==undefined)assert(color.test(l.color),'Invalid layer color');
  const {start=0,end=duration}=l;
  assert(Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&end>start&&end<=duration,'Invalid layer interval');
  let prior=-1;
  for(const key of [l,...(l.keys||[])]){
    for(const k of params)if(k in key)assert(Number.isFinite(key[k]),'Invalid '+k);
    if(key!==l){
      assert(Number.isInteger(key.frame)&&key.frame>=0&&key.frame>prior&&key.frame<duration,'Keyframes must be increasing and inside the shot');
      prior=key.frame;
      if(key.ease)assert(['linear','out','in','smooth','sine','hold','expo'].includes(key.ease),'Unknown easing function');
    }
  }
}
function compile(spec){
  assert(ident.test(spec.id||''),'Expected project id');
  assert(Number.isInteger(spec.fps)&&spec.fps>=1&&spec.fps<=60,'Expected integer fps in [1,60]');
  assert(Array.isArray(spec.scenes)&&spec.scenes.length>0,'No shots');
  const assets=spec.assets||{},seen=new Set();
  for(const [key,value] of Object.entries(assets)){
    assert(ident.test(key),'Invalid asset name');
    assert(typeof value==='string'&&extensions.includes(value.split('.').pop().toLowerCase()),'Use local image assets');
  }
  let frame=0;
  const scenes=spec.scenes.map(shot=>{
    assert(ident.test(shot.id||'')&&!seen.has(shot.id),'Missing or duplicate shot id');
    seen.add(shot.id);
    assert(Number.isInteger(shot.frames)&&shot.frames>=1,'Invalid shot length');
    assert(color.test(shot.bg),'Use a six-digit background');
    assert(shot.paint||shot.layers?.length,'Empty shot');
    if(shot.paint)assert(Object.hasOwn(programs,spec.engine)&&programs[spec.engine].includes(shot.paint),'Unknown animation program');
    if(shot.preview!==undefined)assert(shot.preview>=0&&shot.preview<=1&&Number.isFinite(shot.preview),'Invalid preview position');
    for(const layer of shot.layers||[]){
      validateLayer(layer,shot.frames,assets);
      if(layer.vertical)validateLayer({...layer,...layer.vertical},shot.frames,assets);
    }
    const start=frame;frame+=shot.frames;
    return {...shot,start,end:frame};
  });
  assert(frame<=spec.fps*300,'Split timelines over five minutes');
  if(spec.audio!==undefined)assert(spec.audio==='matter-score','Unknown audio source');
  if(spec.audio==='matter-score')assert(frame<=spec.fps*36,'The supplied score covers up to 36 seconds');
  return {...spec,scenes,frames:frame,duration:frame/spec.fps};
}
function locate(project,frame){
  assert(Number.isInteger(frame)&&frame>=0&&frame<project.frames,'Frame outside timeline');
  const shot=project.scenes.find(s=>frame<s.end);
  return {shot,local:frame-shot.start};
}
function srt(project){
  const stamp=f=>{
    const ms=Math.round(f*1000/project.fps);
    return [3600000,60000,1000].map((u,i)=>String(Math.floor(ms/u)%(i?60:24)).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0');
  };
  return project.scenes.filter(s=>s.caption).map((s,i)=>[i+1,stamp(s.start)+' --> '+stamp(s.end),s.caption,''].join('\n')).join('\n');
}
function loadAssets(project,dir,root){
  const images={},sources=[];
  root=fs.realpathSync(root);
  for(const [id,filename] of Object.entries(project.assets||{})){
    const src=fs.realpathSync(path.resolve(dir,filename)),rel=path.relative(root,src);
    assert(!rel.startsWith('..')&&!path.isAbsolute(rel),'Assets must be inside the project');
    const bytes=fs.readFileSync(src),ext=src.split('.').pop().toLowerCase();
    const mime=ext==='svg'?'svg+xml':ext==='jpg'?'jpeg':ext;
    images[id]='data:image/'+mime+';base64,'+bytes.toString('base64');
    sources.push({id,path:rel,sha256:hash(bytes)});
  }
  return {images,sources};
}
module.exports={compile,locate,srt,hash,loadAssets};
