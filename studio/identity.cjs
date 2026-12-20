'use strict';
const {Page,build,browser}=require('../scripts/deck.cjs'),{T,latin,face}=require('./draw.cjs'),{mark}=require('./brand.cjs');
const fs=require('node:fs');
const K='#151815',Y='#F9FF54',B='#F5F4ED';
async function run(){
 const dir='dist/studio/identity',session=await browser();
 try{
 const banner=new Page('Matter Deck',Y,{width:1600,height:510});
 banner.art(1094,54,414,414,mark(K),'六道错开的纸缘');
 T(banner,56,30,1028,'Matter Deck',158,K,latin,{bold:true});
 T(banner,68,318,1010,'Design follows the subject.',66,K,latin);
 const word=new Page('Matter',B,{width:1280,height:320});
 word.art(40,54,210,210,mark(K),'六道错开的纸缘');T(word,299,15,972,'Matter Deck',151,K,latin,{bold:true});
 const modules=new Page('Family',K,'deck');
 for(const [i,[name,w,h,unit]] of [['Deck',220,124,'16 : 9'],['Social',152,202,'3 : 4'],['Photo',209,140,'3 : 2'],['Poster',130,184,'A4'],['Motion',110,196,'9 : 16']].entries()){
  const x=90+i*355;
  for(let j=0;j<6;j++){
   modules.shape(x+36+j*9,483-h/2-j*8,w,h,j===5?Y:B);
   modules.shape(x+41+j*9,488-h/2-j*8,w-10,h-10,K)
  }
  T(modules,x+36,677,307,name,60,Y,latin,{bold:true});
  T(modules,x+36,791,300,unit,35,B,latin)
 }
 T(modules,116,92,1610,'Matter Deck     /     Working formats',62,B,latin);
 for(const [key,obj] of Object.entries({banner,word,modules}))await build(dir+'/'+key+'/'+key,key,[obj],['svg','png','jpg'],{session});
 fs.writeFileSync(dir+'/mark.svg',mark(K))
 }finally{await session.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
