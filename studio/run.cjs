'use strict';
const {browser}=require('../scripts/deck.cjs');
const {publish}=require('../core/project.cjs');
const {solar}=require('./solar.cjs');
const {economy,film}=require('./commission.cjs');
const {brand}=require('./brand.cjs');
const {phase}=require('./phase.cjs');
const routes={phase,economy,film,lab:solar,science:solar,eclipse:solar,poster:solar,launch:brand,print:brand,social:brand,'social-b':brand};
async function run(ids){
 const session=await browser();
 try{
  for(const id of (ids.length?ids:Object.keys(routes))){
   if(!Object.hasOwn(routes,id))throw Error('No recipe '+id);
   await publish(id,await routes[id](id),session)
  }
 }finally{await session.close()}
}
run(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1});
