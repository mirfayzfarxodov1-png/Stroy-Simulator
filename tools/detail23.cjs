const fs = require("fs"), vm = require("vm"), assert = require("assert/strict");
global.window = global;
global.T = global.THREE = require("../three.min.js");
require("../loader.js");
const env = {T,THREE:T};
vm.createContext(env);
vm.runInContext(fs.readFileSync('detail.js','utf8'),env);
vm.runInContext('const gait = new Map();'+fs.readFileSync('crew.js','utf8').split('function prepareRig')[1].split('const gaitRotation')[0].replace('(scene, animations) {','function prepareRig(scene, animations) {'),env);
(async()=>{
 for(const key of fs.readdirSync("models").filter(x=>x.endsWith(".glb") && !x.startsWith("road"))){
  const f=fs.readFileSync("models/"+key);
  const {scene,animations}=await new GLTFLibrary().parseAsync(f.buffer.slice(f.byteOffset,f.byteOffset+f.length),"");
  if(key==="foreman.glb")env.prepareRig(scene,animations);
  let faces=0,uv=0;
  scene.traverse(m=>{if(m.isMesh && m.geometry.attributes.uv) uv++});
  env.refineAsset23(scene);
  scene.traverse(m=>{
   if(!m.isMesh)return;
   const g=m.geometry;
   if(g.attributes.uv){uv--;assert.equal(g.attributes.position.count,g.attributes.uv.count)}
   assert(g.index.array.every(i=>i<g.attributes.position.count));
   assert(g.attributes.position.array.every(Number.isFinite));
   faces+=g.index.count/3;
  });
  console.log(key,faces);
  assert.equal(uv,0);assert(faces>50000);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
