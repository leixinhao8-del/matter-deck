const test=require('node:test');
const assert=require('node:assert/strict');
const {Page,esc}=require('../scripts/deck.cjs');
const {seconds}=require('../scripts/transit.cjs');
test('catches a box outside the 16:9 canvas',()=>{
  const p=new Page('test','#112233');
  assert.throws(()=>p.text(1810,0,200,'x',40,'#112233'),/outside canvas/);
  assert.throws(()=>p.text(0,1000,500,'1\n2',48,'#112233'),/outside canvas/);
  assert.equal(p.items.length,0);
});
test('escapes a user caption',()=>assert.equal(esc('A & <B> "C"'),'A &amp; &lt;B&gt; &quot;C&quot;'));
test('keeps illustration and editable text distinct',()=>{
  const p=new Page('test','#112233').art(1,1,100,100,'<svg/>','drawing').text(101,1,300,'Hi',36,'#ffffff');
  assert.deepEqual(p.items.map(i=>i.kind),['image','text']);
  assert.equal(p.items[1].value,'Hi');
});
test('wait times are weighted by interval length',()=>{
  assert.equal(seconds([6,6]),180);
  assert.equal(seconds([2,10]),260);
});
