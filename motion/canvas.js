// Browser-side, stateless frame composition; any frame can be rendered in isolation.
(() => {
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
  const eases={
    linear:t=>t,smooth:t=>t*t*t*(10+t*(-15+6*t)),out:t=>1-(1-t)**3,
    in:t=>t**3,expo:t=>t===1?1:1-2**(-10*t),sine:t=>(1-Math.cos(t*Math.PI))/2,
    hold:t=>t===1?1:0
  };
  const ramp=(value,start,end,method='smooth')=>eases[method](clamp((value-start)/(end-start)));
  function at(layer,f){
    let prior={frame:0,...layer};
    for(const key of layer.keys||[]){
      if(f<key.frame){
        const t=ramp(f,prior.frame,key.frame,key.ease||'smooth');
        for(const [k,v] of Object.entries(key))if(typeof v==='number'&&typeof prior[k]==='number')prior[k]=mix(prior[k],v,t);
        break;
      }
      prior={...prior,...key};
    }
    return prior;
  }
  const style='"Helvetica Neue",Helvetica,Arial,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  async function setup({images,vertical,width,height,project}) {
    const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    canvas.width=width;canvas.height=height;
    const W=vertical?1080:1920,H=vertical?1920:1080;
    const media=Object.create(null);
    for(const [key,data] of Object.entries(images)){
      const img=new Image();img.src=data;await img.decode();media[key]=img;
    }
    await document.fonts.ready;
    const save=fn=>{c.save();fn();c.restore()};
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2);c.fill()}
    function stroke(pts,col,n=2,p=1){
      if(p<=0||pts.length<2)return;
      const lengths=pts.slice(1).map(([x,y],i)=>Math.hypot(x-pts[i][0],y-pts[i][1]));
      let remaining=lengths.reduce((a,b)=>a+b,0)*clamp(p);
      c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.moveTo(...pts[0]);
      for(let i=0;i<lengths.length;i++){
        const u=clamp(remaining/(lengths[i]||1));
        c.lineTo(mix(pts[i][0],pts[i+1][0],u),mix(pts[i][1],pts[i+1][1],u));
        remaining-=lengths[i];if(remaining<=0)break;
      }c.stroke();
    }
    function text(str,x,y,size,col,opt={}){
      c.font=(opt.weight||500)+' '+size+'px '+(opt.face||style);
      c.fillStyle=col;c.textBaseline='alphabetic';c.textAlign=opt.align||'left';
      c.letterSpacing=(opt.space||0)+'px';
      for(const [i,s] of str.split('\n').entries()){
        if(opt.w&&c.measureText(s).width>opt.w+2)throw Error('Text exceeds requested width: '+s);
        c.fillText(s,x,y+i*size*(opt.leading||1.2));
      }c.letterSpacing='0px';
    }
    const clip=(x,y,w,h,fn)=>save(()=>{c.beginPath();c.rect(x,y,Math.max(0,w),Math.max(0,h));c.clip();fn()});
    function image(id,x,y,w,h,mode='contain',fx=.5,fy=.5){
      const img=media[id];if(!img)throw Error('Missing image '+id);
      const k=(mode==='cover'?Math.max:Math.min)(w/img.width,h/img.height);
      const a=k*img.width,b=k*img.height;
      clip(x,y,w,h,()=>c.drawImage(img,x+(w-a)*fx,y+(h-b)*fy,a,b));
    }
    function layer(obj,f){
      const o=at(vertical?{...obj,...obj.vertical}:obj,f);
      if(f<(o.start??0)||f>=(o.end??Infinity))return;
      const {x=0,y=0,w=W,h=H,color='#FFFFFF',scale=1}=o;
      save(()=>{
        c.globalAlpha=clamp(o.opacity??1);
        c.translate(x,y);c.rotate((o.angle||0)*Math.PI/180);c.scale(scale,scale);
        if(o.reveal!==undefined){c.beginPath();c.rect(0,o.type==='text'?-o.size:0,w*clamp(o.reveal),h);c.clip()}
        switch(o.type){
          case 'text':text(o.text,0,0,o.size||72,color,o);break;
          case 'rect':rect(0,0,w,h,color);break;
          case 'disk':disk(0,0,o.radius||0,color);break;
          case 'image':image(o.asset,0,0,w,h,o.fit,o.focusX,o.focusY);break;
          case 'curve':stroke(o.points,color,o.stroke,o.progress);break;
          case 'line':stroke([[0,0],[o.x2-x,o.y2-y]],color,o.stroke,o.progress);break;
        }
      });
    }
    const ctx={c,media,project,vertical,W,H,clamp,mix,ramp,save,rect,disk,stroke,text,clip,image};
    window.paint=(frame,codec='png')=>{
      const s=project.scenes.find(scene=>scene.end>frame);const f=frame-s.start;
      c.setTransform(width/W,0,0,height/H,0,0);c.imageSmoothingQuality='high';c.save();
      rect(0,0,W,H,s.bg);
      if(s.paint){
        if(project.engine==='solar-motion')window.eclipseFilm(ctx,s,f);
        else window.matterLaunch(ctx,s,f);
      }
      for(const l of s.layers||[])layer(l,f);
      c.restore();
      return canvas.toDataURL('image/'+codec,.985).split(',')[1];
    };
  }
  window.motionCanvas={setup,at,ramp};
})();
