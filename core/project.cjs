'use strict';
const {build,Page,color}=require('../scripts/deck.cjs');
const fs=require('node:fs'),path=require('node:path');
const save=(file,v)=>{
 if(fs.existsSync(file)&&fs.lstatSync(file).isSymbolicLink())throw Error('Refuse metadata symlink');
 fs.writeFileSync(file,JSON.stringify(v,null,2)+'\n')
};
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
function need(obj,fields){for(const k of fields)if(obj?.[k]==null||obj[k]==='')throw Error('Missing '+k)}
function sense({brief,facts,assets=[]}){
 need(brief,['goal','audience','situation','subject','constraints']);
 if(!['quick','studio','art'].includes(brief.mode))throw Error('Unknown depth');
 const ids=new Set(),ledger={},duplicates=[],missing=[];
 for(const f of facts){
  need(f,['id','type','claim']);
  if(!['fact','opinion','hypothesis','design','fiction'].includes(f.type)||ids.has(f.id)||Object.hasOwn(Object.prototype,f.id))throw Error('Claim '+f.id);
  if(f.type==='fact'&&!f.source)missing.push(f.id);
  if(Object.values(ledger).some(x=>x.claim===f.claim))duplicates.push(f.id);
  ids.add(f.id);ledger[f.id]=f
 }
 for(const a of assets)need(a,['id','source','rights']);
 return {...brief,assets,ledger,duplicates,missing,assumptions:facts.filter(f=>['hypothesis','fiction'].includes(f.type)).map(f=>f.id)}
}
function dna(project){
 const d=project.dna;
 need(d,['clue','evidence','palette','type','grid','motion','rationale']);
 for(const c of Object.values(d.palette))color(c);
 if(project.brief.mode==='art'){
  if(!Array.isArray(project.directions)||new Set(project.directions.map(a=>a.structure)).size<3)throw Error('Explore 3 different structures');
  for(const a of project.directions)need(a,['id','idea','structure','reference','palette','type','use','risk']);
  if(!project.directions.some(a=>a.id===d.decision))throw Error('Select a direction');
 }
 return {...d,method:'Art direction by author or model. Values are explicit inputs, not inferred by computer vision.'}
}
function narrative(p,brief,target){
 const t=p.targets[target];need(t,['mode','canvas','intent','beats']);
 if(!t.beats.length)throw Error('No beats');
 const pages=t.beats.map(([key,task,refs=[],link=''],index)=>{
  if(!key||!task)throw Error('Empty beat');
  for(const ref of refs)if(!Object.hasOwn(brief.ledger,ref)||brief.missing.includes(ref))throw Error('Unverified claim '+ref);
  return {key,task,refs,link,previous:t.beats[index-1]?.[0]||null}
 });
 if(new Set(pages.map(b=>b.key)).size!==pages.length)throw Error('Duplicate beat');
 return {mode:t.mode,canvas:t.canvas,intent:t.intent,pages}
}
function plan(p,target){
 const brief=sense(p),identity=dna(p),story=narrative(p,brief,target);
 for(const ref of identity.evidence)if(!Object.hasOwn(brief.ledger,ref))throw Error('Invalid DNA source '+ref);
 return {brief,dna:identity,story}
}
// Compose from a narrative, not by scaling finished pages. Hand-authored renderers
// have full access to the evidence and to the target context.
function compose(p,target,renderers){
 const state=plan(p,target),{brief,dna,story}=state;
 const pages=story.pages.map((beat,i)=>{
  const renderer=Object.hasOwn(renderers,beat.key)&&renderers[beat.key];if(typeof renderer!=='function')throw Error('Unknown drawing '+beat.key);
  const slide=new Page(beat.task,dna.palette.paper,story.canvas);
  const result=renderer(slide,{...state,beat,i,colors:dna.palette,facts:brief.ledger})||slide;
  if(!result.items.length)throw Error('Missing artwork');
  return result;
 });
 return {...state,pages}
}
async function publish(id,work,session,formats,root='dist/studio'){
 if(!/^[a-z0-9_-]+$/i.test(id))throw Error('Invalid export id');
 const dir=path.join(root,id), {brief,dna,story,pages}=work;
 const want=formats||['html','pdf','png','jpg','svg','overview',...(story.mode==='deck'?['pptx']:[])];
 const report=await build(path.join(dir,'book'),brief.subject+' · '+story.intent,pages,want,{session});
 for(const [k,v] of Object.entries({brief,'matter-dna':dna,narrative:story,'fact-registry':brief.ledger}))save(path.join(dir,k+'.json'),v);
 save(path.join(dir,'layout.json'),pages.map(({inputs,...s})=>s));
 return report
}
module.exports={sense,dna,narrative,plan,compose,publish,save,read};
