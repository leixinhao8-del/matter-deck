'use strict';
// Rebuild known objects through the same public API. A layout cannot load local files.
const {Page}=require('./layout.cjs');
const {isDeepStrictEqual}=require('node:util');
function restore(raw){
 if(!Array.isArray(raw)||!raw.length)throw Error('Expected layout pages');
 return raw.map(({title,bg,width,height,safe,print,items,notes})=>{
  if(typeof title!=='string'||!items?.length)throw Error('Missing page content');
  const p=new Page(title,bg,{width,height,safe,preset:print?'a4':'deck'});
  for(const o of items){
   const {kind,x,y,w,h,c,size}=o;
   switch(kind){
    case 'text':p.text(x,y,w,o.value,size,c,o);break;
    case 'image':
     if(!o.src.startsWith('data:image/'))throw Error('Embedded images only');
     p.image(x,y,w,h,o.src,o.alt,o.fit,o);
     break;
    case 'table':p.table(x,y,w,h,o.rows,{...o,color:c});break;
    case 'chart':p.chart(x,y,w,h,o,{...o,color:c});break;
    case 'shape':p.shape(x,y,w,h,c,o);break;
    default:throw Error('Unknown layer '+kind)
   }
  }
  return p.speaker(notes||'')
 })
}
// A changed claim can affect more than one medium or even the visual premise.
function impact(before,after){
 const touched=new Set(),hits=[];
 const a=new Map(before.facts.map(o=>[o.id,o])),b=new Map(after.facts.map(o=>[o.id,o]));
 for(const id of new Set([...a.keys(),...b.keys()]))if(!isDeepStrictEqual(a.get(id),b.get(id)))touched.add(id);
 for(const [target,{beats}] of Object.entries(after.targets)){
  beats.forEach(([key,task,refs=[]],i)=>{
   const affected=refs.filter(id=>touched.has(id));
   if(affected.length)hits.push({target,page:i+1,key,task,affected})
  })
 }
 return {changed:[...touched],reviewDirection:after.dna.evidence.some(id=>touched.has(id)),hits}
}
module.exports={restore,impact};
