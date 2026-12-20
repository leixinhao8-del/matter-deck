'use strict';
const {browser}=require('./deck.cjs');
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
async function check(){
 const b=await browser();
 try{
  const root=path.resolve(process.argv[2]||'dist/motion');
  await Promise.all(['product','eclipse'].flatMap(key=>['landscape','portrait'].map(async dir=>{
   const p=await b.newPage({offline:true});
   const url=pathToFileURL(path.join(root,key,dir+'.mp4')).href;
   await p.goto(pathToFileURL(path.join(root,key,'landscape.json')).href,{waitUntil:'domcontentloaded'});
   const result=await p.evaluate(async url=>{
    const v=document.createElement('video');v.muted=true;document.body.replaceChildren(v);v.src=url;
    if(!v)throw Error('No video');
    v.muted=true;v.currentTime=0;
    const end=new Promise((resolve,reject)=>{
      v.onended=resolve;v.onerror=()=>reject(Error('Media error'));
      setTimeout(()=>reject(Error('Video timeout')),90000)
    });
    await v.play();await end;
    const q=v.getVideoPlaybackQuality();
    return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,ended:v.ended,total:q.totalVideoFrames,dropped:q.droppedVideoFrames}
   },url);
   assert(result.ended&&Math.abs(result.duration-(key==='product'?36:12))<.05);
   console.log(key,dir,JSON.stringify(result));await p.close()
  })));
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
