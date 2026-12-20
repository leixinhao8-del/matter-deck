'use strict';
const {compose}=require('../core/project.cjs');
const {T,svg,R,L,C,P,repeat,face,latin,song,mono}=require('./draw.cjs');
const source='https://www.stats.gov.cn/sj/zxfb/202502/t20250228_1958817.html';
const income=[
 ['全国',41314,34707,5.3,5.1],
 ['城镇',54188,49302,4.6,4.4],
 ['农村',23119,19605,6.6,6.3]
];
const groups=[9542,21608,33925,53359,98809];
const num=n=>n.toLocaleString('en-US');
const [_,avg,mid]=income[0],gap=avg-mid;
const G='#004D3A',D='#082D24',W='#FCFEF8',A='#ACEDC3',E='#D9F0E5';
function note(p,text){
 T(p,94,929,1740,text,31,G);
 T(p,94,998,1740,'来源　国家统计局《中华人民共和国 2024 年国民经济和社会发展统计公报》第九节，2025 年 2 月 28 日。',26,D);
 p.speaker(source+'\n'+text);
}
const stats={
 brief:{subject:'两条收入线',mode:'studio',audience:'讨论居民收入的编辑',goal:'正确选择报道使用的统计量',situation:'选题会，附可回读的统计口径',constraints:['保留年份、单位、分组、来源']},
 facts:[{id:'income',type:'fact',source,claim:'2024 年居民人均可支配收入，地区、平均数、中位数、名义增速与实际增速',income},{id:'groups',type:'fact',source,claim:'五等份收入分组，组内人均可支配收入，元',groups}],
 dna:{clue:'同一条数轴，两处落点',evidence:['income','groups'],palette:{paper:W,ink:D,accent:G},type:face,grid:'左对齐数据栏和解释栏',motion:'由问题移至证据',rationale:'把两个位置的差距做成可量的标记，再拆开口径。'},
 targets:{economy:{mode:'deck',canvas:'deck',intent:'统计公报读法',beats:[['cover','两个数都对吗？',['income']],['gap','定义和差值',['income']],['bars','五等份组的均值',['groups']],['table','城乡口径与增长',['income']],['edit','编辑的选择',['income','groups']]]}}
};
function economy(id){return compose(stats,id,{
 cover(p){
 p.bg=G;
 T(p,85,70,1710,'中国居民人均可支配收入     /     2024',44,A);
 T(p,73,219,1760,num(mid)+'  与  '+num(avg),165,W,face,{bold:true});
 T(p,88,480,1640,'同一年，为什么有两条收入线？',76,W);
 const x=v=>v/50000*1730;
 p.art(94,664,1730,226,svg(1730,226,repeat(201,i=>L(i*8.64,190,i*8.64,i%20?135:87,'#64AA90',2))+R(x(mid),28,x(avg)-x(mid),162,A)+L(x(mid),0,x(mid),219,W,6)+L(x(avg),0,x(avg),219,W,6)),'从 0 到 5 万元，两道刻线分别为中位数与平均数');
 T(p,94,934,500,'0 元',36,W);T(p,1030,934,790,'50,000 元',33,W,face,{align:'right'});
 p.speaker(source)
 },
 gap(p){
 T(p,90,65,1760,'平均数比中位数高出 '+num(gap)+' 元',76,D,face,{bold:true});
 for(const [i,[caption,n,expl]] of [['中位数',mid,'按人均收入给调查户排序，\n看排在中间的住户。'],['平均数',avg,'把可支配收入加总，\n再按人数平均。']].entries()){
 let x=95+891*i;p.shape(x,271,839,10,G);
 T(p,x,329,800,caption+'（元）',40,G);
 T(p,x,402,840,num(n),145,D,latin);
 T(p,x,701,829,expl,44,D)
 }
 note(p,'两者相差 '+num(avg)+' − '+num(mid)+' = '+num(gap)+' 元。这是同一年的两种统计量，不能当作增收金额。')
 },
 bars(p){
 T(p,90,62,1760,'五个收入组，组内平均值差多远？',76,D,face,{bold:true});
 p.chart(94,258,1160,586,{labels:['低收入组','中间偏下组','中间收入组','中间偏上组','高收入组'],values:groups,unit:'2024 年人均可支配收入（元）',source},{size:34,accent:G,color:D});
 p.shape(1324,247,493,589,E);
 T(p,1365,308,428,'约 '+(groups.at(-1)/groups[0]).toFixed(1)+' 倍',66,G,face,{bold:true});
 T(p,1365,469,418,'最高组与最低组的\n人均收入之比。\n\n图中的数字是组均值，\n不能当作入组门槛。',36,D);
 note(p,'按调查户人均收入从低到高排序，等分为五组。比值由图中两端的组均值计算。')
 },
 table(p){
 T(p,90,62,1760,'农村居民收入增速更快，水平仍低于城镇',76,D,face,{bold:true});
 T(p,94,226,1700,'2024 年居民人均可支配收入，增速以各地平均数与上年比较。',40,G);
 p.table(94,362,1725,440,[['常住地','平均数（元）','中位数（元）','名义增长','实际增长'],...income.map(([k,a,b,c,d])=>[k,num(a),num(b),c+'%',d+'%'])],{size:39,color:D,accent:A});
 note(p,'扣除价格因素，农村居民人均可支配收入实际增长 6.3%，比城镇高 1.9 个百分点。')
 },
 edit(p){
 p.bg=E;T(p,89,84,1730,'标题里，该用哪一个数？',90,D,face,{bold:true});
 for(const [i,[q,a]] of [['全国平均到每人有多少？','用平均数，41,314 元。'],['排在中间的调查户呢？','用中位数，34,707 元。'],['有多少人没达到平均数？','仅凭这两项，算不出具体比例。']].entries()){
 let y=350+i*166;p.shape(94,y-32,1720,2,G);T(p,94,y,816,q,50,G);T(p,952,y,880,a,49,D,face,{bold:true})
 }
 note(p,'这些数值描述的是全年可支配收入。工资只是收入的一部分。')
 }
})}
const night='#140F13',wine='#461D1F',cream='#FFE1AC',red='#FF7345';
function still(t){
 const path=repeat(30,i=>{
 let z=(i/30)**1.8;let y=545+z*534;let w=44+z*105;
 return repeat(24,j=>{let x=960+(j-11.5)*w+(j<12?-1:1)*(60+92*z);
 return '<g transform="translate('+x+' '+y+') scale('+w/48+')">'+P('M-22 40 V0 Q-22 -10 -12 -10 H12 Q22 -10 22 0 V40Z',i%2?'#230F12':'#1B0D11','#69231E',1)+L(-14,-8,15,-8,'#BB4930',1)+'</g>'})
 });
 const k=[1,.46,.012,0][t],x=960-455*k;
 return svg(1920,1080,R(0,0,1920,1080,night)+
 P('M0 0H1920L1460 134H460Z','#311618')+
 repeat(35,i=>L(i*59,0,460+i*29,134,'#170F10',6))+
 repeat(2,i=>'<g transform="translate('+(i*1920)+' 0) scale('+(i?-1:1)+' 1)">'+P('M0 0L460 134V545L0 870Z',wine)+repeat(10,j=>L(j*47,23+j*12,j*47,858-j*33,'#200F12',17))+'</g>')+
 R(462,124,996,421,'#360F11')+
 repeat(56,i=>R(466+i*17.7,130,8,409,i%3?'#551913':'#6F2014'))+
 R(x,146,910*k,375,cream)+P('M904 522L1016 522L1420 1080H500Z','#501815')+
 repeat(22,i=>{let a=i/21,y=537+545*a*a;return L(960-60-410*a*a,y,960+60+410*a*a,y,'#1F0C0E',2+6*a)})+
 (k?P('M'+x+' 521 H'+(1920-x)+'L'+(960+720*k)+' 1080H'+(960-780*k)+'Z','#D66A32'):'')+path+
 (t&&t<3?'<g transform="translate('+(t===1?940:958)+' '+(t===1?774:596)+') scale('+(t===1?1.3:.76)+')">'+C(0,-147,14,night)+P('M-12 -134L-26 -119L-31 -68L-23 -66L-17 -98L-17 -5L-6 0L1 -61L9 0L20 -1L17 -96L23 -73H31L23 -123L10 -134Z',night)+'</g>':'')+
 R(352,411,44,17,t===3?'#8FBF88':'#768959'))
}
const filmSpec={brief:{subject:'散场',mode:'studio',goal:'为一场没有观众的谢幕定机位',audience:'摄影与声音部门',situation:'短片勘景前的导演提案',constraints:['固定轴线','仅用原创分镜']},facts:[{id:'story',type:'fiction',claim:'最后一晚，放映员走下银幕前的通道，等帷幕合上。'}],dna:{clue:'合拢的幕布是一道竖快门',evidence:['story'],palette:{paper:night,ink:cream,curtain:wine},type:song,grid:'中轴消失点，通道对准幕缝',motion:'亮面从整幅缩成线',rationale:'帷幕遮住银幕时，也遮住了人。'},targets:{film:{mode:'deck',canvas:'deck',intent:'导演提案',beats:['空厅','人物入场','关幕调度','余音'].map((x,i)=>['f'+i,x,['story']])}}};
function film(id){return compose(filmSpec,id,{
 f0(p){p.art(0,0,1920,1080,still(0),'空影院分镜');T(p,520,173,880,'散　場',183,night,song,{align:'center',bold:true});T(p,524,450,872,'LAST  SHOW     /     短片导演提案',28,night,face,{align:'center'})},
 f1(p){p.art(770,0,1150,1080,still(1),'走近银幕的放映员');T(p,94,123,675,'放映员最后一次\n走向银幕。',89,cream,song);T(p,96,553,650,'影院明天拆。她放完最后一场，\n留着灯，从最后一排走向银幕。\n\n电机响起，她的脚步也慢下来。',37,cream);T(p,96,948,850,'镜头一　　28 mm　　固定机位，等她走入光里',30,red)},
 f2(p){p.bg=wine;T(p,86,65,1720,'用一条幕缝，剪掉一个人。',78,cream,song);
 [0,1,2].forEach((t,i)=>{let x=91+i*582;p.art(x,316,572,322,still(t),'分镜 '+t);T(p,x,711,564,['00″    空镜，电机启动','08″    她挡住一部分光','17″    最后一线光碰到她'][i],34,cream)});
 T(p,92,923,1720,'沿中轴拍摄，机位不动。幕布向内收时压住座椅的反光，保留后墙的暗红。',37,cream)},
 f3(p){p.art(0,0,1920,1080,still(3),'只剩出口指示灯');p.shape(0,765,1920,315,night);T(p,100,815,1740,'电机停了。出口的灯还亮着。',68,cream,song);T(p,103,950,1600,'镜头二　　切回空厅。留下五秒底噪，再入黑。',32,red)}
})}
module.exports={economy,film,still};
