'use strict';
const fs=require('node:fs'),path=require('node:path'),{suffix}=require('../core/render.cjs');
const root='dist/studio';
const sections=[
 ['deck','演示','science','先提问，后推导。','投影上留一个够大的问题，给讲解者时间。下一页沿着光路找出答案。'],
 ['social','组图','eclipse','换到手机，先动手。','把纸片拿近再移远。没有讲解者在身边，也可以自己验证视角的变化。'],
 ['poster','海报','poster','退后看，只留一圈光。','去掉课堂上的算式，让月球和太阳边缘的差距，在展厅另一端也能看见。'],
 ['lab','试稿','lab','同一道题，试三种讲法。','从光路、时间和手中的纸片分别入手。比较三张试稿，选择最适合观众的一个。']
];
const data=Object.fromEntries(sections.map(([id,title,key,headline,description])=>{
 const dir=path.join(root,key),story=JSON.parse(fs.readFileSync(path.join(dir,'narrative.json')));
 return [id,{title,headline,description,slides:story.pages.map(({task},i)=>({task,src:'data:image/jpeg;base64,'+fs.readFileSync(path.join(dir,suffix(i)+'.jpg')).toString('base64')}))}];
}));
const page=fs.readFileSync('studio/site.html','utf8').replace('/* MOUNT */{}',JSON.stringify(data).replaceAll('<','\\u003c'));
fs.mkdirSync(root+'/site',{recursive:true});fs.writeFileSync(root+'/site/index.html',page)
