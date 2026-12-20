const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {frame,select}=require('./index.cjs');
test('archive pixels match their source hashes and public-domain records',()=>{
 for(const a of require('./rail.json')){
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,a.file))).digest('hex'),a.sha256);
  assert.ok(a.url.includes(a.id+'v.jpg')&&a.rightsURL.startsWith('https://commons.wikimedia.org/'));
 }
});
test('visible area follows rightmost detail at square aspect ratio',()=>{
 const asset={width:1600,height:800,subject:[.88,.4],protect:[.52,.2,.98,.8]};
 const out=frame(asset,400,400);
 assert.deepEqual(out.focus,[1,.5]);assert.deepEqual(out.crop,[.5,0,1,1]);
 assert.equal(frame(asset,200,400).fit,'contain');
});
test('missing protection data defaults to full view and invalid data fail closed',()=>{
 assert.equal(frame({width:10,height:30},90,60).fit,'contain');
 assert.throws(()=>frame({width:10,height:10,subject:[-1,2]},10,10));
 assert.throws(()=>frame({width:10,height:10,protect:[.1,.5,.2,.1]},10,10));
});
test('never clip an approved box, independent of aspect ratio',()=>{
 for(let k=1;k<=40;k++)for(let j=1;j<=20;j++){
  const a={width:40,height:k,subject:[.98,.1],protect:[.3,.1,.72,.66]};
  const {crop:c,focus}=frame(a,j,12);
  assert.ok(c[0]<=.300001&&c[1]<=.100001&&c[2]>=.719999&&c[3]>=.659999);
  assert.ok(focus.every(x=>x>=0&&x<=1));
 }
});
test('reject exact copies and preserve editorial order or sort by date',()=>{
 const a={id:'red',sha256:'aa',date:'2026-08',order:0},b={id:'green',sha256:'bb',date:'2026-07',hero:true};
 const list=[a,b,{...a,id:'duplicate'}];
 assert.deepEqual(select(list).sequence,['red','green']);
 assert.deepEqual(select(list,{chronological:true}).sequence,['green','red']);
 assert.equal(select(list).hero,'green');assert.equal(select(list).outtakes.length,1);
});
test('facing leaves share identical placement and retain one registered source',()=>{
 const {Page}=require('../scripts/deck.cjs');
 const {spread}=require('./index.cjs');
 const leaves=['L','R'].map(t=>new Page(t,'#FFFFFF',{width:512,height:788}));
 const plan=spread(...leaves,__dirname,{...require('./rail.json')[6],width:1024,height:788});
 const [a,b]=leaves.map(p=>p.items[0]);
 assert.equal(a.src,b.src);assert.equal(a.w,b.w);assert.equal(a.x-b.x,512);
 assert.equal(plan.seamX,.5);assert.deepEqual(plan.crop,[0,0,1,1]);
 assert.throws(()=>spread(leaves[0],leaves[0],__dirname,{}));
});
test('offline C exercise has 12 audible bars without clipping',()=>{
 const {exercise,bar,rate}=require('./listen.cjs'),{pattern}=require('./blues.cjs');
 assert.equal(pattern,'CCCCFFCCGFCC');
 const bytes=exercise(pattern);
 assert.equal(bytes.readUInt32LE(24),rate);
 assert.equal(bytes.length,rate*bar*12*2+44);
 for(let n=0;n<12;n++){
  let peak=0;
  for(let i=0;i<rate*bar;i++)peak=Math.max(peak,Math.abs(bytes.readInt16LE(44+(n*rate*bar+i)*2)));
  assert.ok(peak>2000&&peak<32767);
 }
});
