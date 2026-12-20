// Use exactly the same copy, measurements, style and output requests for both engines.
const path=require('node:path'),{Page,build}=require(path.resolve(process.argv[2]||'scripts/deck.cjs'));
const pages=require('../briefs.json').map(({title,body},i)=>{
 const [ink,paper]=[['#102C52','#EDF3F5'],['#103B29','#FCF6EB'],['#FEF5DF','#2B1728'],['#EDD7BB','#30261B'],['#191A1A','#FFCE6A']][i];
 const p=new Page(title,paper);
 p.text(105,185,1730,title,106,ink,{leading:1.6,face:i===2?'Songti SC':'PingFang SC'});
 p.text(110,510,1700,body,54,ink,{leading:1.78,face:'PingFang SC'});
 return p;
});
build(process.argv[3]||'dist/benchmark/slides','五题同稿',pages).catch(e=>{console.error(e);process.exitCode=1});
