// Load the same evidence and decisions used to build the stills.
const {hash}=require('./timeline.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
function solar(root=path.resolve(__dirname,'..')){
  const file=path.resolve(root,'studio/solar.json'),data=fs.readFileSync(file),brief=JSON.parse(data);
  const body=id=>{
    const obj=brief.facts.find(f=>f.id===id);
    assert(obj&&obj.distance>obj.radius&&obj.radius>0&&obj.source,'Invalid solar source '+id);
    return {...obj,angle:2*Math.asin(obj.radius/obj.distance)*180/Math.PI};
  };
  return {origin:'studio/solar.json',sha256:hash(data),sun:body('sun'),moon:body('moon'),
    safety:brief.facts.find(f=>f.id==='safety'),dna:brief.dna};
}
module.exports={solar};
