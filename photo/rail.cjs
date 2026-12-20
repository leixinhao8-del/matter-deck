'use strict';
const path=require('node:path'),fs=require('node:fs');
const {Page,build}=require('../scripts/deck.cjs');
const {plan,publish}=require('../core/project.cjs');
const {place,inventory,spread}=require('./index.cjs');
const rail=require('./rail.json');
const title='入夜以前，灯已亮了';
const tasks=['发现轨道边的灯','比较车库里的窗和炉火','跟着钢轨找到人影','对照两种劳动动作','四月，守车即将修好','从工种回到名字'];
const size={preset:'social',safe:64};
const caption={face:'PingFang SC'},roman={face:'Baskerville'};
async function compose(folder){
 const inv=await inventory(rail,__dirname);
 const photos=inv.sequence.map(id=>inv.items.find(p=>p.id===id));
 const night=photos[0].palette[0],ivory='#F5EAD7',amber='#E5B77C',coal=photos[7].palette[0],winter='#DFE3DC';
 const refs=[[0],[1,2],[3],[4,5],[6],[7]];
 const links=['让近处的灯指向远处。','光点变成高窗。','窗格的平行线在雪地里展开。','由远处的人影走近工人的手。','从维修动作跳到四月的收尾。','用人的名字收束。'];
 const project={
  brief:{goal:'从光线追到铁路职工的姓名。',subject:title,audience:'以手机浏览照片的读者',mode:'studio',situation:'档案摄影翻阅笔记',constraints:['不虚构亲历','不补景、不调色，不改人物','以馆藏登记的年月为准']},
  assets:photos.map(a=>({id:a.id,source:a.url,rights:a.rights,credit:a.by,record:a.rightsURL})),
  facts:photos.map(a=>({id:a.id,type:'fact',claim:a.date+' '+a.alt,source:a.rightsURL})),
  dna:{clue:'灯、窗、反光与逐渐显现的人',evidence:photos.map(a=>a.id),palette:{paper:night,ivory,amber,coal,winter},type:'宋体引导观察，黑体记年月，Baskerville 排人名。',grid:'保留黑色片框，大图和非对称双联交替。',motion:'明暗切换，不模拟现场。',rationale:'暗色从暮色、车库和洗漱间的原图取样，暖白和琥珀色由编辑选定，呼应灯和炉火。'},
  targets:{photo:{mode:'photo',canvas:size,intent:'芝加哥铁路档案',beats:tasks.map((t,i)=>['rail-'+(i+1),t,refs[i].map(n=>photos[n].id),links[i]])}}
 };
 const planned=plan(project,'photo');
 const pages=[],placements=[];
 const page=(bg)=>{const p=new Page(planned.story.pages[pages.length].task,bg,planned.story.canvas);pages.push(p);return p};
 const put=(i,box,fit='contain')=>placements.push({page:pages.length,...place(pages.at(-1),__dirname,photos[i],box,fit)});
 const text=(x,y,w,t,pt,c,options)=>pages.at(-1).text(x,y,w,t,pt,c,options);
 const overlay={overlap:'仅落在照片下方暗部，避开前景信号灯和光迹'};
 page(night);
 put(0,[0,0,1080,1440],'cover');
 text(84,1030,926,'入夜以前，灯已亮了',96,ivory,overlay);
 text(89,1219,909,'芝加哥铁路影像     1942 — 1943',37,ivory,{...overlay,...caption});
 text(89,1281,880,'Photography by Jack Delano',38,ivory,{...overlay,...roman});

 page(photos[1].palette[0]);
 text(69,106,938,'光是从哪里进来的？',88,ivory);
 text(74,277,935,'一边，天光穿过整排高窗。\n另一边，一簇火照亮了车轮。',45,amber,{...caption,leading:1.55});
 put(1,[0,513,537,694]);put(2,[543,513,537,694]);
 text(73,1273,935,'1942 年 12 月     机车修理车间与扇形车库',36,ivory,caption);

 page(winter);
 put(3,[82,52,916,1154]);
 text(88,1236,922,'沿着铁轨往下看，能找到几个人？',54,night);
 text(92,1321,910,'1942 年 12 月     芝加哥编组场',36,night,caption);

 page(photos[5].palette[0]);
 put(4,[50,58,886,664],'cover');
 put(5,[578,752,454,580]);
 text(80,798,455,'手上那点力',74,ivory);
 text(84,958,463,'调车员的手指\n停在开关旁。\n\n工人给机车\n加注润滑脂。',43,ivory,{...caption,leading:1.54});
 text(85,1312,477,'1942 年 12 月',36,amber,caption);

 page('#F4EBDB');
 text(79,100,925,'四月，一节红守车',92,coal);
 text(84,277,930,'1943 年    普罗维索编组场',37,'#7F2D1B',caption);
 put(6,[0,404,1080,831]);
 text(81,1282,928,'车顶上，还有人在做最后的修整。',46,coal);

 page(coal);
 text(81,110,905,'最后一张，知道了他的名字。',66,ivory);
 text(84,246,925,'Joseph Klesken',82,amber,roman);
 put(7,[44,406,992,779]);
 text(83,1231,925,'1943 年 4 月，约瑟夫在收工后洗漱。',45,ivory);
 text(85,1313,923,'Jack Delano    /    Library of Congress, FSA–OWI',37,ivory,roman);

 for(const [i,beat] of planned.story.pages.entries()){
  const placed=placements.filter(a=>a.page===i+1).map(a=>a.id);
  if(JSON.stringify(beat.refs)!==JSON.stringify(placed))throw Error('Image order differs from sources on '+beat.key);
 }
 const report=await publish(path.basename(folder),{...planned,pages},null,null,path.dirname(folder));
 const alt=new Page('暮色与铁道',ivory,size);
 alt.text(76,67,930,'铁路入夜',128,night,{bold:true,leading:1.62});
 alt.text(80,292,924,'芝加哥     1942 — 1943',45,night,caption);
 place(alt,__dirname,photos[0],[251,392,759,978],'contain');
 alt.text(79,395,151,'Jack\nDelano',43,night,roman);
 await build(path.join(folder,'alternate/book'),'铁路入夜',[alt],['png','jpg','svg']);
 const leaves=['左','右'].map(s=>new Page('四月的守车 · '+s,night,{width:512,height:788}));
 const gatefold=spread(...leaves,__dirname,photos[6]);
 await build(path.join(folder,'spread/book'),'跨页试样',leaves,['png','pdf']);
 const payload={gatefold,
  brief:{title,purpose:'从光线追到铁路职工的姓名，做一篇档案摄影翻阅笔记。',audience:'以手机浏览照片的普通读者',constraint:'无私照、不虚构亲历、不修饰原片或自动补景。'},
  dna:{motif:'灯、窗、反光和从远处显现的人',palette:[night,ivory,amber,winter,coal],type:'宋体引导观察，黑体记地点和时间，姓名采用 Baskerville。',editing:'暗场两页，转到雪地，近看人和手，再跳至四月。第一个亮点在远处，最后一个亮点是人名。'},
  narrative:tasks.map((task,i)=>({task,photos:placements.filter(p=>p.page===i+1).map(p=>p.id)})),
  sources:inv,placements,checks:report.passes.length
 };
 fs.writeFileSync(path.join(folder,'editorial.json'),JSON.stringify(payload,null,2)+'\n');
 fs.writeFileSync(path.join(folder,'发布建议.txt'),title+'\n\n第一眼看见的是铁路边的灯，后来才发现雪地里有人。最后一张底片的说明里，还有一个完整的名字。\n\n摄影 Jack Delano。芝加哥，1942 年 12 月、1943 年 4 月。美国国会图书馆 FSA/OWI 馆藏。组图依观察顺序编排，并非同一天或同一人的经历。\n\n备用标题「铁路入夜」。发布时 alternate/01-cover.png 可以替换主封面，不与主封面连用。spread 是独立跨页试样，不加入组图。\n\n图片说明\n'+payload.narrative.map((b,n)=>(n+1)+'. '+b.photos.map(id=>photos.find(a=>a.id===id).alt).join(' ')).join('\n')+'\n');
}
if(require.main===module)compose(process.argv[2]||'dist/studio/photo').catch(e=>{console.error(e);process.exitCode=1});
module.exports={compose};
