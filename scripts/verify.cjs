'use strict';
const {Page,browser,build}=require('./deck.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zip=require('jszip');
async function verify(){
 const session=await browser(),dir='dist/check';
 try{
  for(const preset of ['a4','ig','square','story','social',{width:734,height:412}]){
   const p=new Page('验证','#fafafa',preset);
   p.text(45,30,p.width-90,'测试文字   /   Type',44,'#111111',{leading:1.55});
   p.text(46,148,304,'这段文字会自动测宽，在标点前保持可读。',30,'#222222',{leading:1.52,flow:true,maxLines:4});
   p.shape(450,183,128,128,'#eb3912',{rotate:17});
   const custom=typeof preset!=='string',scale=custom?2:1;
   const base=dir+'/'+(custom?'custom':preset)+'/test';
   const report=await build(base,'Test',[p],['png','jpg','svg','html','pdf','pptx','overview','zip'],{session,scale});
   assert.equal(report.passes.length,2);assert.equal(report.passes[0].repairs.length,1);
   const z=await zip.loadAsync(fs.readFileSync(base+'.zip'));
   const png=await z.file('01-cover.png').async('nodebuffer');
   assert.equal(png.readUInt32BE(16),p.width*scale);assert.equal(png.readUInt32BE(20),p.height*scale);
   const page=await session.newPage({offline:true,viewport:{width:390,height:844}});
   await page.goto(require('node:url').pathToFileURL(path.resolve(base+'.html')).href);
   assert.ok(await page.locator('section').first().isVisible());
   await page.goto(require('node:url').pathToFileURL(path.resolve(base,'../01-cover.svg')).href);
   assert.equal(await page.locator('parsererror').count(),0);
   await page.close()
  }
  const copy=new Page('展签','#FFFFFF').text(80,80,1530,'先听见脚步，再看见人。',64,'#111111',{leading:1.6});
  const reviewed=await build(dir+'/copy/test','展签',[copy],['html'],{session});
  assert.deepEqual(reviewed.passes.at(-1).issues.map(i=>[i.id,i.level]),[[[1,1],'suggest']]);
  assert(fs.readFileSync(dir+'/copy/test.html','utf8').includes(copy.items[0].value));
  const bad=new Page('fail','#000000').text(0,0,40,'中文排版溢出',80,'#FFFFFF');
  await assert.rejects(build(dir+'/failed','x',[bad],['html'],{session}),/overflow/);
  assert(!fs.existsSync(dir+'/failed.html'));
  const img=dir+'/custom/01-cover.png',before=fs.readFileSync(img);
  const src=new Page('原图','#FFFFFF').image(0,0,512,512,img,'焦点','cover',{focus:[1,.5]});
  await assert.rejects(build(dir+'/custom/test','x',[src],['png'],{session}),/Protected input/);
  assert.deepEqual(fs.readFileSync(img),before);
  console.log('Verified canvases, measured repair, offline HTML, 2x raster, SVG parsing, zip, rejection and input protection.');
 }finally{await session.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
