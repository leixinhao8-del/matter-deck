const test=require('node:test'),assert=require('node:assert/strict');
const {compile,locate,srt,hash}=require('./timeline.cjs');
const inputs=require('./minute.json');
test('first frame, cut and last frame follow half-open semantics',()=>{
  const p=compile(inputs);
  assert.equal(p.duration,6);
  assert.equal(locate(p,0).local,0);assert.equal(locate(p,59).local,59);
  assert.equal(locate(p,60).shot.id,'gaps');assert.equal(locate(p,143).local,83);
  assert.throws(()=>locate(p,144));
  assert(srt(p).includes('00:00:02,500 --> 00:00:06,000'));
});
test('bad durations, duplicate names and missing assets fail before rendering',()=>{
  const broken=structuredClone(inputs);broken.scenes[1].frames=.5;
  assert.throws(()=>compile(broken));broken.scenes[1].frames=84;
  broken.scenes[1].id=broken.scenes[0].id;assert.throws(()=>compile(broken));
  broken.scenes[1].id='cut';broken.scenes[0].layers[1]={type:'image',asset:'missing'};
  assert.throws(()=>compile(broken));
});
test('two independent checksums match for the same bytes',()=>assert.equal(hash('matter'),hash(Buffer.from('matter'))));

test('release and education specs are contiguous and each cut has a caption',()=>{
  for(const [name,seconds,shots] of [['product',36,11],['eclipse',12,3]]){
    const p=compile(require('./'+name+'.json'));
    assert.equal(p.frames,seconds*24);assert.equal(p.scenes.length,shots);
    for(const shot of p.scenes){
      assert.equal(locate(p,shot.start).local,0);
      assert.equal(locate(p,shot.end-1).local,shot.frames-1);
      assert(shot.caption&&shot.action);
    }
  }
});
test('reject unsupported programs, invalid layer intervals and broken curves',()=>{
  const spec=structuredClone(inputs),s=spec.scenes[0];
  s.preview=1.25;assert.throws(()=>compile(spec),/preview/);delete s.preview;
  s.paint='alien';assert.throws(()=>compile(spec),/program/);delete s.paint;
  s.layers[0].end=61;assert.throws(()=>compile(spec),/interval/);delete s.layers[0].end;
  s.layers[0].keys=[{frame:1},{frame:1}];assert.throws(()=>compile(spec),/increasing/);
  s.layers[0]={type:'curve',points:[[1,2],[1]]};assert.throws(()=>compile(spec),/coordinate/);
});
test('local image boundary excludes symlink escapes',()=>{
  const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'matter-motion-'));
  const {loadAssets}=require('./timeline.cjs');
  try{
    fs.symlinkSync(require.resolve('./minute.json'),path.join(temp,'escape.jpg'));
    assert.throws(()=>loadAssets({assets:{photo:'escape.jpg'}},temp,temp),/inside/);
  }finally{fs.unlinkSync(path.join(temp,'escape.jpg'));fs.rmdirSync(temp)}
});
test('angle labels and reference links come from the solar fact registry',()=>{
  const {sun,moon,safety}=require('./solar.cjs').solar();
  assert.equal(sun.angle.toFixed(3),'0.535');
  assert.equal(moon.angle.toFixed(3),'0.519');
  assert(safety.source.includes('/eclipses/safety/'));
});
test('orientation-independent keyframe sampling is order independent',()=>{
  const ctx={window:{}};
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('./canvas.js'),'utf8'),ctx);
  const {at}=ctx.window.motionCanvas;
  const layer={x:100,opacity:0,keys:[{frame:20,x:0,ease:'linear'},{frame:30,opacity:1,ease:'hold'}]};
  assert.equal(at(layer,30).opacity,1);
  assert.equal(at(layer,10).x,50);
  assert.equal(at(layer,29).opacity,0);
  assert.equal(at(layer,0).x,100);
});
test('synthetic score writes deterministic stereo PCM for the exact sample count',()=>{
  const {writeScore}=require('./score.cjs');
  const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'matter-pcm-')),file=path.join(home,'music.wav');
  try{
    const p={duration:.8,fps:24,scenes:[{start:0}]};
    writeScore(file,p);const data=fs.readFileSync(file);
    assert.equal(data.readUInt32LE(24),48000);assert.equal(data.readUInt16LE(22),2);
    assert.equal(data.length,44+48000*4*p.duration);
    writeScore(file,p);assert.equal(hash(fs.readFileSync(file)),hash(data));
  }finally{fs.unlinkSync(file);fs.rmdirSync(home)}
});
