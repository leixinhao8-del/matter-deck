const {esc}=require('../core/layout.cjs');
const face='PingFang SC',mono='Menlo',latin='Helvetica Neue',song='Songti SC';
function T(p,x,y,w,v,s,c,f=face,opt={}){p.text(x,y,w,v,s,c,{face:f,leading:1.45,...opt});return p}
const svg=(w,h,g)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${g}</svg>`;
const C=(x,y,r,fill,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`;
const L=(x,y,u,v,c,w=2,attr='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" ${attr}/>`;
const R=(x,y,w,h,c,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${attr}/>`;
const P=(d,c,stroke='none',sw=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const label=(x,y,str,s,c,f=face,a='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${s}" font-family="${f}" text-anchor="${a}">${esc(str)}</text>`;
module.exports={T,svg,C,L,R,P,repeat,label,face,latin,song,mono};
