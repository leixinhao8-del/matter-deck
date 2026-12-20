'use strict';
const {compose}=require('../core/project.cjs');
const {T,svg,P,R,L,C,repeat,face,latin,mono}=require('./draw.cjs');
const {suffix}=require('../core/render.cjs');
const K='#151815',Y='#F9FF54',B='#F5F4ED';
function mark(c){return svg(660,660,repeat(6,i=>P('M'+(i*87+155)+' '+(i*25)+'h56l-150 530h-56Z',c)))}
const img=(p,id,n,x,y,w,h)=>p.image(x,y,w,h,'dist/studio/'+id+'/'+suffix(n-1)+'.jpg',id+' 作品第 '+n+' 页');
const bold={bold:true,leading:1.4};
function top(p,s,col=K){p.art(66,68,46,46,mark(col),'Matter');T(p,131,60,884,s,37,col,face,bold)}
function foot(p,s,col=K){T(p,66,1202,960,s,42,col)}
const art={
 launch(p){
  p.bg=Y;p.art(1112,123,731,731,mark(K),'六张纸依次滑开');
  T(p,88,84,1018,'Matter\nDeck',262,K,latin,{bold:true,leading:1.24});
  T(p,108,819,1490,'Design follows the subject.',70,K,latin,bold);
  T(p,109,952,1500,'为 Codex 设计的视觉创作 Skill',36,K);
 },
 print(p){
  p.bg=K;T(p,57,25,960,'Matter Deck',153,Y,latin,{bold:true,leading:1.25});
  p.art(0,240,1080,925,svg(1080,925,repeat(6,i=>P('M'+(132+i*160)+' '+(12+i*72)+'h130l-246 552h-130Z',Y))),'放大的纸页错位标志');
  T(p,64,1214,972,'Design follows the subject.',66,B,latin,{bold:true,leading:1.25});
  T(p,66,1320,968,'Deck     Social     Photo     Poster     Motion',40,B,latin)
 },
 social(p){
  p.bg=Y;top(p,'Matter Deck    /    设计手记');
  T(p,54,176,979,'我把同一道题\n排了三遍。',133,K,face,bold);
  img(p,'lab',2,80,609,718,404);img(p,'lab',3,190,750,722,407);img(p,'lab',1,280,915,727,409);
 },
 alt(p){
  p.bg='#0B152D';top(p,'Matter Deck    /    设计手记',B);
  p.art(0,230,1080,760,svg(1080,760,C(535,380,370,'#FFDA56')+C(562,392,348,'#0B152D')),'一圈光');
  T(p,60,1019,990,'一张日食海报，\n我删掉了什么？',119,B,face,bold)
 },
 focus(p){top(p,'起点');T(p,62,196,981,'月亮那么小，\n怎么遮住太阳？',108,K,face,bold);
 img(p,'science',1,64,574,952,536);foot(p,'我想让人先猜答案。于是把月亮挪到\n太阳前面，只露出一弯光。')},
 lab(p){p.bg=K;top(p,'三种讲法',Y);
 ['顺着光线\n找影子','顺着时间\n看缺口','拿张纸片\n试一试'].forEach((s,i)=>{img(p,'lab',i+1,64,181+406*i,620,349);T(p,741,266+i*406,320,s,56,B,face,bold)})},
 explain(p){top(p,'图解');T(p,58,175,970,'把眼睛放回图里',102,K,face,bold);
 img(p,'lab',3,64,414,952,536);T(p,65,1060,955,'同一张纸片，拿近就能挡住更多东西。\n画出眼睛到纸片两端的连线，读者就能\n看见那个变大的角。',45,K)},
 move(p){p.bg=K;top(p,'翻页顺序',Y);T(p,62,176,967,'先动手，再算数',96,B,face,bold);
 img(p,'eclipse',2,58,442,472,630);img(p,'eclipse',3,550,442,472,630);
 foot(p,'手机上没有老师帮忙讲。前一张可以跟着做，\n后一张再把太阳和月亮的数字放在一起。',B)},
 compare(p){top(p,'同一个问题，两种排法');T(p,58,176,973,'字还读得清吗？',105,K,face,bold);
 p.shape(62,430,456,608,'#CCCFC5');img(p,'science',4,62,604,456,257);img(p,'eclipse',4,557,430,456,608);
 T(p,64,1062,467,'横版直接缩放',42,K);T(p,559,1062,474,'竖版重新编排',42,K);
 foot(p,'两边一样宽。右边只讲金环怎么形成，\n多出的空间留给图和解释。')},
 distance(p){p.bg='#0B152D';top(p,'展厅入口',B);img(p,'poster',1,220,178,640,853);
 T(p,66,1075,979,'退到三米外看',78,B,face,bold);foot(p,'我拿掉了数字、光路和推导。只留一道光，\n让人走近，再读下面那句话。',B)},
 other(p){top(p,'换一个题目');T(p,58,172,965,'电影院里，\n光从幕缝里消失。',95,K,face,bold);img(p,'film',3,64,529,952,536);foot(p,'拍电影要看时间。三张分镜用同一个机位，\n让幕布一点点合上。')},
 use(p){p.bg=Y;top(p,'使用示例');T(p,57,199,978,'给 Codex 的\n第一句话',111,K,face,bold);
 T(p,64,606,954,'“用 $matter-deck 读这份资料。\n给初中生讲五分钟，先画出最难\n解释的地方，再做五页演示。”',54,K);
 T(p,64,1064,969,'github.com/leixinhao8-del/matter-deck',46,K,latin,bold);
 foot(p,'把上面的网址发给 Codex，让它帮你安装。\n装好后，附上资料就可以试了。')},
 start(p){T(p,86,60,1730,'一堂讲日食的课，从哪里开始？',83,K,face,bold);
 for(let i=0;i<3;i++){img(p,'lab',i+1,89+584*i,300,568,320);T(p,88+i*584,684,562,['追光路','看一段时间','做一次实验'][i],53,K,face,bold)}
 T(p,88,917,1730,'这次要讲影子落在何处，先用光路。手机上给读者留了一个用纸片就能做的实验。',39,K)},
 spread(p){p.bg=K;T(p,88,56,1730,'同一个问题，三种观看距离',78,Y,face,bold);
 img(p,'science',2,88,305,861,484);img(p,'eclipse',2,1015,270,410,547);img(p,'poster',1,1460,270,410,547);
 ['课堂上逐线讲解','手机上跟着做','门口看一圈光'].forEach((s,i)=>T(p,[88,1015,1460][i],884,416,s,41,B))},
 range(p){T(p,88,60,1710,'换了题目，先换提问方式',85,K,face,bold);
 img(p,'economy',3,88,280,838,472);img(p,'film',3,982,280,838,472);
 T(p,88,811,843,'比较收入，用同一个零点。',50,K);T(p,982,811,838,'讲时间，盯住同一条过道。',50,K)},
 close(p){p.bg=Y;T(p,94,77,1715,'从一份材料开始',94,K,face,bold);T(p,94,337,1730,'“用 $matter-deck 帮我给中学生讲日食。\n先试三种讲法，再把选中的方案做成演示和组图。”',65,K);
 T(p,94,748,1700,'PPTX 可改文字、表格和基础条形图。复杂插图单独成图，回源文件修改。',43,K);
 T(p,94,943,1700,'github.com/leixinhao8-del/matter-deck',37,K)}
};
function edition(mode,canvas,intent,keys,titles){
 return {mode,canvas,intent,beats:keys.split(' ').map((k,i)=>[k,titles.split('|')[i],['preview']])}
}
const product={
 brief:{subject:'Matter Deck',mode:'studio',goal:'用作品解释怎样选择形式',audience:'做提案和知识分享的创作者',situation:'产品演示与手机浏览',constraints:['保留原仓库名','只展示本机产生的实物']},
 facts:[{id:'preview',type:'design',claim:'用同一课在三种距离的设计选择说明编辑思路。'}],
 dna:{clue:'稿纸层叠后错开',palette:{paper:B,ink:K,signal:Y},type:[latin,face],grid:'左侧开本线，作品等比展示',motion:'纸页沿同一方向逐次抽出',evidence:['preview'],rationale:'品牌在边上做记号，作品保持自己的色彩。'},
 targets:{
 launch:edition('deck','deck','产品演示','launch start spread range close','字标|试稿依据|跨媒介|跨主题|使用'),
 print:edition('poster','social','产品海报','print','纸页'),
 social:edition('social','social','设计手记','social focus lab explain move compare distance other use','三版试稿|起点|三个结构|画视角|先体验|缩小对比|删减|换个题目|上手'),
 'social-b':edition('social','social','实验封面','alt','从光环提问')
 }};
module.exports={brand:id=>compose(product,id,art),mark};
