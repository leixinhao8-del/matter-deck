'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const {compile,srt,hash,loadAssets}=require('./timeline.cjs');
const {writeScore}=require('./score.cjs');
const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..');
const chrome=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const opts={headless:true,executablePath:fs.existsSync(chrome)?chrome:undefined,args:['--disable-background-networking','--disable-sync','--disable-gpu']};
async function privatePage(b,viewport){
  const tab=await b.newPage({viewport,serviceWorkers:'block'});
  await tab.route('**/*',r=>r.abort());
  return tab;
}

async function exportVideo({project,vertical,width,height,root=ROOT,out,tab,images,sources,draft=false,codec='png',previewOnly=false}){
  const started=Date.now(),stem=vertical?'portrait':'landscape';
  const base=path.join(out,stem+(draft?'-draft':''));
  const mp4=base+'.mp4',tmp=base+'.work.mp4',previews=base+'-frames';
  fs.mkdirSync(previews,{recursive:true});
  await tab.setContent('<!doctype html><meta charset="utf-8"><canvas></canvas>');
  await tab.addScriptTag({path:path.join(__dirname,'canvas.js')});
  if(project.engine==='solar-motion')await tab.addScriptTag({path:path.join(__dirname,'eclipse.js')});
  if(project.engine==='matter-launch')await tab.addScriptTag({path:path.join(__dirname,'product.js')});
  await tab.evaluate(args=>window.motionCanvas.setup(args),{images,project,width,height,vertical});
  const previewFrames=project.scenes.map(s=>s.start+Math.floor((s.frames-1)*(s.preview??.65)));
  const shotTable=project.scenes.map((s,i)=>({id:s.id,first:s.start,last:s.end-1,caption:s.caption,preview:previewFrames[i]}));
  const frame=async(f,codec)=>Buffer.from(await tab.evaluate(([f,m])=>window.paint(f,m),[f,codec]),'base64');
  for(const [i,f] of previewFrames.entries()){
    const file=String(i+1).padStart(2,'0')+'-'+shotTable[i].id+'.png';
    fs.writeFileSync(path.join(previews,file),await frame(f,'png'));
    shotTable[i].file=path.relative(out,path.join(previews,file));
  }
  const report={format:stem,width,height,frames:project.frames,fps:project.fps,duration:project.duration,shots:shotTable,assets:sources};
  if(previewOnly){
    fs.writeFileSync(base+'-preview.json',JSON.stringify(report,null,2));
    return report;
  }
  const snd=project.audio==='matter-score',hasSubs=Boolean(srt(project));
  const args=['-nostdin','-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec',codec==='jpeg'?'mjpeg':'png','-framerate',String(project.fps),'-threads','2','-i','pipe:0'];
  if(snd)args.push('-i',path.join(out,'score.wav'));
  if(hasSubs)args.push('-i',path.join(out,'captions.srt'));
  args.push('-map','0:v');
  if(snd)args.push('-map','1:a','-c:a','aac','-b:a','192k');
  if(hasSubs)args.push('-map',snd?'2:s':'1:s','-c:s','mov_text','-metadata:s:s:0','language=zho','-disposition:s:0','0');
  args.push('-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709','-threads','4','-c:v','libx264','-preset',draft?'ultrafast':'veryfast','-crf',draft?'22':'16','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',tmp);
  const ff=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']});
  const closed=once(ff,'close');
  let err;ff.stdin.on('error',e=>{err=e});
  try{
    for(let f=0;f<project.frames;f++){
      if(err||ff.exitCode!==null)throw err||Error('Encoder exited prematurely');
      const bytes=await frame(f,codec);
      await new Promise((resolve,reject)=>ff.stdin.write(bytes,e=>e?reject(e):resolve()));
      if(f%120===0)console.log(stem,f,'/',project.frames);
    }
    ff.stdin.end();const [code]=await closed;
    if(code!==0)throw Error('Encoder exited '+code);
  }catch(e){ff.stdin.destroy();ff.kill();throw e}
  const raw=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,codec_name,width,height,nb_frames,r_frame_rate,duration,sample_rate,channels','-of','json',tmp]));
  const video=raw.streams.find(s=>s.codec_type==='video');
  if(video.width!==width||video.height!==height||+video.nb_frames!==project.frames||Math.abs(+video.duration-project.duration)>.001)throw Error('Video metadata mismatch');
  if(snd&&!raw.streams.some(s=>s.codec_type==='audio'))throw Error('Missing audio');
  if(hasSubs&&!raw.streams.some(s=>s.codec_type==='subtitle'))throw Error('Missing captions');
  fs.renameSync(tmp,mp4);
  Object.assign(report,{seconds:(Date.now()-started)/1000,sha256:hash(fs.readFileSync(mp4)),streams:raw.streams});
  fs.writeFileSync(base+'.json',JSON.stringify(report,null,2));
  console.log(mp4,report.seconds+'s');return report;
}

