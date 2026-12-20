'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL,fileURLToPath}=require('node:url');
const {browser}=require('./deck.cjs'),assert=require('node:assert/strict');
async function test(){
 const b=await browser();
 try{
 for(const width of [390,1440]){
  const p=await b.newPage({offline:true,viewport:{width,height:900}});
  await p.goto(pathToFileURL(path.resolve(process.argv[2],'index.html')).href);
  await p.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})));
  const urls=await p.evaluate(()=>[...document.querySelectorAll('a,video,img')].flatMap(el=>el.poster?[el.src,el.poster]:[el.href||el.src]));
  for(const url of urls)assert(fs.existsSync(fileURLToPath(url)),url);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await p.locator('article').count(),13);
  await p.screenshot({path:'dist/gallery-'+width+'.jpg',quality:90});
  console.log(width,urls.length,'local references OK');await p.close()
 }
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
