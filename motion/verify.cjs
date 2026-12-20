'use strict';
// The delivery gate reads the encoded files, never the staging PNGs alone.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {compile, hash, srt} = require('./timeline.cjs');

const defaultRoot = path.join(__dirname,'..');
const run = (tool,args) => execFileSync(tool,args,{maxBuffer:128*1024*1024});
const json = file => JSON.parse(fs.readFileSync(file));
function verify(specPath, folder, format, root=defaultRoot) {
  const project = compile(json(specPath));
  const stem = path.join(folder,format), file = stem + '.mp4';
  const meta = json(stem + '.json');
  const digest = hash(fs.readFileSync(file));
  assert.equal(meta.sha256,digest,'Video changed since export');
  const dimensions = format === 'portrait' ? [1080,1920] : [1920,1080];
  const info = JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',file]));
  const stream = name => info.streams.find(s=>s.codec_type===name);
  const v = stream('video'), a = stream('audio');
  assert.deepEqual([v.width,v.height],dimensions,'Expected 1080p deliverable');
  assert.equal(v.codec_name,'h264');
  assert.equal(v.pix_fmt,'yuv420p');
  assert.deepEqual([v.color_space,v.color_transfer,v.color_primaries],Array(3).fill('bt709'));
  assert.equal(v.avg_frame_rate,project.fps+'/1');
  assert.equal(+v.nb_frames,project.frames);
  assert(Math.abs(v.duration-project.duration)<.001);
  assert.equal(meta.shots.length,project.scenes.length);
  for (const [i,s] of meta.shots.entries()){
    const shot = project.scenes[i];
    assert.deepEqual([s.id,s.first,s.last,s.caption],[shot.id,shot.start,shot.end-1,shot.caption]);
    const key = fs.readFileSync(path.join(folder,s.file));
    assert.deepEqual([key.readUInt32BE(16),key.readUInt32BE(20)],dimensions);
  }
  for(const item of meta.assets)assert.equal(hash(fs.readFileSync(path.resolve(root,item.path))),item.sha256,'Outdated source '+item.path);
  if (project.engine==='matter-launch'){
    const record = json(path.join(root,'dist/motion/capture/record.json'));
    assert.equal(hash(fs.readFileSync(path.join(root,record.source))),record.sha256,'Recapture the updated website');
    assert.deepEqual(record.operations.map(i=>i.mode),['deck','social','poster','deck','social','poster']);
    for(const op of record.operations){
      assert.equal(hash(fs.readFileSync(path.join(root,'dist/motion/capture',op.file))),op.sha256);
    }
  }
  if(srt(project)){
    assert.equal(stream('subtitle').codec_name,'mov_text');
    const fileSrt = fs.readFileSync(path.join(folder,'captions.srt'),'utf8');
    assert.equal(fileSrt,srt(project));
    const exported = run('ffmpeg',['-v','error','-xerror','-i',file,'-map','0:s:0','-f','srt','-']).toString();
    assert.equal(exported.trim(),fileSrt.trim(),'Embedded captions do not match edit');
  }
  let sound = null;
  if (project.audio==='matter-score'){
    assert.deepEqual([a.codec_name,+a.sample_rate,a.channels],['aac',48000,2]);
    assert(Math.abs(a.duration-v.duration)<.023,'A/V length mismatch');
    sound = measureAudio(file);
  }
  const [w,h] = dimensions.map(x=>x/10);
  const frames = run('ffmpeg',['-v','error','-xerror','-i',file,'-map','0:v:0','-vf','scale='+w+':'+h+':flags=area','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','-']);
  const size=w*h;
  assert.equal(frames.length,project.frames*size,'Incomplete video decoding');
  const cuts = new Set(project.scenes.map(s=>s.start)),flats=[],largeChanges=[];
  let delta=0;
  for(let i=0;i<project.frames;i++){
    let change=0,lo=255,hi=0;
    for(let k=i*size;k<(i+1)*size;k++){
      const value = frames[k];
      lo=Math.min(lo,value); hi=Math.max(hi,value);
      if (i) change+=Math.abs(value-frames[k-size]);
    }
    if(hi-lo<7)flats.push(i);
    if(change/size>40&&!cuts.has(i))largeChanges.push([i,+(change/size).toFixed(2)]);
    delta+=change;
  }
  const report={file:path.basename(file),sha256:digest,width:v.width,height:v.height,framesDecoded:frames.length/size,
    fps:v.avg_frame_rate,seconds:+v.duration,verifiedAssets:meta.assets.length,verifiedShots:meta.shots.length,
    captionsMatched:Boolean(srt(project)),sound,meanLumaChange:+(delta/((project.frames-1)*size)).toFixed(3),
    review:{flatLumaFrames:flats,largeLumaChangesInsideShot:largeChanges}};
  fs.writeFileSync(stem+'-qa.json',JSON.stringify(report,null,2)+'\n');
  return report;
}
function measureAudio(file){
  const proc=require('node:child_process').spawnSync('ffmpeg',['-hide_banner','-xerror','-nostats','-i',file,'-vn','-sn','-af','loudnorm=print_format=json','-f','null','-'],{encoding:'utf8'});
  assert.equal(proc.status,0,proc.stderr);
  const data=JSON.parse(proc.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  assert(+data.input_tp<0,'Encoded audio clips');
  assert(Number.isFinite(+data.input_i),'Silent soundtrack');
  return {sampleRate:48000,channels:2,integratedLUFS:+data.input_i,truePeakDBTP:+data.input_tp};
}
if(require.main===module){
  const specPath=path.resolve(process.argv[2]||'motion/eclipse.json');
  const idx=process.argv.indexOf('--inputs');
  const input=idx>0?path.resolve(process.argv[idx+1]):defaultRoot;
  const folder=path.resolve((idx!==3&&process.argv[3])||'dist/motion/'+compile(json(specPath)).id);
  for(const format of ['landscape','portrait'])console.log(verify(specPath,folder,format,input));
}
module.exports={verify};
