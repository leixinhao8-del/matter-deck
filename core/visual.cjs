const {esc}=require('./layout.cjs');
function vector(o){
 const {w,h,c,accent,size:s}=o;
 const text=(x,y,str,anchor='start')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-family="${esc(o.face)}" fill="${c}">${esc(str)}</text>`;
 let body='';
 if(o.kind==='table'){
  const rh=h/o.rows.length,cw=w/o.rows[0].length;
  body=`<rect width="${w}" height="${rh}" fill="${accent}"/>`+o.rows.map((r,i)=>
   `<path d="M0 ${rh*(i+1)-1}h${w}" stroke="${c}" opacity=".28"/>`+r.map((v,j)=>text(cw*j+s*.45,rh*(i+.5)+s*.34,v)).join('')).join('')
 }else{
  const row=(h-s*1.65)/o.values.length, left=w*.24,available=w*.56,max=Math.max(...o.values);
  body=text(0,s*1.19,o.unit)+o.values.map((v,i)=>{
   const y=row*(i+.5)+s*1.6;
   return text(0,y+s*.35,o.labels[i])+`<rect x="${left}" y="${y-row*.24}" width="${available*v/max}" height="${row*.48}" fill="${accent}"/>`+text(w-2,y+s*.35,v.toLocaleString('en-US'),'end')
  }).join('')
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
}
function svgPage(p){
 const pieces=p.items.map(o=>{
  const {x,y,w,h,c,size,leading}=o;
  let art;
  if(o.kind==='image'){
   const f=o.focus,span=o.fit==='cover';
   // Standalone SVG viewports clip the source. Natural dimensions measured at decode time.
   const k=(span?Math.max:Math.min)(w/o.nw,h/o.nh),a=o.nw*k,b=o.nh*k;
   art=`<svg width="${w}" height="${h}" overflow="hidden"><image x="${(w-a)*f[0]}" y="${(h-b)*f[1]}" width="${a}" height="${b}" href="${o.src}"/></svg>`;
  }else if(o.kind==='text'){
   const align={left:[0,'start'],right:[w,'end'],center:[w/2,'middle']}[o.align];
   art=o.value.split('\n').map((l,i)=>`<text xml:space="preserve" font-family="${esc(o.face)}" font-size="${size}" font-weight="${o.bold?700:400}" font-style="${o.italic?'italic':'normal'}" fill="${c}" x="${align[0]}" text-anchor="${align[1]}" y="${size*((i+.5)*leading+.34)}">${esc(l)}</text>`).join('');
  }else if(o.kind==='shape')art=o.type==='ellipse'?`<ellipse cx="${w/2}" cy="${h/2}" rx="${w/2}" ry="${h/2}" fill="${c}"/>`:`<rect width="${w}" height="${h}" fill="${c}"/>`;
  else art=vector(o);
  return `<g transform="translate(${x} ${y}) rotate(${o.rotate} ${w/2} ${h/2})">${art}</g>`
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${p.width}" height="${p.height}" viewBox="0 0 ${p.width} ${p.height}"><title>${esc(p.title)}</title><rect width="100%" height="100%" fill="${p.bg}"/>${pieces}</svg>`;
}
module.exports={vector,svgPage};
