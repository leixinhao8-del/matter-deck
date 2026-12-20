'use strict';
const {read,plan}=require('../core/project.cjs');
const {restore,impact}=require('../core/revise.cjs');
const {build}=require('./deck.cjs');
const fs=require('node:fs'),path=require('node:path');
async function run([cmd,file,arg,formats='html,pdf,png,overview',scale='1']){
 if(cmd==='render'&&file&&arg){
  const pages=restore(read(file));
  if(fs.existsSync(arg))throw Error('Choose a fresh export directory');
  await build(path.join(arg,'book'),pages[0].title,pages,formats.split(','),{scale:Number(scale)})
 }else if(cmd==='plan'&&file&&arg)console.log(JSON.stringify(plan(read(file),arg),null,2));
 else if(cmd==='impact'&&file&&arg)console.log(JSON.stringify(impact(read(file),read(arg)),null,2));
 else throw Error('matter.cjs plan project.json target | impact before.json after.json | render layout.json new-directory [html,pdf,png,overview] [scale]')
}
if(require.main===module)run(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={run};
