// A repeating timetable, not observed bus data. All headline numbers are computed.
'use strict';
const {Page,build}=require('./deck.cjs');
const white='#F8F5ED',blue='#123FA3',dark='#102C52',orange='#FA5B32',pale='#B6D7FB';
const f={face:'PingFang SC'},n={face:'Helvetica Neue'};
const label=(p,x,y,w,t,size=38,c=dark,opts={})=>p.text(x,y,w,t,size,c,{...f,...opts});
function page(title,i,bg=white,fg=dark){
  const p=new Page(title,bg);
  label(p,98,73,1300,'等车的人   /   概率小课',30,fg);
  label(p,1550,67,270,'0'+i+'   /   04',36,fg,{...n,align:'right'});
  return p;
}
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,c,s)=>`<path d="${d}" stroke="${c}" stroke-width="${s}" fill="none"/>`;
function seconds(gaps){return Math.round(30*gaps.reduce((a,t)=>a+t*t,0)/gaps.reduce((a,t)=>a+t,0))}
const a=[6,6],b=[2,10],wait=seconds(b),saved=wait-seconds(a);
const time=t=>Math.floor(t/60)+' 分 '+t%60+' 秒';
function dial(){
  let d='';
  for(let i=0;i<60;i++){
    const u=i*Math.PI/30;
    d+=circle(420+355*Math.sin(u),420-355*Math.cos(u),i%5?4:13,white);
  }
  d+=path('M420 420V65A355 355 0 0 1 727.44 242.5Z',orange,5);
  for(let j=0;j<=20;j++){
    const t=j*Math.PI/60;d+=path(`M420 420 L${420+355*Math.sin(t)} ${420-355*Math.cos(t)}`,orange,4)
  }
  d+=path('M190 565 L420 420 L420 142',white,16)+circle(420,420,23,white);
  return svg(840,840,d);
}
function rail(gaps,accent){
  const pos=gaps[0]*105+24;
  let s=path('M24 34H1284',blue,7)+path('M'+pos+' 34H1284',accent,7);
  for(let i=0;i<=12;i++)s+=circle(24+105*i,34,6,white);
  for(let x of [24,pos,1284])s+=circle(x,34,24,dark)+circle(x,34,11,white);
  return svg(1308,68,s)
}
function main(base){
  const pages=[],p=page('平均六分钟一班',1,blue,white);
  label(p,90,241,957,'六分钟一班，\n平均等三分钟？',123,white,{leading:1.45});
  p.art(1040,143,780,780,dial(),'表盘上标出两个连续发车时刻之间的十分钟');
  label(p,104,872,1650,'两张虚拟时刻表，看看谁让你在站台多站了一会儿。',44,white);
  pages.push(p);
  const q=page('两个循环',2);
  label(q,95,177,1710,'同样的班次，换一下发车时间',84);
  [a,b].forEach((g,i)=>{
    const y=394+i*237;
    label(q,100,y-2,350,i?'乙线':'甲线',54);
    q.art(432,y,1308,68,rail(g,i?orange:blue),'第 '+[0,g[0],12].join('、')+' 分钟发车');
    for(const m of [0,g[0],12])label(q,357+105*m,y+85,198,'08:'+String(m).padStart(2,'0'),40,blue,{...n,align:'center'});
  });
  label(q,100,921,1750,'每 12 分钟循环一次。甲线间隔 6、6 分钟，乙线间隔 2、10 分钟。',41);
  pages.push(q);
  const r=page('你更容易撞上长间隔',3);
  label(r,96,166,1770,'随机到站，更容易撞上长间隔',84);
  let dots='';
  for(let i=0;i<12;i++)dots+=circle(65+i*143,80,58,i<2?blue:orange);
  r.art(104,355,1703,160,svg(1703,160,dots),'每点代表一分钟，蓝色两分钟，橙色十分钟');
  label(r,107,571,740,'短间隔占 2 分钟',48,blue);
  label(r,107,666,753,'落在这里，平均等 1 分钟。',39);
  label(r,940,571,840,'长间隔占 10 分钟',48);
  label(r,940,666,861,'落在这里，平均等 5 分钟。',39);
  label(r,104,894,1720,'假设乘客在整个周期里均匀随机到站，每班都准点，也都能上车。',38);
  pages.push(r);
  const s=page('多等的时间',4,blue,white);
  label(s,94,174,1733,'乙线平均要等',80,white);
  label(s,76,323,1770,time(wait),196,white,{leading:1.5});
  label(s,103,689,1720,'2/12 × 1 分钟  ＋  10/12 × 5 分钟',58,pale);
  label(s,104,894,1701,'甲线平均等 3 分钟。把乙线的发车间隔排匀，每人平均能少等 '+time(saved)+'。',40,white);
  pages.push(s);
  return build(base,'等车的人',pages);
}
if(require.main===module)main(process.argv[2]||'transit-study').catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={seconds};