async function main(args){
  const file=path.resolve(args[0]||'motion/product.json'),dir=path.dirname(file);
  const read=(k,fallback)=>args.includes(k)?args[args.indexOf(k)+1]:fallback;
  const project=compile(JSON.parse(fs.readFileSync(file,'utf8')));
  const snapshot=read('--inputs',null);
  const root=snapshot?path.resolve(snapshot):(file.startsWith(ROOT+path.sep)?ROOT:dir);
  if(snapshot){
    const records=JSON.parse(fs.readFileSync(path.join(root,'manifest.json')));
    for(const item of records){
      const src=fs.realpathSync(path.join(root,item.path));
      if(!src.startsWith(fs.realpathSync(root)+path.sep))throw Error('Snapshot contains a path outside its folder');
      if(hash(fs.readFileSync(src))!==item.sha256)throw Error('Incorrect snapshot hash '+item.path);
    }
  }
  if(['solar-motion','matter-launch'].includes(project.engine)){
    project.solar=require('./solar.cjs').solar(root);
    if(project.engine==='matter-launch'){
      project.palette.space=project.solar.dna.palette.paper;
      project.palette.sun=project.solar.dna.palette.sun;
      const record=JSON.parse(fs.readFileSync(path.join(root,'dist/motion/capture/record.json')));
      if(hash(fs.readFileSync(path.join(root,'dist/studio/site/index.html')))!==record.sha256)throw Error('Run node motion/capture.cjs again for the updated website');
      project.controls=Object.fromEntries(record.operations.map(op=>[path.parse(op.file).name,op]));
    }
  }
  const draft=args.includes('--draft'),previewOnly=args.includes('--preview');
  const out=path.resolve(read('--out','dist/motion/'+project.id));
  const {sources,images}=loadAssets(project,snapshot?path.join(root,'motion'):dir,root);
  if(project.solar)sources.push({id:"solar-dna",path:project.solar.origin,sha256:project.solar.sha256});
  const targets=args.includes('--both')?[false,true]:[args.includes('--portrait')];
  const scale=+read('--scale',draft?.5:1);
  if(!(scale>0&&scale<=2))throw Error('Scale must be in (0,2]');
  const fw=2*Math.max(1,Math.round(960*scale)),fh=2*Math.max(1,Math.round(540*scale));
  fs.mkdirSync(out,{recursive:true});
  if(!previewOnly){
    execFileSync('ffmpeg',['-version']);execFileSync('ffprobe',['-version']);
    if(project.audio==='matter-score')writeScore(path.join(out,'score.wav'),project);
    if(srt(project))fs.writeFileSync(path.join(out,'captions.srt'),srt(project));
  }
  const browser=await chromium.launch(opts);
  try{
    for(const vertical of targets){
      const width=vertical?fh:fw,height=vertical?fw:fh;
      const tab=await privatePage(browser,{width,height});
      await exportVideo({tab,project,out,root,images,sources,vertical,width,height,draft,previewOnly,codec:args.includes('--jpeg')?'jpeg':'png'});
      await tab.close();
    }
  }finally{await browser.close()}
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={opts,privatePage,exportVideo,main};
