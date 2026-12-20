'use strict';
const {compose}=require('../core/project.cjs');
const {svg,T,P,repeat,latin,face}=require('./draw.cjs');
const paper='#FC4529',ink='#261043',white='#FFF2CE';
const work={brief:{subject:'错频',goal:'让两条接近的频率在纸上起伏',audience:'实验音乐听众',situation:'远观声学海报',mode:'quick',constraints:['不虚构演出信息']},
 facts:[{id:'wave',type:'design',claim:'用 6 和 7 个周期的正弦叠加构造拍频包络，横向错相。'}],
 dna:{clue:'差一个周期，两边相加，中间相消',evidence:['wave'],palette:{paper,ink},type:latin,grid:'波形由上至下，行进中改变相位',motion:'同幅错相',rationale:'纸面上用相位差表达声音忽强忽弱。'},
 targets:{phase:{mode:'poster',canvas:'social',intent:'声音图谱',beats:[['beat','拍频',['wave']]]}}};
function phase(id){return compose(work,id,{
 beat(p){
 const field=repeat(88,i=>{
 let d='';
 for(let j=0;j<=640;j++){
 const u=j/640,t=2*Math.PI*u,a=i/87;
 const x=91+i*10.3+246*(Math.sin(6*t+a*5.2)+Math.sin(7*t+a*5.2));
 d+=(j?'L':'M')+x.toFixed(1)+' '+(u*1080).toFixed(1)
 }
 return P(d,'none',i%8<2?white:ink,3.8)
 });
 p.art(0,170,1080,1080,svg(1080,1080,field),'6 与 7 周期正弦叠加，中央振幅降为零');
 T(p,45,13,550,'BEATS',120,ink,latin,{bold:true,leading:1.25});
 T(p,642,48,380,'6 Hz + 7 Hz',62,ink,latin,{align:'right'});
 T(p,43,1261,302,'错频',109,ink,face,{bold:true});
 T(p,386,1297,638,'两道波，每秒相遇一次。',44,ink,face,{align:'right'})
 }
})}
module.exports={phase};
