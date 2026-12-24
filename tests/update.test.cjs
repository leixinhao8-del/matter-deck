const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),p=require('node:path');
const {inspect,check,newer,apply,homeFor,validate}=require('../scripts/update.cjs');
const sha='a'.repeat(40),consent='v1.2.0@'+sha;
const api=async endpoint=>endpoint==='/releases/latest'?{tag_name:'v1.2.0',prerelease:false,draft:false}:{sha};
function write(root,name,text){fs.mkdirSync(p.dirname(p.join(root,name)),{recursive:true});fs.writeFileSync(p.join(root,name),text)}
function files(dir,v){
 const pkg={name:'matter-deck',version:v};
 write(dir,'package.json',JSON.stringify(pkg));write(dir,'SKILL.md','---\nname: matter-deck\n---\n');
 write(dir,'package-lock.json',JSON.stringify({...pkg,packages:{'':pkg}}));
 for(const name of ['core/critic.cjs','scripts/update.cjs','scripts/deck.cjs','references/editing.md'])write(dir,name,'');
}
function fixture(t){
 const root=fs.mkdtempSync(p.join(os.tmpdir(),'matter-check-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const dir=p.join(root,'skills','matter-deck'),state=p.join(root,'state');
 files(dir,'1.1.0');write(dir,'mine.txt','personal');
 return {dir,options:{state,api,fetchTree:stage=>files(stage,'1.2.0'),install:()=>{}}};
}
test('only stable strictly newer versions; no changes on a stale or draft release',async t=>{
 const {dir}=fixture(t);
 assert(newer('v1.10.0','1.9.10'));assert(!newer('v1.2.0-beta','1.1.0'));
 for(const [tag_name,draft,prerelease] of [['v1.0.0',false,false],['v1.1.0',false,false],['v2.0.0',true,false],['v2.0.0',false,true],['main',false,false]]){
  assert.notEqual((await inspect(dir,async()=>({tag_name,draft,prerelease}))).status,'available');
 }
 assert.throws(()=>homeFor(dir));
});
test('check does not install, daily cache and offline fallback, explicit check bypasses cache',async t=>{
 const {dir,options:o}=fixture(t);
 assert.equal((await check(dir,{...o,auto:true})).confirmation,consent);
 assert.equal((await check(dir,{...o,auto:true})).status,'cached');
 assert.equal((await check(dir,o)).status,'available');
 assert.equal((await check(dir,{...o,state:o.state+'-offline',auto:true,api:async()=>{throw Error('offline')}})).status,'unavailable');
 assert.deepEqual(fs.readdirSync(o.state),['last-check.json']);assert(fs.existsSync(p.join(dir,'mine.txt')));
});
test('missing confirmation, changed SHA, changed version or second concurrent apply cannot replace',async t=>{
 const {dir,options:o}=fixture(t);
 for(const token of [undefined,'yes','v1.2.0',consent.replaceAll('a','b'),consent.replace('2.0','3.0')])await assert.rejects(apply(dir,token,o));
 assert.deepEqual(fs.readdirSync(o.state),[]);
 fs.mkdirSync(p.join(o.state,'updating.lock'));await assert.rejects(apply(dir,consent,o),/EEXIST/);
 assert(fs.existsSync(p.join(dir,'mine.txt')));
});
test('backup precedes download, includes local edits and is separate from active skills',async t=>{
 const {dir,options:o}=fixture(t);
 const result=await apply(dir,consent,{...o,fetchTree:stage=>{
  const b=fs.readdirSync(o.state).find(x=>x.startsWith('backup-'));
  assert.equal(fs.readFileSync(p.join(o.state,b,'matter-deck','mine.txt'),'utf8'),'personal');
  files(stage,'1.2.0');
 }});
 assert.equal(result.status,'updated');assert.equal(require(p.join(dir,'package.json')).version,'1.2.0');
 assert.equal(require(p.join(result.backup,'package.json')).version,'1.1.0');assert(!fs.existsSync(p.join(dir,'mine.txt')));
});
test('wrong package version, download or npm failure leaves original intact',async t=>{
 const {dir,options:o}=fixture(t);
 for(const patch of [{fetchTree:s=>files(s,'9.0.0')},{fetchTree:()=>{throw Error('offline')}},{install:()=>{throw Error('npm')}}]){
  await assert.rejects(apply(dir,consent,{...o,...patch}));
  assert(fs.existsSync(p.join(dir,'mine.txt')));
 }
 assert.equal(fs.readdirSync(o.state).filter(x=>x.startsWith('backup-')).length,3);
});
test('activation failure restores original directory',async t=>{
 const {dir,options:o}=fixture(t);
 await assert.rejects(apply(dir,consent,{...o,move:(a,b)=>{if(b===dir)throw Error('swap');fs.renameSync(a,b)}}),/swap/);
 assert.equal(fs.readFileSync(p.join(dir,'mine.txt'),'utf8'),'personal');
 assert.equal(require(p.join(dir,'package.json')).version,'1.1.0');
});
test('release contains expected files and consistent version metadata',()=>validate(p.resolve(__dirname,'..'),{latest:'v'+require('../package.json').version}));
