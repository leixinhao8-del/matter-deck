// A short educational film. Radii and distances are read at render time.
window.eclipseFilm=(api,s,f)=>{
  const {c,W,H,vertical:v,project,ramp,save,rect,disk,stroke,text,mix,clip}=api;
  const {sun,moon,dna}=project.solar;
  const {ink,shade,paper,sun:light,line}=dna.palette;
  const R=(a,b,e)=>ramp(f,a,b,e),center=W/2;
  const type=(str,x,y,size,col=ink,weight=500,align='left')=>text(str,x,y,size,col,{weight,align});
  const t=(str,x,y,size,col=ink)=>type(str,x,y,size,col,500,'center');
  const a=(q,fn)=>save(()=>{c.globalAlpha=q;fn()});
  function slide(str,x,y,size,q,col=ink){
    clip(0,y-size*1.18,W,size*1.5,()=>type(str,x,y+(1-q)*size*1.55,size,col,600));
  }
  const angleText=obj=>obj.angle.toFixed(3)+'°';
  const foot=v?1731:1001,margin=v?77:96;
  rect(0,0,W,H,paper);
  if(s.paint==='question'){
    const x=v?center:1330,y=v?1136:533,r=v?379:410;
    disk(x,y,r,light);
    const q=R(-20,62,'sine'),mx=x-r*1.67*(1-q),my=y-r*.3*(1-q);
    disk(mx,my,r*moon.angle/sun.angle,paper);
    // Keep the approach arc clear of the headline; the dark edge leads the eye first.
    a(v?R(17,35):R(36,49),()=>{
      c.beginPath();c.arc(mx,my,r*moon.angle/sun.angle,.51*Math.PI,1.62*Math.PI);c.lineWidth=2;c.strokeStyle=line;c.stroke();
    });
    const h=v?267:326,d=v?160:167;
    slide('小小的月亮，',margin,h,132,R(-11,9,'out'));
    slide('怎么遮住',margin,h+d,132,R(0,17,'out'));
    slide('太阳？',margin,h+2*d,132,R(8,26,'out'),light);
    a(R(24,44),()=>type('日月对齐时的几何示意',margin,foot,36,ink));
  }else if(s.paint==='angle'){
    const x=v?90:120,y=v?940:561,Δ=v?637:1280,r=v?249:258;
    const A=Math.asin(r/Δ),dx=Δ-r*Math.sin(A),dy=r*Math.cos(A);
    slide('太阳更大，也更远。',margin,v?253:193,v?90:97,R(-5,12,'out'),light);
    const q=R(24,54,'sine');
    disk(x+Δ,y,r,light);
    for(const sign of [-1,1])stroke([[x,y],[x+dx,y+sign*dy]],ink,3,R(-2,30));
    const u=.295,K=u*moon.angle/sun.angle;
    disk(x+Δ*u,y-(1-q)*r*.84,r*K,ink);
    disk(x,y,9,ink);
    t('太阳',x+Δ,y+21,52,paper);
    t('月',x+Δ*u,y-(1-q)*r*.84+15,41,paper);
    type('眼睛',x-34,y+102,36);
    const z=v?462:208;
    a(R(13,36),()=>type(angleText(sun),v?W-margin:W-99,z,77,light,500,'right'));
    a(R(38,60),()=>type(angleText(moon),x+Δ*u,v?1274:815,67,ink,500,'center'));
    a(R(42,62),()=>{stroke([[x+Δ*u,y+r*K+12],[x+Δ*u,v?1191:741]],line,2);stroke([[x+Δ,y-r-18],[x+Δ,z+22],[W-margin-122,z+22]],line,2)});
    slide('视直径都约半度。',margin,v?1490:943,v?82:63,R(60,80,'out'));
    type('NASA 近似值推算 · 示意图非等比',margin,foot,v?36:30,ink);
  }else{
    slide('对齐时，看谁更大。',margin,v?247:158,v?84:88,R(-9,9,'out'));
    for(let i=0;i<2;i++){
      const x=v?315:502+i*917,y=v?656+i*615:544,r=v?224:232;
      const q=R(i*10-13,34+i*10,'sine');
      disk(x,y,r,light);
      const mx=x-r*(v?.49:.7)*(1-q);
      disk(mx,y,r*(i?.86:1.04),shade);
      if(!i){
        c.beginPath();c.arc(mx,y,r*1.04,0,2*Math.PI);c.strokeStyle=line;c.lineWidth=3;c.stroke();
      }
      const tx=v?608:x,ty=v?y-8:874;
      type(i?'日环食':'日全食',tx,ty,v?79:71,ink,600,v?'left':'center');
      type(i?'月面看起来更小':'月面看起来更大',tx,ty+(v?78:62),v?43:39,ink,500,v?'left':'center');
    }
    a(R(20,37),()=>type('观日请用专用太阳滤镜，切勿裸眼直视。',v?center:W-92,foot,v?43:33,light,500,v?'center':'right'));
  }
};
