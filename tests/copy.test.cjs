const test=require('node:test'),assert=require('node:assert/strict');
const {reviewCopy}=require('../core/critic.cjs');
const page=(...values)=>({items:values.map((value,i)=>({kind:'text',value,size:i?32:72}))});

test('editorial hints are nonblocking and do not rewrite source text',()=>{
 const pages=[page('先听见脚步，\n再看见人。','有研究表明，这个做法有效。')];
 const original=structuredClone(pages);
 assert.deepEqual(reviewCopy(pages).map(x=>[x.id,x.level]),[[[1,1],'suggest'],[[1,2],'suggest']]);
 assert.deepEqual(pages,original);
});
test('ordinary instructions, quotations and concrete descriptions need no alert',()=>{
 assert.deepEqual(reviewCopy([page('折纸','先沿虚线折叠，再从中间剪开。'),page('雪后的调车场','“先听见脚步，再看见人。”'),page('青山郭外斜')]),[]);
});
test('repeated sentence openings are reviewed in context and use original layer indices',()=>{
 const p=page('从车站到河岸');
 p.items.unshift({kind:'image'});
 const pages=[page('从山脚到河边'),p,{items:[]},p];
 assert.deepEqual(reviewCopy(pages).map(x=>x.id),[[2,2]]);
});
