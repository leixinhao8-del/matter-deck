const test=require('node:test'),assert=require('node:assert/strict');
const {Page,canvas,grid,build,sizes}=require('../scripts/deck.cjs');
test('custom and print sizes, grid spans',()=>{
 assert.deepEqual(canvas('a4').print,[210,297]);
 assert.deepEqual(canvas('ig').width,1080);
 for(const [preset,[w,h]] of Object.entries(sizes))assert.equal(new Page('x','#111111',preset).height,h);
 assert.deepEqual(grid(canvas({width:1000,height:500}),4,20,30)(0,2),[30,460]);
 assert.throws(()=>canvas({width:-1}));
});
test('requires intentional bleed and sourced charts',()=>{
 const p=new Page('x','#111111','story');
 assert.throws(()=>p.shape(-1,0,300,300,'#123456'));
 p.shape(-1,0,300,300,'#123456',{bleed:'edge motif'});
 assert.throws(()=>p.chart(0,0,400,400,{labels:['a'],values:[1]}));
 assert.throws(()=>p.table(0,0,500,500,[['one'],['two',3]]));
 assert.throws(()=>p.image(0,0,1,1,'https://invalid','a'));
 assert.throws(()=>p.art(0,0,10,10,'<svg><script/></svg>','oops'));
});
test('mixed canvas, bad export and empty requests stop before writing',async()=>{
 const p=new Page('x','#111111','ig');
 await assert.rejects(build('dist/empty','x',[]));
 await assert.rejects(build('dist/empty','x',[p],['bogus']));
 await assert.rejects(build('dist/empty','x',[p,new Page('y','#111111')]));
});
