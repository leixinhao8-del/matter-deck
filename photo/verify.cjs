'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {browser}=require('../scripts/deck.cjs');
async function verify(root='dist/studio'){
 const b=await browser();
 try{
  const p=await b.newPage({viewport:{width:375,height:812},offline:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  for(const [kind,total] of [['blues',5],['photo',6]]){
   const dir=path.resolve(root,kind),dest=path.join(dir,'review');
   fs.mkdirSync(dest,{recursive:true});
   await p.goto(pathToFileURL(path.join(dir,'book.html')).href);
   for(let i=1;i<=total;i++){
    if(i>1)await p.click('#next');
    const el=p.locator('section.on'),size=await el.boundingBox();
    assert.equal(await p.locator('output').innerText(),i+' / '+total);
    assert.deepEqual([size.width,size.height],[375,500]);
    await el.screenshot({path:path.join(dest,'phone-'+i+'.png')});
   }
   const covers=['01-cover.png','alternate/01-cover.png'].map(f=>fs.readFileSync(path.join(dir,f)).toString('base64'));
   await p.goto('about:blank');
   await p.setContent('<body style="margin:0;display:flex;gap:8px">'+covers.map(src=>'<img style="width:180px;height:240px" src="data:image/png;base64,'+src+'">').join(''));
   await p.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())));
   await p.screenshot({path:path.join(dest,'covers.png'),clip:{x:0,y:0,width:368,height:240}});
   console.log(kind,total,'slides at 375 CSS px, both covers at 180 CSS px');
  }
  const dir=path.resolve(root,'blues');
  await p.goto(pathToFileURL(path.join(dir,'listen.html')).href);
  await p.waitForFunction(()=>document.querySelector('audio').duration===30);
  await p.getByLabel('第9小节 G').click();
  await p.waitForFunction(()=>document.querySelector('audio').currentTime>20.1);
  assert.match(await p.locator('output').innerText(),/9 小节.*G 和弦/);
  await p.screenshot({path:path.join(dir,'review/listen.png')});
  await p.waitForFunction(()=>document.querySelector('output').textContent.includes('10 小节'));
  await p.evaluate(()=>document.querySelector('audio').pause());
  assert.equal(await p.locator('[aria-current=true]').getAttribute('aria-label'),'第10小节 F');
  assert.deepEqual(errors,[]);
  console.log('30s audio decoded, bar 9 click → G → F with cursor, no external requests');
 }finally{await b.close()}
}
verify(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1});
