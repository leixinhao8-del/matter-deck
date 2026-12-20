'use strict';
const path=require('node:path'),fs=require('node:fs');
const {compose,publish}=require('../core/project.cjs');
const {listeningPage}=require('./listen.cjs');
const {Page,build}=require('../scripts/deck.cjs');
const C='#FCE994',F='#82E6D4',G='#FF6940',ink='#26132F';
const pattern='CCCCFFCCGFCC';
const hues={C,F,G};
const project={
 brief:{subject:'听见第九小节',goal:'让入门听众用三句和三个和弦找到十二小节循环。',audience:'刚听蓝调、不熟五线谱的读者',situation:'手机滑读后跟弹或听配套合成示例',constraints:['只讲一种循环','合成练习与历史录音分开','不挪用唱片封套或录音'],mode:'studio'},
 facts:[
  {id:'bars',type:'fact',claim:'十二小节蓝调的一种常见变体末四小节为 V、IV、I、I。',source:'https://en.wikipedia.org/wiki/Twelve-bar_blues#Shuffle_blues'},
  {id:'phrase',type:'fact',claim:'AAB 是蓝调常见歌词结构之一。',source:'https://en.wikipedia.org/wiki/Twelve-bar_blues#Melodic_line'},
  {id:'demo',type:'design',claim:'C 大调简化练习，每小节一个三和弦。',pattern},
  {id:'example',type:'design',claim:'中文三句由本例原创，不翻译旧歌词。'},
  {id:'song',type:'fact',claim:'Bessie Smith 创作并于 1927 年 2 月 17 日录制 Back-Water Blues。',source:'https://doi.org/10.1017/S0261143007001158'},
  {id:'flood',type:'fact',claim:'David Evans 根据史料认为此曲写的是 1926 年圣诞节纳什维尔的洪水。',source:'https://www.cambridge.org/core/journals/popular-music/article/abs/bessie-smiths-backwater-blues-the-story-behind-the-song/D07366864F60C24A7F9D8CD5ED16B357'}
 ],
 dna:{clue:'第三句开头，V 级和弦第一次出现。',evidence:['bars','demo'],palette:{paper:ink,C,F,G},type:'黑体和宽大无衬线数字，唱片信息用衬线斜体。',grid:'曲线表现循环，转直线以后每行四小节，每格一小节。',motion:'配套自制和弦音频每四拍换一格。',rationale:'C、F、G 分别用浅黄、青绿和橙红色。九号橙红楔形对应唯一的 G 和弦，以第九小节连续提示第三句话。'},
 targets:{social:{mode:'social',canvas:{preset:'social',safe:66},intent:'十二小节蓝调入门',beats:[
  ['sleeve','从第九小节听蓝调',['demo','bars'],'找出橙红色扇区。'],
  ['voice','同一句话说两遍',['phrase','example'],'留意第三句何时改变。'],
  ['map','三行，十二个小节',['bars','demo'],'字句排成和弦表。'],
  ['listen','听听最后四小节',['bars','demo'],'放大第三行，听 G 到 F 的转换。'],
  ['record','去听一场真实的雨',['song','flood'],'带着问题和耳朵去听一首历史录音。']
 ]}}
};
const latin={face:'Helvetica Neue',bold:true};
const cn={face:'PingFang SC'};
const t=(p,x,y,w,value,size,c,style={})=>p.text(x,y,w,value,size,c,{...cn,...style});
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s}</svg>`;
function grooves(){
 let a='';
 for(const [i,ch] of [...pattern].entries()){
  // Sector 1 starts at noon. The opening of bar 9 sits at eight o'clock.
  const theta=i*Math.PI/6-Math.PI/2;
  const xy=(r,a)=>[450+r*Math.cos(a),450+r*Math.sin(a)].map(n=>n.toFixed(2)).join(' ');
  const from=theta+.005,to=theta+Math.PI/6-.005;
  const hue=hues[ch];
  for(let r=181;r<449;r+=6){
   a+='<path d="M'+xy(r,from)+'A'+r+' '+r+' 0 0 1 '+xy(r,to)+'" fill="none" stroke="'+hue+'" stroke-width="'+(i===8?5:2.4)+'"/>';
  }
  const [x,y]=xy(146,theta+Math.PI/12).split(' ');
  a+='<text x="'+x+'" y="'+(+y+12)+'" text-anchor="middle" font-size="36" font-weight="bold" font-family="Arial" fill="'+hue+'">'+(i+1)+'</text>';
 }
 return svg(900,900,a+'<circle cx="450" cy="450" r="21" fill="'+G+'"/>');
}
function band(p,y,from,txt=false){
 const chars=pattern.slice(from,from+4);
 for(let i=0;i<4;i++){
  const x=77+232*i;
  p.shape(x,y,224,163,hues[chars[i]]);
  t(p,x+8,y+5,205,chars[i],105,ink,{...latin,align:'center'});
  if(txt)t(p,x+3,y+181,215,String(from+i+1).padStart(2,'0'),40,C,{...latin,align:'center'});
 }
}
const designs={
 sleeve(p){
  t(p,78,72,910,'十二小节蓝调',43,F,{bold:true});
  t(p,71,157,941,'听见第九小节',133,C,{bold:true});
  p.art(108,369,864,864,grooves(),'顺时针依次是十二个小节，九号扇区为唯一的橙红色。');
  t(p,72,1263,934,'找找这一圈里，哪种颜色只出现一次。',45,C);
 },
 voice(p){
  p.bg=C;
  t(p,74,91,930,'试着念这三句。',99,ink,{bold:true});
  const lines=['鞋尖还在敲地板。','鞋尖还在敲地板。','末班车早就走了。'];
  lines.forEach((line,i)=>{
   const y=365+i*232;
   t(p,78,y-45,147,'AAB'[i],148,ink,latin);
   t(p,243,y,760,line,83,ink,{bold:i===2});
  });
  t(p,76,1100,928,'AAB 是蓝调里常见的唱词结构。\n先唱一句，再唱一遍，第三句接话。',48,ink,{leading:1.55});
  t(p,78,1287,920,'中文句子为本页创作，非原曲歌词。',36,ink);
 },
 map(p){
  t(p,75,77,930,'一格，一个小节。',91,C,{bold:true});
  t(p,78,255,920,'用 C、F、G 三个和弦，弹一轮。',52,C);
  for(let i=0;i<3;i++)band(p,416+i*262,4*i,true);
  t(p,79,1244,932,'跟着格子从左往右数，每格打四拍。\n这是简化练习，其他版本的和弦会变。',44,C,{leading:1.45});
 },
 listen(p){
  t(p,67,68,939,'09',285,G,{...latin,leading:1.35});
  t(p,76,479,933,'轮到第三句了。',103,C,{bold:true});
  band(p,723,8,true);
  t(p,77,1041,929,'到这里，第一次弹到 G。\n接着换成 F，再回到 C，留两小节。\n听见那口气松下来了吗？',46,C,{leading:1.62});
 },
 record(p){
  p.bg=F;
  t(p,78,84,925,'接下来，找这首录音听。',57,ink,{bold:true});
  t(p,69,224,936,'Back-Water\nBlues',151,ink,{face:'Baskerville',italic:true,leading:1.38});
  t(p,78,682,921,'Bessie Smith     /     1927.02.17',53,ink,latin);
  t(p,82,863,917,'这首歌里的雨，下在哪里？\n研究者 David Evans 认为，线索指向\n1926 年圣诞节，纳什维尔的那场洪水。',45,ink,{leading:1.62});
  t(p,81,1257,921,'去听她如何唱第二遍。前面的和弦练习\n没有照录这首歌的伴奏。',39,ink,{leading:1.47});
 }
};
async function create(folder){
 const work=compose(project,'social',designs);
 await publish(path.basename(folder),work,null,null,path.dirname(folder));
 const alt=new Page('从末班车听起',F,work.story.canvas);
 t(alt,73,82,939,'十二小节蓝调',54,ink,{bold:true});
 t(alt,76,283,929,'鞋尖还在\n敲地板。',160,ink,{bold:true,leading:1.39});
 t(alt,74,769,929,'末班车早就走了。',98,ink,{bold:true});

 for(let i=0;i<12;i++)alt.shape(79+77*i,1030,67,i===8?214:97,i===8?G:ink);
 t(alt,79,1277,926,'听见第九小节，第三句才开口。',46,ink);
 await build(path.join(folder,'alternate/book'),'听见第九小节',[alt],['png','jpg','svg']);
 fs.writeFileSync(path.join(folder,'listen.html'),listeningPage(pattern,hues,ink));
 fs.writeFileSync(path.join(folder,'发布建议.txt'),'听见第九小节\n\n念三句话，想象脚尖正跟着打一、二、三、四。第三句话进来的时候，试试换一个和弦。\n\n配套 listen.html 里可以播放原创和弦练习。最后一页推荐 Bessie Smith 的《Back-Water Blues》。练习另编，没有使用历史录音和原曲封套。\n\n发布时用主封面或 alternate/01-cover.png 二选一。备用标题「末班车走了，鞋尖还在打拍子」适合从歌词引入。平台不能附 HTML 时，把上段第一句替换成「照着第三张的和弦，每格弹四拍，最后听听 G、F、C、C。」\n\n图片说明\n1. 唱片纹按十二小节分区，九号是唯一的橙红色。\n2. 句子重复两遍，末班车一句接话。\n3. 简化练习 CCCC、FFCC、GFCC。\n4. 最后四小节从 G 回到 C。\n5. 录音推荐与纳什维尔洪水的历史线索。\n');
}
if(require.main===module)create(process.argv[2]||'dist/studio/blues').catch(e=>{console.error(e);process.exitCode=1});
module.exports={create,pattern,project};
