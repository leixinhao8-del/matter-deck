const {esc}=require('./layout.cjs');
const {vector}=require('./visual.cjs');
function mark(o){
  const pos='transform:rotate('+o.rotate+'deg);position:absolute;left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px;height:'+o.h+'px;';
  if(o.kind==='shape')return '<div style="'+pos+'background:'+o.c+';border-radius:'+(o.type==='ellipse'?'50%':'0')+'"></div>';
  if(o.kind==='table'||o.kind==='chart')return '<div style="'+pos+'">'+vector(o)+'</div>';
  if(o.kind==='image')return '<img alt="'+esc(o.alt)+'" style="'+pos+'object-fit:'+o.fit+';object-position:'+o.focus.map(n=>n*100+'%').join(' ')+'" src="'+esc(o.src)+'">';
  const fmt='font-family:&quot;'+esc(o.face)+'&quot;,serif;font-weight:'+(o.bold?700:400)+';font-style:'+(o.italic?'italic':'normal')+';text-align:'+o.align+';font-size:'+o.size+'px;line-height:'+o.leading+';color:'+o.c;
  return '<div class="txt" style="'+pos+fmt+'">'+esc(o.value)+'</div>';
}
function doc(name,pages){
  const {width,height,print}=pages[0];
  const pageSize=print?print.join('mm ')+'mm':width+'px '+height+'px';
  const html=pages.map(p=>'<section style="background:'+p.bg+'">'+p.items.map(mark).join('')+'</section>').join('');
  const options=pages.map((p,i)=>'<option>'+(i+1)+'　'+esc(p.title)+'</option>').join('');
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}</title><style>
  *{box-sizing:border-box}body{margin:0;background:#232525;overflow:hidden}main{position:absolute;transform-origin:0 0}
  section{position:relative;overflow:hidden;width:${width}px;height:${height}px;display:none}section.on{display:block}
  .txt{white-space:pre}nav{position:fixed;bottom:6px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:8px;color:white;font:clamp(10px,3vw,14px) sans-serif}
  select,button{font:inherit;max-width:32vw;background:#343737;color:white;border:1px solid #686868;padding:6px;cursor:pointer}
  @page{size:${pageSize};margin:0}
  @media print{body{background:white;overflow:visible}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  main{position:static;transform:none!important}section{display:block;break-after:page;zoom:${print?Math.min(96*print[0]/25.4/width,96*print[1]/25.4/height)*.999:1}}section:last-child{break-after:auto}nav{display:none}}
  </style><main>${html}</main><nav><button id="back">上一页</button><select aria-label="目录">${options}</select><output></output><button id="next">下一页</button><button id="full">全屏</button></nav>
  <script>
  const main=document.querySelector('main'),pages=Array.from(main.children),menu=document.querySelector('select'),e=id=>document.getElementById(id);let i=0;
  function show(n){i=Math.max(0,Math.min(pages.length-1,n));pages.forEach((p,j)=>p.classList.toggle('on',i===j));menu.selectedIndex=i;document.querySelector('output').textContent=(i+1)+' / '+pages.length}
  function fit(){const k=Math.min(innerWidth/${width},(innerHeight-46)/${height});main.style.transform='scale('+k+')';main.style.left=(innerWidth-k*${width})/2+'px';main.style.top=(innerHeight-46-k*${height})/2+'px'}
  e('back').onclick=()=>show(i-1);e('next').onclick=()=>show(i+1);menu.onchange=()=>{show(menu.selectedIndex);menu.blur()};
  e('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{e('full').textContent='全屏受限'}};
  addEventListener('resize',fit);addEventListener('keydown',ev=>{if(ev.target===menu)return;const k={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:pages.length-1};if(ev.key in k){show(k[ev.key]);ev.preventDefault()}});
  let x;main.ontouchstart=ev=>x=ev.touches[0].clientX;main.ontouchend=ev=>{let d=ev.changedTouches[0].clientX-x;if(Math.abs(d)>60)show(i-Math.sign(d))};
  fit();show(0);
  </script></html>`;
}
module.exports={mark,doc};
