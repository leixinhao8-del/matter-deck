// Node 20+. Only GitHub stable releases. Never fetch user content or execute release scripts.
'use strict';
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {execFileSync}=require('node:child_process');
const repo='leixinhao8-del/matter-deck', url='https://github.com/'+repo+'.git';
const base=path.resolve(__dirname,'..');
const stable=/^v?(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;
const sha=/^[a-f0-9]{40}$/;
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
function version(dir){
 const p=read(path.join(dir,'package.json'));
 if(p.name!=='matter-deck'||!stable.test(p.version)||p.version.startsWith('v'))throw Error('无法核对本机版本');
 return p.version;
}
function newer(a,b){
 if(!stable.test(a)||!stable.test(b))return false;
 const av=a.replace(/^v/,'').split('.').map(Number),bv=b.replace(/^v/,'').split('.').map(Number);
 for(let i=0;i<3;i++)if(av[i]!==bv[i])return av[i]>bv[i];
 return false;
}
async function github(endpoint){
 const res=await fetch('https://api.github.com/repos/'+repo+endpoint,{
  redirect:'error',signal:AbortSignal.timeout(6500),headers:{'User-Agent':'matter-deck-update','Accept':'application/vnd.github+json'}});
 if(!res.ok)throw Error('GitHub HTTP '+res.status);
 return res.json();
}
async function inspect(dir,api=github){
 const local=version(dir),release=await api('/releases/latest');
 const tag=release.tag_name;
 if(release.draft!==false||release.prerelease!==false||typeof tag!=='string'||!stable.test(tag))return {status:'ignored',local};
 if(!newer(tag,local))return {status:'current',local,latest:tag};
 const commit=(await api('/commits/'+tag)).sha;
 if(typeof commit!=='string'||!sha.test(commit))throw Error('无法核对发布提交');
 return {status:'available',local,latest:tag,commit,confirmation:tag+'@'+commit};
}
function homeFor(dir){
 const root=path.dirname(path.dirname(dir));
 if(!['.codex','.agents'].some(name=>path.join(os.homedir(),name,'skills','matter-deck')===dir))throw Error('仅更新用户目录下的标准安装，不能覆盖工作仓库或自定义路径');
 if(fs.realpathSync(dir)!==dir)throw Error('不自动更新链接目录');
 return path.join(root,'matter-deck-updates');
}
async function check(dir,{auto=false,api=github,state}={}){
 if(!auto)return inspect(dir,api);
 if(process.env.MATTER_DECK_NO_UPDATE==='1')return {status:'disabled'};
 try{
  state=state||homeFor(dir);
  fs.mkdirSync(state,{recursive:true,mode:0o700});
  const file=path.join(state,'last-check.json');
  let last;try{last=read(file)}catch{}
  const now=Date.now();
  if(last&&last.time<=now&&now-last.time<86400000&&last.local===version(dir))return {status:'cached'};
  fs.writeFileSync(file,JSON.stringify({time:now,local:version(dir)}),{mode:0o600});
  return await inspect(dir,api);
 }catch{return {status:'unavailable'}}
}
function run(bin,args,cwd){
 return execFileSync(bin,args,{cwd,encoding:'utf8',timeout:120000,stdio:['ignore','pipe','pipe'],
  env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_ALLOW_PROTOCOL:'https'}}).trim();
}
function download(stage,target){
 run('git',['-c','core.hooksPath=/dev/null','clone','--quiet','--no-checkout','--depth=1','--branch',target.latest,'--',url,stage],path.dirname(stage));
 const git=(...args)=>run('git',['-c','core.hooksPath=/dev/null',...args],stage);
 if(git('rev-parse','HEAD')!==target.commit)throw Error('标签所指提交已变化，请重新检查');
 if(/^(?:120000|160000) /m.test(git('ls-tree','-r','HEAD')))throw Error('更新包含链接或子模块');
 git('checkout','--quiet','--detach',target.commit);
}
function validate(stage,target){
 if(version(stage)!==target.latest.replace(/^v/,''))throw Error('包版本和标签不符');
 const doc=fs.readFileSync(path.join(stage,'SKILL.md'),'utf8');
 if(!/^---\r?\nname: matter-deck\r?\n/.test(doc))throw Error('Skill 标识不符');
 for(const f of ['scripts/update.cjs','core/critic.cjs','scripts/deck.cjs','references/editing.md']){
  if(!fs.statSync(path.join(stage,f)).isFile())throw Error('缺少 '+f);
 }
 const lock=read(path.join(stage,'package-lock.json'));
 if(lock.name!=='matter-deck'||lock.version!==version(stage)||lock.packages?.['']?.version!==lock.version)throw Error('依赖清单版本不符');
 for(const [name,p] of Object.entries(lock.packages)){
  if(name&&(!/^https:\/\/registry\.npmjs\.org\//.test(p.resolved)||!p.integrity))throw Error('依赖来源或校验信息不完整');
 }
 if(fs.existsSync(path.join(stage,'.npmrc')))throw Error('更新包含本地 npm 配置，需手动检查');
}
function dependencies(stage){
 run('npm',['ci','--ignore-scripts','--no-fund','--no-audit','--fetch-retries=1'],stage);
 for(const name of Object.keys(read(path.join(stage,'package.json')).dependencies||{})){
  if(!fs.existsSync(path.join(stage,'node_modules',name,'package.json')))throw Error('依赖安装不完整');
 }
}
// All injectable parameters below are internal test seams, never CLI options.
async function apply(dir,consent,{api=github,state,fetchTree=download,install=dependencies,move=fs.renameSync}={}){
 if(!consent||!stable.test(consent.split('@')[0])||!sha.test(consent.split('@')[1])||consent.split('@').length!==2)throw Error('需要明确确认版本和提交');
 state=state||homeFor(dir);
 fs.mkdirSync(state,{recursive:true,mode:0o700});
 const lock=path.join(state,'updating.lock');
 fs.mkdirSync(lock);
 let tmp,backup,keepTmp=false;
 try{
  const target=await inspect(dir,api);
  if(target.status!=='available'||consent!==target.confirmation)throw Error('版本或提交变化，停止更新，请重新确认');
  tmp=fs.mkdtempSync(path.join(state,'prepare-'));
  const stage=path.join(tmp,'new'),old=path.join(tmp,'old');
  backup=fs.mkdtempSync(path.join(state,'backup-'+target.local+'-'));
  fs.cpSync(dir,path.join(backup,'matter-deck'),{recursive:true,verbatimSymlinks:true,force:false,errorOnExist:true});
  fetchTree(stage,target);
  validate(stage,target);
  install(stage);
  if(version(dir)!==target.local)throw Error('本地版本已变化');
  move(dir,old);
  try{move(stage,dir)}
  catch(err){
   try{fs.renameSync(old,dir)}catch{keepTmp=true;throw Error('回滚异常，原件保留在 '+old)}
   throw err;
  }
  return {status:'updated',version:target.latest,backup:path.join(backup,'matter-deck'),commit:target.commit};
 }catch(err){
  throw Error(err.message+(backup?'；备份位置（备份失败时可能不完整） '+backup:''));
 }finally{
  if(tmp&&!keepTmp){
   try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}
  }
  fs.rmdirSync(lock);
 }
}
async function main(args){
 const [op,flag,value]=args;
 if(op==='check'&&(args.length===1||args.length===2&&flag==='--auto'))return check(base,{auto:!!flag});
 if(op==='apply'&&flag==='--confirm'&&args.length===3)return apply(base,value);
 throw Error('用法 check [--auto] 或 apply --confirm vX.Y.Z@提交号');
}
if(require.main===module)main(process.argv.slice(2)).then(x=>console.log(JSON.stringify(x))).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={inspect,check,newer,apply,validate,dependencies,homeFor};
