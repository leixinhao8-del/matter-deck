// An editorial specimen. Keep the API, replace the subject, layout and artwork.
const {Page,build}=require('./deck.cjs');
const paper='#F8F5EA',ink='#312743',lime='#E2EE80',accent='#943A30';
const small={face:'PingFang SC'},roman={face:'Baskerville'},mid={...small,align:'center'};
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const ln=(x,y,u,v,c,t=2,d='')=>`<path d="M${x} ${y} L${u} ${v}" stroke="${c}" stroke-width="${t}" stroke-dasharray="${d||'none'}"/>`;
function fan(){
  let a='';
  for(let i=7;i>=0;i--){
    const t=i*.153-.17,x=325+520*Math.cos(t),y=634-520*Math.sin(t);
    a+=`<path d="M325 634L${x} ${y}l-85 -${172-12*i}L240 ${462+12*i}Z" fill="${i%2?paper:lime}" stroke="${ink}" stroke-width="5"/>`;
    for(let j=1;j<5;j++)a+=ln(325-17*j,634-(172-12*i)*j/5,x-17*j,y-(172-12*i)*j/5,ink,1.2)
  }
  return svg(1000,780,a);
}
const p=[];
p.push(new Page('一张纸，八页',ink)
  .text(112,80,860,'纸上练习     /     手工书',28,lime,small)
  .text(98,192,910,'一张纸，\n八页。',184,paper,{leading:1.48})
  .art(768,80,1090,870,fan(),'八页沿书脊展开的示意')
  .text(114,916,1400,'一把剪刀就够了。订书机可以留在抽屉里。',42,paper));
function foot(page,n,c){
  page.text(106,992,700,'纸上练习     /     手工书',24,c,small)
      .text(1550,987,260,'0'+n+'   /   04',30,c,{...roman,align:'right'});return page;
}
const q=new Page('先认出封面和封底',paper);
q.text(101,80,1750,'先认出封面和封底',84,ink);
const x=112,y=276,w=1104,h=552;
let paperMap=`<rect x="3" y="3" width="1098" height="546" fill="none" stroke="${ink}" stroke-width="4"/><rect x="554" y="278" width="546" height="270" fill="${lime}"/>`;
for(let i=1;i<4;i++)paperMap+=ln(i*w/4,5,i*w/4,547,ink,2,'10 8');
paperMap+=ln(3,276,1101,276,ink,2,'10 8')+ln(276,276,828,276,accent,8);
[5,4,3,2].forEach((a,i)=>paperMap+=`<text x="${138+i*276}" y="188" text-anchor="middle" transform="rotate(180 ${138+i*276} 138)" font-family="Baskerville,serif" font-size="144" fill="${ink}">${a}</text>`);
q.art(x,y,w,h,svg(w,h,paperMap),'八格拼版。倒置的上排从左至右为五、四、三、二');
[6,7,8,1].forEach((v,i)=>q.text(x+i*276+3,y+312,270,String(v),144,ink,{...roman,align:'center'}));
q.text(1318,308,500,'第一格写在哪里？',35,accent,small)
 .text(1318,399,520,'把纸横放，折出八格。\n封面写在右下角，\n它左边紧挨着封底。',44,ink,{leading:1.58})
 .text(1318,690,520,'上排四页倒着写，\n折起来才是正的。',44,ink,{leading:1.58})
 .text(112,867,1080,'虚线是折痕。只剪中间那段红线。',31,accent,small);
p.push(foot(q,2,ink));
const r=new Page('从两头往中间推',lime);
r.text(102,78,1770,'从两头往中间推',84,ink)
 .text(110,232,1710,'沿横向中线对折，字朝外。两端一靠近，纸缝就会张开。',44,ink);
function plan(u,v){
  const length=245,d=Math.sqrt(length**2-u**2),c=496,m=300;
  let a=ln(c-u-length,m,c-u,m,ink,6)+ln(c+u,m,c+u+length,m,ink,6);
  a+=`<path d="M${c-u} ${m}L${c} ${m-d}L${c+u} ${m}L${c} ${m+d}Z" fill="${paper}" stroke="${ink}" stroke-width="6"/>`;
  if(v)for(const k of [-1,1]){const x=c+k*(u+length-60);a+=ln(x,235,x-k*114,235,accent,6)+ln(x-k*114,235,x-k*87,211,accent,6)+ln(x-k*114,235,x-k*87,259,accent,6)}
  return svg(992,600,a)
}
[241,155,3].forEach((u,i)=>{
  r.art(100+i*584,364,554,360,plan(u,i===1),['纸缝刚打开','纸缝张成菱形','四边合成十字'][i])
   .text(102+i*584,750,549,['缝朝上','中间撑开','收成十字'][i],39,ink,mid);
});
r.text(110,900,1720,'俯视示意。图里的菱形是空隙，四条边来自那一道切口的两侧。',28,ink,small);
p.push(foot(r,3,ink));
const s=new Page('翻到第二页',paper);
const book=svg(900,820,`<path d="M55 92Q267 41 450 112Q611 41 845 92V747Q628 677 450 767Q263 677 55 747Z" stroke="${ink}" stroke-width="4" fill="${lime}"/>${ln(450,112,450,767,ink,3)}`);
s.art(86,90,939,852,book,'小书翻开后的第一组跨页')
 .text(183,372,340,'2',202,ink,{...roman,align:'center'})
 .text(596,372,340,'3',202,ink,{...roman,align:'center'})
 .text(1120,215,702,'翻到第二页',87,ink)
 .text(1127,423,700,'找到第 1 页，把它留在最外面。\n其余几页顺着折痕合拢，\n压一压书脊。',42,ink,{leading:1.6})
 .text(1127,733,703,'翻开封面，左手是 2，右手是 3。',38,accent);
p.push(foot(s,4,ink));
build(process.argv[2]||'paper-study','一张纸，八页',p).catch(e=>{console.error(e.message);process.exitCode=1});
