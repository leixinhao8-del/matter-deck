const {T,svg,C,L,R,P,repeat,label,face,latin,song,mono}=require('./draw.cjs');
const {compose}=require('../core/project.cjs');
const spec=require('./solar.json');
const {ink:I,paper:N,sun:Y,line:B,shade:S}=spec.dna.palette;
const pi=Math.PI,angle=f=>2*Math.asin(f.radius/f.distance)*180/pi;
const hair=(r,c,w=2)=>`fill="none" stroke="${c}" stroke-width="${w}"`;
function star(x,y,r,offset=.4,ratio=1,bg=N,sun=Y,texture=true){
 const id='mask'+x+'a'+y,moonR=r*ratio;
 const g=texture?repeat(94,i=>C(x,y,r*(i+1)/95,'none',`stroke="${bg}" stroke-opacity="${.055+.06*(i/95)}" stroke-width="1.1"`)):'';
 return `<clipPath id="${id}">${C(x,y,r,'white')}</clipPath>`+C(x,y,r,sun)+g+`<g clip-path="url(#${id})">`+C(x+r*offset,y,moonR,bg)+'</g>'
}
function ticks(x,y,r,start=0,end=2*pi,n=120){
 return repeat(n,i=>{const a=start+i*(end-start)/n;const len=i%10===0?28:7;
 return L(x+r*Math.cos(a),y+r*Math.sin(a),x+(r+len)*Math.cos(a),y+(r+len)*Math.sin(a),B,i%10===0?2:1)})
}
function rays(){
 const path=repeat(31,i=>L(205,102+i*11.2,925,204+i*4.4,Y,1.6,'opacity=".48"'));
 return svg(1700,570,
  repeat(40,i=>L(0,i*14,1700,i*14,S,1))+
  P('M205 102L925 204L1390 270L925 336L205 438Z','#473F28')+path+
  P('M925 204L1390 270L925 336Z','#030917')+
  L(205,102,1390,270,Y,3)+L(205,438,1390,270,Y,3)+
  L(205,102,1475,515,B,2,'stroke-dasharray="10 10"')+L(205,438,1475,25,B,2,'stroke-dasharray="10 10"')+
  C(205,270,168,Y)+repeat(40,i=>C(205,270,i*4.1,'none','stroke="#E5AD38" stroke-width=".8"'))+
  C(925,270,66,N,'stroke="#F1F4ED" stroke-width="2"')+
  C(1450,270,150,S,'stroke="#A2C6EB" stroke-width="3"')+C(1300,270,9,Y)+
  L(1300,270,1254,406,I)+L(1254,406,1130,406,I)+label(1120,418,'本影落点',31,I,face,'end')+
  label(205,515,'太阳',30,I)+label(925,163,'月球',30,I)+label(1450,281,'地球',30,I)+label(1140,166,'半影',29,B))
}
function twin(n){
 const d=n?580:340;
 return svg(790,375,L(74,205,730,205,'#8D3A26',1)+
  P(`M74 205L${74+d} 112V298Z`,'#FFBE84')+L(74,205,74+d,112,N,3)+L(74,205,74+d,298,N,3)+
  C(74,205,22,N)+R(74+d-5,112,10,186,N)+
  label(74+d,83,'同一张纸片',30,N)+label(74,277,'眼睛',26,N)+label(395,348,n?'移远，夹角变小':'移近，夹角变大',35,N))
}
const render={
 open(p){
  p.art(846,0,1074,1080,svg(1074,1080,ticks(544,539,497)+star(544,539,461,.33,1.03)),'向亮盘移动的月面');
  T(p,115,99,770,'天文课　｜　视直径',34,B);
  T(p,105,305,877,'小小的月亮，\n怎么遮住太阳？',113,I,face,{bold:true,leading:1.36});
  T(p,116,904,840,'先猜一猜，谁在天空里占的角度更大。',36,Y);
  p.speaker('开场投票。提醒同学不要用肉眼看太阳。这些是几何示意，并非实拍。')
 },
 ray(p){
  T(p,110,65,1700,'月球的影子，能落到地球上吗？',80,I);
  T(p,114,219,1650,'月球行至日地之间，本影里看不见太阳的光球层，半影里还能看见一部分。',40,B);
  p.art(110,322,1700,570,rays(),'太阳边缘光线与本影落点，距离和大小非等比');
  T(p,114,963,1690,'日全食示意　 /　距离和尺寸均非等比。虚线表示半影边界。',29,B);
  p.speaker('从左往右追踪两条金线。只在本影路径内才能看到日全食。')
 },
 scale(p,{facts:{moon:m,sun:s}}){
  T(p,102,73,1740,'直径相差约 400 倍，距离也相差近 400 倍',83,I);
  T(p,109,239,1670,'视直径是从眼睛看过去，天体两侧边缘张开的角度。',42,B);
  for(const [i,f] of [s,m].entries()){
   const x=110+885*i;
   T(p,x,398,790,i?'月球':'太阳',42,Y);
   T(p,x-6,464,798,angle(f).toFixed(2)+'°',158,I,latin);
   T(p,x,730,842,i?'直径约 3,480 km，平均距离约 38.44 万 km':'直径约 140 万 km，距离约 1.5 亿 km',35,B);
  }
  T(p,110,919,1690,'数据取近似值　 /　NASA · Sun Facts、Moon Facts。按球体张角估算，并非特定日期的观测值。',29,I);
  p.speaker('视直径约为直径除以距离，弧度再换算成度。实际距离变化，所以名义值不代表每一次。')
 },
 pair(p){
  T(p,104,40,1700,'月地距离在变，月亮看起来也时大时小',74,I);
  T(p,109,177,1690,'假设日月中心对齐。下图放大了两者视直径的差异。',36,B);
  for(const [i,size] of [1.03,.89].entries()){
   const x=505+i*873;
   p.art(x-317,233,634,528,svg(634,528,(i?'':repeat(260,j=>{const a=2*pi*j/260,l=196+54*(.5+.5*Math.sin(14*a)*Math.sin(7*a));return L(317+195*Math.cos(a),264+195*Math.sin(a),317+l*Math.cos(a),264+l*Math.sin(a),I,1.8,'opacity=".48"')}))+star(317,264,185,0,size)+C(317,264,size*185,'none','stroke="#BECBD6" stroke-width="2"')),'中心对齐时的相对轮廓示意');
   T(p,x-404,780,808,i?'日环食':'日全食',54,Y,face,{align:'center'});
   T(p,x-413,892,826,i?'月面看起来小一圈，亮边仍然可见。':'月面盖住整个光球层，日冕显现。',36,I,face,{align:'center'})
  }
  p.speaker('两图均假设中心对齐。日冕是太阳的外层大气。强调示意图夸大差异。')
 },
 safe(p){
  T(p,98,88,1720,'看投影，别把眼睛凑近针孔。',90,I);
  p.art(104,299,1690,479,svg(1690,479,projector(1690,479)),'背朝太阳，把针孔投影落在屏上');
  T(p,105,835,1720,'背对太阳，让阳光穿过纸板上的小孔，在另一张白纸上找到太阳的像。',43,I);
  T(p,108,962,1700,'NASA · Eclipse Viewing Safety　 /　日偏食、日环食全程不可裸眼直视，普通太阳镜不能替代日食眼镜。',28,B)
 },
 log(p){
  p.bg='#241912';T(p,110,79,1700,'从初亏到复圆，光还剩多少？',85,'#FCEFD5',song);
  p.art(70,313,1780,457,svg(1780,457,repeat(7,i=>star(136+251*i,215,108,2.01-.67*i,1.01,'#241912','#F9F0D8',false)+(i===3?C(889,215,108,'none','stroke="#F9F0D8" stroke-width="2"'):'')+label(136+251*i,412,['初亏','','','食甚','','','复圆'][i],29,'#FFF4D9'))),'从初亏至复圆的示意阶段，非均匀时间轴');
  T(p,112,903,1700,'观测手记　 /　模拟接触印样，按阶段排列。画面与时间均非实测。',34,'#DEB69A')
 },
 test(p){
  p.bg='#FF704E';T(p,97,103,1730,'一张纸，挡住多大的世界？',103,N,face,{bold:true});
  p.art(92,355,795,380,twin(0),'移近');p.art(1005,355,795,380,twin(1),'移远');
  T(p,100,908,1720,'试着遮住墙上的画。纸片大小没变，挡住的范围却变了。',45,N)
 },
 hook(p){
  T(p,72,88,930,'月亮这么小，\n怎么遮住太阳？',107,I,face,{bold:true,leading:1.44});
  p.art(65,402,950,878,svg(950,878,ticks(475,435,397)+star(475,435,365,.42,1.03)),'月面遮住一部分亮盘');
  T(p,75,1303,930,'从一张纸片开始，读懂日食。',43,Y)
 },
 near(p){
  T(p,68,80,940,'把纸片拿近一点',91,I);
  T(p,70,260,930,'试着遮挡墙上的一幅画。\n越靠近眼睛，纸片占的角度越大。',49,I);
  [0,1].forEach(i=>{p.shape(69,465+i*430,938,395,'#FF916A');p.art(125,470+i*430,820,388,twin(i),'看同一张纸片的两种夹角')})
 },
 math(p,{facts:{moon,sun}}){
  T(p,69,75,940,'在天空里，\n它们几乎一样大',93,I,face,{bold:true});
  [sun,moon].forEach((f,i)=>{
   T(p,76,464+330*i,260,i?'月球':'太阳',50,Y);
   T(p,346,374+330*i,645,angle(f).toFixed(2)+'°',170,I,latin);
   T(p,78,633+330*i,925,i?'直径约 3,480 公里，距离约 38 万公里。':'直径约 140 万公里，距离约 1.5 亿公里。',43,B)
  });
  T(p,75,1100,935,'太阳的直径约是月球的 400 倍，\n可它也远了近 400 倍。',48,I);
  T(p,77,1314,929,'依据 NASA 日月资料估算视直径，数值随距离改变。',32,B)
 },
 ring(p){
  T(p,73,79,930,'金环从哪里来？',95,I);
  p.art(85,300,910,735,svg(910,735,ticks(455,365,338)+star(455,365,307,0,.91)),'月球视直径较小时留下金环');
  T(p,77,1082,920,'当日月中心对齐，月面恰好小一点，\n太阳边缘就露出一圈，形成日环食。',46,I);
  T(p,77,1310,930,'示意图放大了差异。日环食全程不可裸眼直视。',34,Y)
 },
 pin(p){
  T(p,71,89,945,'背对太阳，\n也能看到日食',101,I,face,{bold:true});
  p.art(62,469,958,332,svg(1690,479,projector(1690,479,54)),'针孔投影');
  T(p,73,860,930,'让阳光穿过纸板小孔，\n把像投到另一张白纸上。\n眼睛只看白纸，别透过小孔看太阳。',47,I);
  T(p,72,1227,940,'普通太阳镜不能用来直视太阳。\n来源　NASA · Eclipse Viewing Safety',37,Y)
 },
 print(p){
  p.art(0,0,1080,1440,svg(1080,1440,star(540,523,453,0,.938)+ticks(540,523,477,0,2*pi,200)),'日环食示意');
  T(p,57,1000,999,'一线之差',170,Y,face,{bold:true,leading:1.45});
  T(p,70,1288,940,'日环食示意　 /　月球的视直径略小于太阳。',38,I)
 }
};
function projector(w,h,s=32){
 return P('M80 50L849 240L80 430Z',S)+P('M849 240L1570 62L1570 418Z',S)+
 L(80,50,1570,418,Y,4)+L(80,430,1570,62,Y,4)+
 R(833,0,30,225,I)+R(833,255,30,224,I)+R(1568,10,20,450,I)+
 star(153,240,115,.7,1,N,Y,false)+star(1436,240,91,-.7,1,S,Y,false)+label(651,101,'针孔纸板',s,I)+label(1340,455,'白纸接像',s,I)
}
module.exports={solar:id=>compose(spec,id,render),star,ticks};
