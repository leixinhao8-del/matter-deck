'use strict';
const {browser}=require('../scripts/deck.cjs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
async function test(){
 const b=await browser();
 try{
 for(const width of [1440,390,360]){
  const p=await b.newPage({offline:true,viewport:{width,height:width>500?900:844}});
  await p.goto(pathToFileURL('dist/studio/site/index.html').href);
  const requests=[];p.on('request',req=>{if(/^https?:/.test(req.url()))requests.push(req.url())});
  for(const [mode,count] of Object.entries({deck:5,social:5,poster:1,lab:3})){
   await p.click('[data-mode="'+mode+'"]');
   for(let i=0;i<count;i++){
    if(i)await p.click('#next');
    assert.equal(await p.innerText('#pager'),(i+1)+' / '+count);
    await p.evaluate(()=>document.querySelector('#display').decode());
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(!i&&mode==='deck')await p.screenshot({path:'dist/site-'+width+'.jpg'});
   }
   await p.click('#view');assert(await p.locator('dialog').isVisible());await p.keyboard.press('Escape');
  }
  for(const v of [90,100,108]){
   const delta=await p.evaluate(v=>{
    const el=document.querySelector('#size');el.value=v;el.dispatchEvent(new Event('input'));
    const a=document.querySelector('.sun').getBoundingClientRect(),m=document.querySelector('#moon').getBoundingClientRect();
    return [a.left+a.width/2-m.left-m.width/2,a.top+a.height/2-m.top-m.height/2,m.width/a.width*100-v]
   },v);
   assert(delta.every(x=>Math.abs(x)<.5),JSON.stringify(delta))
  }
  assert(!requests.length);await p.close();console.log('Offline viewer OK at width',width)
 }
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
