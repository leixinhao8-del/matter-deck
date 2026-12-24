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
// Editorial prompts only. Run in Node after layout so no rewriting changes a user's text.
function reviewCopy(pages){
 const issues=[];
 const rules=[
  [/赋能|全链路|重塑未来|颠覆性|重新定义|彰显.{0,8}意义/u,'能否说清具体改变了什么？'],
  [/^(?:先|让人先)(?:听见|听到|看见|看到|感受).{1,12}[，,]再(?:听见|听到|看见|看到|感受).{1,12}[。！!？?]?$/u,'感官对仗是否有必要？可以试试直接写场景。'],
  [/每个人都(?:会|能)感受|让(?:你|人|我们|观众)(?:不禁|仿佛|感受到|产生共鸣)|直击心灵/u,'是否替读者预设了感受？'],
  [/业内普遍认为|众所周知|有研究表明|据权威数据显示/u,'复核出处、年份和口径。'],
  [/^(?:随着时代的发展|在这个日新月异的时代|值得一提的是)/u,'删掉铺垫后，意思是否更清楚？']
 ];
 const toneCues=[
  /(?:这回|这下|现在)你(?:们)?(?:可以|就能|不妨)[^。！？!?]{0,16}自己(?:算一算|看一看|想一想|查一查|数一数|看看|[算看想查数](?:一遍|一下|吧))/u,
  /(?:这下|这回|你们?)总该(?:看懂|听懂|明白|看明白|懂)了?吧|这么简单还(?:用|要|需要)问/u
 ];
 let previous='',questions=0;
 for(const [i,page] of pages.entries()){
  const texts=page.items.flatMap((item,j)=>item.kind==='text'?[{j,text:item.value.replace(/\n/g,'').trim(),size:item.size}]:[]);
  const title=texts.reduce((best,t)=>!best||t.size>best.size?t:best,null);
  const suggest=(j,reason)=>issues.push({id:[i+1,j+1],reason,level:'suggest'});
  let pattern='';
  for(const t of texts){
   if(/^(?:“.*”|「.*」|『.*』|".*")[。！？]?$/u.test(t.text))continue;
   for(const [re,reason] of rules)if(re.test(t.text))suggest(t.j,reason);
   const plain=t.text.replace(/“[^”]*”|「[^」]*」|『[^』]*』|"[^"]*"/gu,'');
   // A narrow cue for rereading, not a judgement on intent. Ignore quoted examples.
   if(toneCues.some(re=>re.test(plain))){
    suggest(t.j,'复读这句的语气。图注可以直接说明原因或结果，课堂练习可保留。');
   }
   if((plain.match(/[？?]+/gu)||[]).length>=2)suggest(t.j,'这一段有多个问题，试着把最有用的答案放在前面。');
   if(/我(?:盯着|愣了|忍不住|突然意识到|不禁|这才发现)/u.test(plain))suggest(t.j,'核对第一人称经历是否出自作者。原话可以保留。');
   if(t===title){
    if(/[？?]$/u.test(plain))pattern='question';
    if(/^(?:没(?:有)?|未|不).{1,9}的(?:地方|东西|部分|角落|瞬间)$/u.test(plain))suggest(t.j,'说明页可写出具体对象和动作。作品原名保留。');

    if(/不是.{1,30}而是/u.test(t.text))pattern='contrast';
    else if(/^从.{1,20}到/u.test(t.text))pattern='range';
    if(pattern&&pattern!=='question'&&pattern===previous)suggest(t.j,'连续两页标题句式相同，检查是否有意并列。');
   }
  }
  questions=pattern==='question'?questions+1:0;
  if(questions===2)suggest(title.j,'标题连续设问。保留练习或真实提问，其他页试读直接给答案的版本。');
  previous=pattern;
 }
 return issues;
}
module.exports={preflight,reviewCopy};
