// A commissioned cut assembled with Motion primitives. 1080 is the short edge.
// Individual shots are pure functions of the frame index. No CSS clock or media seek.
window.matterLaunch=(api,s,f)=>{
  const {c,W,H,vertical:v,media,project,mix,clamp,save,ramp,text,rect,disk,stroke,image,clip}=api;
  const {ink:K,highlight:Y,paper:P,space:B,sun:S}=project.palette;
  const R=(a,b,e)=>ramp(f,a,b,e),T=f/(s.frames-1),CX=W/2,CY=H/2;
  const slide=(x,y,draw)=>save(()=>{c.translate(x,y);draw()});
  const alpha=(a,draw)=>save(()=>{c.globalAlpha=clamp(a);draw()});
  const type=(str,x,y,size,col,align='left',weight=500,space=0)=>text(str,x,y,size,col,{align,weight,space});
  const middle=(str,x,y,size,col,weight=500,space=0)=>type(str,x,y,size,col,'center',weight,space);
  const hair=(x,y,u,t,col,line=2,p=1)=>stroke([[x,y],[u,t]],col,line,p);
  const card=(id,x,y,w,h,shade=true)=>save(()=>{
    const im=media[id],k=Math.min(w/im.width,h/im.height),a=k*im.width,b=k*im.height;
    if(shade){
      c.shadowColor='rgba(2,5,20,.22)';c.shadowBlur=24;c.shadowOffsetY=12;
    }
    c.drawImage(im,x-a/2,y-b/2,a,b);
  });
  const label=(str,x,y,size,col,t=0,n=18,align='left')=>{
    const d=R(t,t+n,'out');
    clip(0,y-size*1.13,W,size*1.42,()=>type(str,x,y+(1-d)*size*1.48,size,col,align,600,-size*.033));
  };
  // The six quadrilaterals of studio/brand.cjs, centered around (330,330).
  const mark=(x,y,u,col)=>save(()=>{
    c.translate(x,y);c.scale(u/16,u/16);c.translate(-330,-330);c.fillStyle=col;
    for(let i=0;i<6;i++){
      const a=i*87+155,b=i*25;
      c.beginPath();c.moveTo(a,b);c.lineTo(a+56,b);
      c.lineTo(a-94,b+530);c.lineTo(a-150,b+530);c.closePath();c.fill();
    }
  });
  const ring=(x,y,r,a,b,col,w=2)=>{c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()};
  function open(){
    const x=v?72:92,ys=v?[147,381,526,1116]:[119,346,479,829];
    mark(x+27,ys[0]-22,1.45,K);
    type('Matter Deck    /    Codex Skill',x+86,ys[0],v?45:42,K,'left',600);
    type('给 Codex 一份资料',x,ys[1],v?97:96,K,'left',650,-4);
    label('能拿到什么？',x,ys[2],v?132:126,K,-5,14);
    const u=R(-10,28,'out');
    const x0=v?540:1442,y0=v?971:512,w=v?930:772,h=w*.5625;
    for(const j of [2,1,0]){
      const a=x0+(v?0:1)*j*24*u,b=y0+j*(v?34:26)*u;
      card(['deckA','deckB','deckC'][j],a,b,w,h);
    }
    const yy=v?1483:736;
    type('$matter-deck    /    日食资料',x,yy,v?40:34,K);
    const str='做 5 页 PPT、手机图文和海报。';
    const size=v?55:49;
    c.font='600 '+size+'px "PingFang SC",sans-serif';
    const n=Math.min(str.length,Math.floor(R(2,36,'linear')*str.length)+2);
    const line=str.slice(0,n);
    type(line,x,yy+99,size,K,'left',600);
    const measured=c.measureText(line).width;
    if(f<48)rect(x+measured+6,yy+99-size,5,size+4,K);
  }
  function result(){
    const x=v?68:86;
    type('这份日食资料，做了三件作品',x,v?203:132,v?70:83,K,'left',600,-2);
    const positions=v?[[540,591,858,483],[303,1324,418,558],[777,1324,418,558]]:
      [[462,512,774,435],[1123,512,464,619],[1639,512,464,619]];
    positions.forEach(([cx,cy,w,h],i)=>{
      const r=R(-10+9*i,22+9*i,'out'),y=cy+(1-r)*730;
      alpha(r,()=>{
        card(['deckA','cardsB','poster'][i],cx,y,w,h);
        middle(['5 页 PPTX','5 张手机图文','1 张海报'][i],cx,y+h/2+(v?78:75),v?49:46,K,620,-1)
      })
    });
    if(!v)type('Matter Deck',W-80,114,37,K,'right',600);
  }
  function lab(){
    if(v)label('一个问题，三种讲法。',68,192,88,K,-9,18);
    else label('一个问题，三种讲法。',95,157,102,K,-9,18);
    const captions=['光路剖面','观察日志','对照实验'];
    for(let i=0;i<3;i++){
      const q=R(9+i*16,44+i*16,'out');
      const w=v?747:568,h=w*.5625;
      const x=v?599+1100*(1-q):384+i*577,y=v?515+i*515:553+835*(1-q);
      card(['labA','labB','labC'][i],x,y,w,h,false);
      if(v){
        alpha(q,()=>{type('0'+(i+1),65,y-109,78,K,'left',500,-4);
          for(let j=0;j<4;j++)type(captions[i][j],76,y-34+j*52,42,K)});
      }else{
        alpha(q,()=>{middle(captions[i],x,y+h/2+81,45,K)});
      }
    }
    if(!v)alpha(R(53,82),()=>type('Matter Deck',W-90,971,36,K,'right',600,-1));
  }
  function deck(){
    const center=v?949:550;
    const pos=R(12,42)+R(52,82);
    label('PPT 里，文字能改。',82,v?232:111,v?91:61,P,0,18);
    const w=v?932:1245,h=w*.5625;
    for(let i=0;i<3;i++){
      const d=i-pos;
      const x=v?CX:CX+d*(w+38),y=v?center+d*(h+41):center;
      const k=1-.095*clamp(Math.abs(d));
      clip(0,v?315:172,W,v?1250:770,()=>alpha(1-.69*clamp(Math.abs(d)),()=>card(['deckA','deckB','deckC'][i],x,y,w*k,h*k,false)));
    }
    for(let i=0;i<3;i++){
      const x=CX+(i-1)*(v?289:378),y=v?1720:1011;
      const q=1-clamp(Math.abs(pos-i));
      alpha(.28+.72*q,()=>{
        middle(['提问','看光路','比大小'][i],x,y,v?48:34,q>.5?Y:P,500);
      });
    }
  }
  function cards(){
    label('手机图文，重新排。',76,v?202:139,v?99:94,K,-9,18);
    const left=v?[306,774,306]:[423,960,1496],top=v?[593,1027,1461]:[614,614,614];
    for(let i=0;i<3;i++){
      const q=R(-4+i*16,40+i*16,'out'),w=v?443:493;
      const x=left[i]+(v?(1-q)*(i===1?880:-880):0),y=top[i]+(v?0:(1-q)*889);
      card(['cardsA','cardsB','cardsC'][i],x,y,w,w*1.334);
    }
    if(!v)alpha(R(17,40),()=>type('3 : 4',W-101,134,46,K,'right',500));
  }
  function poster(){
    const q=R(0,37,'out'),w=(v?886:698)*(1+1.18*(1-q));
    const x=v?CX:mix(CX,1298,q),y=v?1109:CY;
    if(!v){
      label('海报，',97,483,154,P,8,17);
      label('先看轮廓。',97,669,154,S,14,18);
    }else label('海报，先看轮廓。',76,319,107,P,12,17);
    card('poster',x,y,w,w*4/3);
  }
  function site(){
    const i=f<22?0:f<55?1:2;
    const w=v?788:1350,h=v?w*850/480:w*900/1440;
    const x=v?CX:1158,y=v?1024:CY;
    if(v){
      label('打开离线网页',72,210,84,P,0,14);
    }else{
      type('离线网页',76,176,55,P,'left',600);
    }
    const labelNames=['演示','组图','海报'];
    const tag=(v?'port':'land')+i;
    clip(x-w/2,y-h/2,w,v?h*.92:h,()=>card(tag,x,y,w,h,false));
    // Point only to real targets measured by capture.cjs in each viewport.
    for(const [j,frame] of [[1,22],[2,55]]){
      const {box,width,height}=project.controls[tag.slice(0,4)+j];
      const X=x-w/2+w*(box.x+.78*box.width)/width;
      const Z=y-h/2+h*(box.y+.64*box.height)/height;
      const progress=R(frame-5,frame+11,'sine');
      if(progress>0&&progress<1)alpha(Math.sin(Math.PI*progress),()=>{
        ring(X,Z,6+progress*(v?46:23),0,Math.PI*2,f<frame?K:Y,v?4:3);
      });
    }
    for(let j=0;j<3;j++){
      const a=v?235+j*305:126,b=v?1825:478+j*116;
      if(i===j)disk(a-(v?109:44),b-19,11,Y);
      type(labelNames[j],a,b,64,i===j?Y:'#999E97',v?'center':'left',i===j?600:400);
    }
  }
  function photo(){
    const q=R(22,59), crop=R(6,25), reveal=R(12,30);
    const ratio=media.photo.width/media.photo.height;
    const h=mix(v?1165:750,v?711:704,q),w=h*mix(ratio,.75,crop);
    const x=v?CX:mix(CX,376,q),y=v?mix(964,634,q):559;
    const tx=v?66:76;
    if(reveal<1)image('photo',x-w/2,y-h/2,w,h,'cover',1,.5);
    // The original photo becomes its own cover. Never duplicate the image alongside itself.
    if(reveal>0)clip(x-w/2,y+h/2-h*reveal,w,h*reveal,()=>card('plogA',x,y,w,h,false));
    label('给它照片，排成组图。',tx,v?217:138,v?82:78,K,0,20);
    for(let i=0;i<2;i++){
      const a=R(27+i*9,65+i*9,'out');
      const dw=v?435:507;
      card(['plogB','plogC'][i],v?303+i*476:969+i*560+(1-a)*946,v?1323+1070*(1-a):568,dw,dw*4/3,false);
    }
    const ty=v?1714:1003;
    type('Jack Delano   /   Chicago, 1942',tx,ty,v?41:34,K);
    type('Library of Congress   ·   FSA/OWI',v?tx:W-84,v?ty+63:ty,v?35:34,K,v?'left':'right');
  }
  function subjects(){
    const titles=['电影','数据','音乐'];
    const j=f<19?0:f<39?1:2;
    const q=R(40,68);
    const thumb=v?819:717;
    label('题目变了，画法也跟着变。',v?70:86,v?180:119,v?73:77,P,0,15);
    for(let i=0;i<3;i++){
      if(i!==j&&q===0)continue;
      const w=i===2?(v?367:505):thumb;
      const h=i===2?w*4/3:w*9/16;
      const cx=v?(i===2?743:CX):(i===2?1480:772);
      const cy=v?(i<2?531+i*507:1551):(i<2?377+i*432:593);
      const t=i===2?mix(v?808:575,w,q):mix(v?971:1350,w,q);
      const x=mix(CX,cx,q),y=mix(v?1008:595,cy,q);
      alpha(i===j?1:clamp((q-.44)*1.79),()=>card(['cinema','data','music'][i],x,y,t,t*h/w,false));
    }
    alpha(1-q,()=>{if(v)middle(titles[j],CX,1722,77,Y);else type(titles[j],100,1019,47,Y)});
    alpha(q,()=>{
      if(v){
        type('电影',90,1519,66,P);type('数据',90,1604,66,P);type('音乐',90,1689,66,Y);
      }else{
        type('电影',98,389,61,P);type('数据',98,820,61,P);type('音乐',1480,1005,50,Y,'center');
      }
    });
  }
  function brandPage(){
    const retreat=R(48,75,'smooth');
    label('换个项目，也能这样做。',v?68:92,v?213:151,v?80:93,Y,0,18);
    const poses=v?[[540,626,890,501],[298,1288,429,572],[780,1288,429,572]]:
      [[475,584,782,440],[1119,584,425,567],[1596,584,425,567]];
    for(let j=0;j<3;j++){
      const [x,y,w,h]=poses[j],q=R(-3+j*6,32+j*6,'out');
      const k=mix(1,.22,retreat);
      const a=mix(x,CX,retreat),b=mix(y+(1-q)*1080,CY,retreat);
      card(['launch','social','print'][j],a,b,w*k,h*k,false);
      alpha((1-retreat)*q,()=>middle(['演示稿','社交组图','海报'][j],x,y+h/2+(v?66:72),v?39:41,P));
    }
    if(retreat>0){
      // Six staggered slanted sheets close over the last composition.
      save(()=>{
        c.translate(CX,CY);c.transform(1,0,-Math.tan(16*Math.PI/180),1,0,0);
        const u=(W+.30*H)/6;
        for(let j=0;j<6;j++){
          const p=R(49+2*j,65+2*j);
          rect((j-3)*u,H*(.5-p),u+2,H,Y);
        }
      });
      mark(CX,CY,R(57,75)*12,K);
    }
  }
  function end(){
    const q=R(0,12), reveal=R(1,14,'out');
    mark(mix(CX,v?CX:305,q),mix(CY,v?614:442,q),mix(12,v?10:7.3,q),K);
    const x0=v?CX:524,y0=v?1050:519;
    clip(v?43:497,y0-273,(v?995:1360)*reveal,357,()=>type('Matter Deck',x0,y0,v?164:215,K,v?'center':'left',600,v?-10:-14));
    alpha(R(4,16),()=>{
      middle('把仓库链接发给 Codex 安装。',CX,v?1301:778,v?53:62,K,560,-1);
      middle('github.com/leixinhao8-del/matter-deck',CX,v?1437:905,v?47:59,K,600,-1);
    });
  }
  ({open,result,lab,deck,cards,poster,site,photo,subjects,brand:brandPage,end})[s.paint]();
};
