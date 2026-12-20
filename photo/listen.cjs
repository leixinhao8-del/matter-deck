'use strict';
// One score feeds the printed chart, the synthesizer and the playback cursor.
const BPM=96,rate=24000,bar=240/BPM;
function exercise(pattern) {
 if(!/^[CFG]{12}$/.test(pattern))throw Error('Expected twelve bars of C, F or G');
 const signal=new Float32Array(rate*bar*pattern.length);
 function strike(start,length,midi,amp){
  const hz=440*2**((midi-69)/12);
  for(let k=0;k<Math.round(length*rate);k++){
   const t=k/rate,angle=t*2*Math.PI*hz;
   const env=Math.min(1,t/.006,Math.max(0,(length-t)/.05))*Math.exp(-t*3.9);
   signal[Math.round(start*rate)+k]+=amp*env*(Math.sin(angle)+.32*Math.sin(2*angle)*Math.exp(-5*t)+.14*Math.sin(3*angle)*Math.exp(-8*t));
  }
 }
 for(const [n,c] of [...pattern].entries()){
  const [root,...chord]={C:[36,60,64,67],F:[41,60,65,69],G:[43,59,62,67]}[c];
  for(let i=0;i<4;i++){
   const t=bar*(n+i/4),final=n===11&&i===3;
   strike(t,.54,root+[0,4,7,4][i],.24);
   chord.forEach((m,j)=>strike(t+j*.006,.36,m,i%2?.103:.079));
   if(!final)strike(t+bar/6,.17,chord[2],.09);
  }
 }
 const bytes=Buffer.alloc(signal.length*2+44);
 bytes.write('RIFF');bytes.writeUInt32LE(bytes.length-8,4);bytes.write('WAVEfmt ',8);
 bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(1,22);
 bytes.writeUInt32LE(rate,24);bytes.writeUInt32LE(rate*2,28);bytes.writeUInt16LE(2,32);
 bytes.writeUInt16LE(16,34);bytes.write('data',36);bytes.writeUInt32LE(bytes.length-44,40);
 for(let i=0;i<signal.length;i++)bytes.writeInt16LE(Math.round(32767*signal[i]),44+i*2);
 return bytes;
}
function listeningPage(pattern,{C,F,G},ink){
 const audio=exercise(pattern);
 const grid=[...pattern].map((ch,n)=>'<button aria-label="第'+(n+1)+'小节 '+ch+'" style="background:'+({C,F,G}[ch])+'"><small>'+String(n+1).padStart(2,'0')+'</small>'+ch+'</button>').join('');
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>听见第九小节</title><style>
body{background:${ink};color:${C};font:16px/1.6 system-ui;margin:5vh auto;padding:0 6%;max-width:32rem}h1{font-size:clamp(28px,8vw,44px);margin:0}
main{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:30px 0}
button{font:bold clamp(24px,6vw,40px) Arial;padding:10px 0;color:${ink};border:0;cursor:pointer}
small{display:block;font-size:14px}button[aria-current=true]{outline:solid 3px white;outline-offset:3px}button:focus-visible{box-shadow:inset 0 0 0 3px ${ink}}audio{display:block;width:100%;margin:16px 0 30px}
output{font-weight:700}footer{color:${F};font-size:15px}
</style><h1>听见第九小节</h1>4/4 拍　·　每分钟 ${BPM} 拍　·　30 秒
<main>${grid}</main>
<output>点击下方播放，也可以从任意格开始。</output>
<audio preload="auto" controls src="data:audio/wav;base64,${audio.toString('base64')}"></audio>
<footer>每个小节跟着低音数四拍。第九格第一次出现 G，接着走到 F，最后两格回到 C。<p>本页为自制合成练习，未使用 Bessie Smith 的录音或编曲。</p></footer>
<script>
const a=document.querySelector('audio'),cells=[...document.querySelectorAll('button')],label=document.querySelector('output');
let last=-1;
function render(){
 const n=Math.min(11,Math.floor(a.currentTime/${bar}));
 if(n!==last){
 cells.forEach((b,i)=>b.setAttribute('aria-current',i===n?'true':'false'));
 label.textContent='第 '+(n+1)+' 小节　·　'+'${pattern}'[n]+' 和弦　·　'+'AAB'[Math.floor(n/4)]+' 句';last=n;
 }
}
cells.forEach((b,i)=>b.onclick=async()=>{a.currentTime=${bar}*i;try{await a.play()}catch{label.textContent='请使用下方播放器开始。'}});
function tick(){render();if(!a.paused)requestAnimationFrame(tick)}
a.onplaying=tick;a.onseeked=render;a.onended=()=>{label.textContent='一轮结束。想听转折，可以点第九格。';last=-1}
</script></html>`;
}
module.exports={exercise,listeningPage,bar,rate};
