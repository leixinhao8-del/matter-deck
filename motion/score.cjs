'use strict';
// Original PCM score. A single seed drives the brush track, with no samples.
const fs=require('node:fs');
const SR=48000,TAU=2*Math.PI;
function writeScore(out,project){
  const total=Math.round(project.duration*SR);
  const L=new Float32Array(total),R=new Float32Array(total);
  let seed=39175;
  const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
  const hz=n=>440*2**((n-69)/12);
  function voice(start,dur,gain,pan,generator){
    const a=Math.round(start*SR),b=Math.min(total,a+Math.ceil(dur*SR));
    const left=Math.cos((pan+1)*Math.PI/4),right=Math.sin((pan+1)*Math.PI/4);
    for(let i=Math.max(0,a);i<b;i++){
      const t=(i-a)/SR,input=gain*generator(t)*Math.min(1,(b-i)/(SR*.016));
      L[i]+=input*left;R[i]+=input*right;
    }
  }
  function bell(start,note,amp,pan,decay=.48){
    const w=TAU*hz(note);
    voice(start,2.8*decay,amp,pan,t=>
      (1-Math.exp(-t*230))*(Math.sin(w*t)*Math.exp(-t/decay)+.23*Math.sin(w*2.007*t)*Math.exp(-3*t/decay)+.18*Math.sin(w*3.984*t)*Math.exp(-7*t/decay)));
  }
  function dust(start,dur,amp,pan,rise=false){
    let low=0,high=0;
    voice(start,dur,amp,pan,t=>{
      const n=noise();low+=.09*(n-low);high+=.48*(n-high);
      const env=rise?Math.pow(Math.sin(t/dur*Math.PI/2),2):Math.exp(-7*t/dur);
      return (high-low)*env;
    });
  }
  const unit=.60;
  const harmony=[[38,57,64,65,72],[34,53,60,62,69],[41,57,60,67,72],[36,55,62,64,69]];
  const section=[0,0,1,2,3,0,1,2,3,0,2,1,3,1,0];
  for(let bar=0;bar<section.length;bar++){
    const h=harmony[section[bar]],a=4*unit*bar;
    const calm=bar===0||bar===9||bar===14;
    const density=bar<3?.5:bar>10?1:.79;
    for(let k=1;k<4;k++){
      const w=TAU*hz(h[k]-12);
      voice(a,3.75,.053,k===1?-.4:k===2?.38:0,t=>
        Math.sin(Math.PI*t/3.75)**1.55*(Math.sin(w*t)+.57*Math.sin(w*1.004*t)));
    }
    for(const b of calm?[0]:[0,2.5]){
      const freq=TAU*hz(h[0]+(b!==0?12:0));
      voice(a+b*unit,1.3,b?.19:.4,0,t=>(1-Math.exp(-115*t))*Math.exp(-t*2.95)*(Math.sin(freq*t)+.33*Math.sin(freq*t*2)));
    }
    if(!calm){
      for(const b of [0,1.75,2.5]){
        voice(a+b*unit,.32,(b===0?.48:.27)*density,0,t=>Math.exp(-13*t)*Math.sin(TAU*(51*t+1.6*(1-Math.exp(-63*t)))));
      }
      for(const b of [1,3]){dust(a+b*unit,.16,.29*density,.09);dust(a+b*unit+.016,.11,.14*density,-.25)}
      for(const b of [.5,1.25,1.5,2.75,3.5])dust(a+b*unit,.076,density*.1,Math.sin(b)*.57);
    }
    const seq=bar%2?[3,2,4,1,3,2]:[1,3,4,2,4,3];
    const beats=calm?[0,.25]:[0,.75,1.5,2,2.75,3.5];
    beats.forEach((b,k)=>bell(a+unit*b,h[seq[k]],k===0?.25:.144,Math.sin(2.4*k)*.49,calm?1.12:.49));
  }
  for(const shot of project.scenes){
    const s=shot.start/project.fps;
    dust(s-.24,.24,.093,-.4,true);dust(s,.19,.22,.28);
    if(s>0)bell(s,86,.062,.39,.105);
  }
  for(const state of project.scenes.filter(s=>s.paint==='site')){
    for(const f of [22,55])dust((state.start+f)/project.fps,.065,.31,-.02);
  }
  const buf=Buffer.alloc(total*4+44);
  for(const [n,v] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])buf.write(v,n);
  for(const [n,v] of [[4,total*4+36],[16,16],[24,SR],[28,SR*4],[40,total*4]])buf.writeUInt32LE(v,n);
  for(const [n,v] of [[20,1],[22,2],[32,4],[34,16]])buf.writeUInt16LE(v,n);
  const lag=22500;
  for(let i=0;i<total;i++){
    if(i>=lag){L[i]+=.13*R[i-lag];R[i]+=.13*L[i-lag]}
    const gain=Math.min(1,i/440,(total-i)/(SR*.8));
    buf.writeInt16LE(Math.round(30700*Math.tanh(L[i]*1.42)*gain),44+i*4);
    buf.writeInt16LE(Math.round(30700*Math.tanh(R[i]*1.42)*gain),46+i*4);
  }
  fs.writeFileSync(out,buf);
}
module.exports={writeScore};
