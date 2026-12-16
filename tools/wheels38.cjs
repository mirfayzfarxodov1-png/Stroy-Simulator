// Exercise the actual glTF loader and animation transforms, without a GPU.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const T=global.THREE=require('../three.min.js');
global.window=global;
require('../loader.js');
const Sim=require('../sim.js');
const src=fs.readFileSync('fleet.js','utf8');
const game=new T.Group(),car=new T.Group(),cart=new T.Group(),bike=new T.Group();
game.add(car,cart,bike);
const env={Sim,T,car,cart,bike,game,s:{car:{steer:0}},truckKit:new T.Group(),
  shadow:null,splitSteering(){},
  box(parent,color,x,y,z,w,h,d){
    const o=new T.Mesh(new T.BoxGeometry());
    o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
  }};
vm.runInNewContext(src.slice(0,src.indexOf("const modelFiles"))+
  src.slice(src.indexOf("function animateFleet"),src.indexOf("let backing26"))+
  ";this.rigs=importedModels",env);
(async()=>{
  for(const file of ['sedan29','van28','atlas22','service33','moto','arava','taxi38','delivery38','suv38','office38','hotel38','house38']){
    const b=fs.readFileSync('models/'+file+'.glb');
    const {scene}=await new GLTFLibrary().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),"");
    scene.traverse(o=>{
      if(!o.isMesh)return;
      assert(o.geometry.index);
      for(const k of ['normal','position'])assert(o.geometry.attributes[k].array.every(Number.isFinite));
    });
    if(['house38','office38','hotel38'].includes(file))continue;
    car.clear();car.position.set(0,0,0);car.rotation.set(0,0,0);
    Object.assign(env.s.car,{roll:.05,pitch:.04,heave:.036,steer:0});
    env.installModel(car,scene,file);
    const rig=env.rigs.get(car);
    assert.equal(rig.wheels.length,file==='moto'?2:4);
    const hub=rig.wheels[0],rest=hub.position.clone();
    env.animateFleet(0);
    car.position.z=rest.y*Math.PI/2;env.animateFleet(.05);
    assert(Math.abs(hub.userData.spin-Math.PI/2)<1e-6);
    assert(hub.getWorldPosition(new T.Vector3()).distanceTo(rest.clone().add(car.position))<1e-5);
    const spoke=new T.Vector3(0,1,0).applyQuaternion(hub.getWorldQuaternion(new T.Quaternion()));
    assert(spoke.z>.99999);
    car.position.z=0;env.animateFleet(.1);assert(Math.abs(hub.userData.spin)<1e-6);
    car.rotation.y=.15;env.s.car.steer=.28;car.position.z=.8;env.animateFleet(.15);
    for(const w of rig.wheels)assert.equal(w.userData.caster>0,w.userData.rest37.z>0);
  }
  console.log('12 glTF files: finite meshes, hub stability, steering, forward and reverse world transforms passed');
})().catch(e=>{console.error(e);process.exitCode=1});
