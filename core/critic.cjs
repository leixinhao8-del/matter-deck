// Run inside an isolated browser. Never shorten text to make a failed check pass.
function preflight({pages,pass}){
 const ctx=document.createElement('canvas').getContext('2d');
 const issues=[],repairs=[],choices=[];
 const split=(text,width)=>{
  const lines=[];
  for(const par of text.split('\n')){
   const start=lines.length;
   let line='';
   for(const token of par.match(/[a-zA-Z0-9%.,]+|./gu)||[]){
    if(line&&ctx.measureText(line+token).width>width){
     let carry='';
     if(/[，。！？、：；）”」》]/.test(token)||/[（「《“]$/.test(line)){carry=Array.from(line).pop();line=line.slice(0,-carry.length)}
     if(line.trim())lines.push(line.trimEnd());line=carry
    }
    line+=token;
   }
   if(line.length===1&&lines.length>start&&lines.at(-1).length>=4&&ctx.measureText(lines.at(-1).slice(-2)+line).width<width){
    line=lines.at(-1).slice(-2)+line;lines[lines.length-1]=lines.at(-1).slice(0,-2)
   }
   lines.push(line)
  }
  return lines.join('\n')
 };
 document.querySelectorAll('section').forEach((section,i)=>{
  section.classList.add('on');
  const p=pages[i],bounds=section.getBoundingClientRect(),texts=[];
  Array.from(section.children).forEach((el,j)=>{
   const item=p.items[j],id=[i+1,j+1],flag=(reason,level='must')=>issues.push({id,reason,level});
   if(item.bleed||item.overlap)choices.push({id,reason:item.bleed||item.overlap});
   if(item.kind==='text'){
    const style=getComputedStyle(el);
    ctx.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ');
    if(item.flow&&pass===0){
     const value=split(el.textContent,item.w-1);
     if(value!==el.textContent){repairs.push({i,j,value});return}
    }
    if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)flag('overflow '+el.textContent.slice(0,36));
    if(el.textContent.split('\n').length>1&&el.textContent.split('\n').at(-1).trim().length===1)flag('orphan','suggest');
    if(item.size*360/p.width<10&&p.height>p.width)flag('small at 360px','suggest');
    if(/赋能|全链路|重塑未来|颠覆性/.test(el.textContent))flag('review generic claim','suggest');
    texts.push({r:el.getBoundingClientRect(),j,item});
   }
   if(item.kind==='table'||item.kind==='chart'){
    [...el.querySelectorAll('text')].forEach(t=>{
     const r=t.getBBox();
     if(r.x < -1||r.y < -1||r.x+r.width>item.w+1||r.y+r.height>item.h+1)flag('graphic label overflow '+t.textContent);
     if(item.kind==='table'&&r.width>item.w/item.rows[0].length-item.size*.5)flag('cell overflow '+t.textContent)
    })
   }
   if(el.tagName==='IMG'){if(!el.naturalWidth)flag('image failed')}
   const b=el.getBoundingClientRect();
   const inset=Math.min(b.left-bounds.left,b.top-bounds.top,bounds.right-b.right,bounds.bottom-b.bottom);
   if(inset< -1&&!item.bleed)flag('rotated layer outside canvas');
   else if(inset<p.safe-1&&!item.bleed&&item.kind==='text')flag('outside safe area','suggest');
  });
  for(const [k,a] of texts.entries())for(const b of texts.slice(k+1)){
   const r=a.r,q=b.r;
   if(!a.item.overlap&&!b.item.overlap&&Math.min(r.right,q.right)-Math.max(r.left,q.left)>2&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>2)
    issues.push({id:[i+1,a.j+1,b.j+1],reason:'text overlap',level:'must'})
  }
 });
 return {issues,repairs,choices};
}
module.exports={preflight};
