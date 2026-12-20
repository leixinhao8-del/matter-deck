const test=require('node:test'),assert=require('node:assert/strict');
const {restore,impact}=require('../core/revise.cjs');
const {plan,sense}=require('../core/project.cjs');
const spec=require('../studio/solar.json');
const {solar}=require('../studio/solar.cjs');
const {economy}=require('../studio/commission.cjs');
test('protect the ledger and reject unsupported claims',()=>{
 const draft=structuredClone(spec);delete draft.facts[0].source;
 assert.deepEqual(sense(draft).missing,['sun']);
 assert.throws(()=>plan(draft,'science'),/Unverified/);
 draft.facts.push(draft.facts[0]);assert.throws(()=>sense(draft),/Claim/);
});
test('three different decisions required for art direction',()=>{
 const draft=structuredClone(spec);draft.directions[2].structure=draft.directions[0].structure;
 assert.throws(()=>plan(draft,'lab'),/3 different/)
});
test('trace changed evidence through independent narratives',()=>{
 const draft=structuredClone(spec);draft.facts[0].radius++;
 const result=impact(spec,draft);
 assert.equal(result.reviewDirection,true);
 assert.deepEqual(result.hits.map(x=>[x.target,x.page]),[['science',3],['eclipse',3]]);
 assert.notDeepEqual(solar('science').story.pages,solar('eclipse').story.pages)
});
test('round trip layout with embedded artwork and Office data',()=>{
 for(const {pages} of [economy('economy'),solar('science')]){
  const result=restore(JSON.parse(JSON.stringify(pages)));
  assert.deepEqual(result,pages)
 }
});
test('layouts cannot read a file from disk',()=>{
 const {pages}=solar('science');pages[0].items[0].src='local.jpg';
 assert.throws(()=>restore(pages),/Embedded/)
});
test('untrusted embedded SVG and numeric CSS attempts are rejected',()=>{
 const {pages}=solar('science');
 pages[0].items[0].src='data:image/svg+xml;base64,'+Buffer.from('<svg><script/></svg>').toString('base64');
 assert.throws(()=>restore(pages),/static SVG/);
 const report=economy('economy').pages;
 report[2].items.find(i=>i.kind==='chart').size='40px';
 assert.throws(()=>restore(report),/chart font/)
})
