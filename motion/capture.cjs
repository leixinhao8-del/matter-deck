// Capture a genuine, self-contained local product page. Remote requests and downloads are disabled.
'use strict';
const {chromium}=require('playwright');
const {opts,privatePage}=require('./render.cjs');
const {hash}=require('./timeline.cjs');
const fs=require('node:fs'),path=require('node:path');
const SITE=path.resolve(__dirname,'../dist/studio/site/index.html');
const DIR=path.resolve(__dirname,'../dist/motion/capture');
async function capture(){
  const src=fs.readFileSync(SITE,'utf8');
  fs.mkdirSync(DIR,{recursive:true});
  const b=await chromium.launch(opts);
  const rec={source:'dist/studio/site/index.html',sha256:hash(src),operations:[]};
  try{
    for(const [tag,width,height] of [['land',1440,900],['port',480,850]]){
      const p=await privatePage(b,{width,height});
      p.setDefaultTimeout(6000);
      await p.setContent(src);
      await p.evaluate(()=>document.fonts.ready);
      await p.emulateMedia({reducedMotion:'reduce'});
      let prior=null;
      for(const [i,mode] of ['deck','social','poster'].entries()){
        const button=p.locator('button[data-mode="'+mode+'"]').first();
        await button.click();
        await p.evaluate(async()=>{
          await Promise.all([...document.images].filter(x=>x.currentSrc).map(x=>x.decode()));
          await new Promise(requestAnimationFrame);
        });
        await p.waitForTimeout(440);
        const file=tag+i+'.png';
        const bytes=await p.screenshot({path:path.join(DIR,file),animations:'disabled'});
        if(hash(bytes)===prior)throw Error('Expected visual state change for '+mode);
        prior=hash(bytes);
        const box=await button.boundingBox();
        rec.operations.push({tag,file,width,height,mode,label:await button.innerText(),box,sha256:prior});
      }
      await p.close();
    }
  }finally{await b.close()}
  fs.writeFileSync(path.join(DIR,'record.json'),JSON.stringify(rec,null,2));
  console.log('Captured '+rec.operations.length+' interactive states');
}
capture().catch(e=>{console.error(e.message);process.exitCode=1});
