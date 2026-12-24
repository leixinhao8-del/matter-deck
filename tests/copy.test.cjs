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
test('review sequences and vague referents without changing artwork',()=>{
 const pages=[page('没有碰过的地方'),page('从哪上车？'),page('等多久？'),page('要换乘吗？'),page('「没有碰过的地方」')];
 const copy=structuredClone(pages);
 assert.deepEqual(reviewCopy(pages).map(x=>x.id),[[1,1],[3,1]]);
 assert.deepEqual(pages,copy);
});
test('keep a meaningful question and a quotation, flag clusters and unsupported author reactions',()=>{
 const pages=[page('平均要等三分钟吗？','他说「能改吗？能换吗？」'),page('折纸','能改字吗？能换图吗？','我盯着看了一会儿。')];
 assert.deepEqual(reviewCopy(pages).map(x=>x.id),[[2,2],[2,3]]);
});

test('flag a dismissive ending across a soft line break without rewriting the slide',()=>{
 const pages=[page('等车这页，换个问法','这回你可以沿着红线，\n自己算一遍。'),page('改稿','这下总该看明白了吧？')];
 const original=structuredClone(pages);
 const issues=reviewCopy(pages);
 assert.deepEqual(issues.map(x=>[x.id,x.level]),[[[1,2],'suggest'],[[2,2],'suggest']]);
 assert(issues.every(x=>x.reason.includes('语气')));
 assert.deepEqual(pages,original);
});
test('retain neutral explanations, instructions, exercises and quoted examples',()=>{
 assert.deepEqual(reviewCopy([
  page('8:03 到站，哪班车先来？','8:03 到站，刚好错过了 8:02 的乙线。下一班要到 8:12 才来。'),
  page('练习','请先自己算一遍，再和同桌核对。','现在你可以选择自己喜欢的颜色。','现在你可以自己查看预览。'),
  page('折页','沿虚线对折。','先算出两班车的间隔。'),
  page('改稿记录','上次写的是「这回你可以沿着红线，自己算一遍。」','“这下总该看明白了吧？”')
 ]),[]);
});
