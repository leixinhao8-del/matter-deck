/** Capture existing v1/v2 HTML with 46px reserved for the controls, at original size.
 * MATTER_RESULT must not exist. The original HTML is not modified. */
const {chromium}=require(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const {join,resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const subjects=require('./briefs.json');
async function capture(){
 const input=resolve(process.argv[2]||join(__dirname,'matter'));
 const output=process.env.MATTER_RESULT||join(__dirname,'../dist/research/capture');
 fs.mkdirSync(output);
 const browser=await chromium.launch();
 try {
   for(const version of ['v1','v2']){
     const page=await browser.newPage({viewport:{width:1920,height:1126},deviceScaleFactor:1});
     await page.route(/^https?:/,route=>route.abort());
     await page.goto(pathToFileURL(join(input,version+'.html')).href);
     await page.evaluate(()=>document.fonts.ready);
     fs.mkdirSync(join(output,version));
     for(const [i,{id,title,body}] of subjects.entries()){
       if (i) await page.keyboard.press('ArrowRight');
       const frame=page.locator('section.on'),box=await frame.boundingBox();
       if(box.width!==1920||box.height!==1080)throw Error('Different canvas');
       const texts=await frame.locator('.txt').allTextContents();
       if(texts.join('\n')!==[title,body].join('\n'))throw Error('Text drift');
       await frame.screenshot({path:join(output,version,id+'.png')});
     }
     await page.close();
   }
   console.log(browser.version());
 }finally{await browser.close()}
}
capture().catch(err=>{console.error(err);process.exitCode=1});
