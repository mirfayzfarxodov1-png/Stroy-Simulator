// Meshes are fetched once per type and shared by all blocks and moving cars.
// No image fetch, mesh subdivision or shadow point light per traffic actor.
const assets38=new Map(), traffic38=[], junctions38=[], blocks38=[];
function model38(key){
  if(!assets38.has(key))assets38.set(key,trafficLoader29.loadAsync("models/"+key+"38.glb").then(({scene})=>{
    scene.userData.blenderRoot=true;
    scene.traverse(m=>{
      if(!m.isMesh)return;
      m.userData.fromBlender=true;
      m.receiveShadow=true;m.castShadow=true;
      for(const id of ["position","normal"]){
        const a=m.geometry.attributes[id];
        if(a.isInterleavedBufferAttribute)m.geometry.setAttribute(id,a.clone());
      }
    });
    return scene;
  }).catch(error=>{console.warn("City model",key,error);return null}));
  return assets38.get(key);
}
function building38(g,d,j){
  g.userData.lod38=true;
  const key=["house","office","hotel","office"][(j+4)%4];
  const base=group(g);
  block36(base,d,j);
  const item={g,base};
  blocks38.push(item);
  model38(key).then(scene=>{
    if(!scene)return;
    const obj=scene.clone(true);
    obj.rotation.y=d*Math.PI/2;
    obj.visible=false;
    g.add(obj);item.obj=obj;
  });
  // Avoid merging the proxy into its parent so it can be switched off.
  if(R.isWebGLRenderer)batch(base);
}
function trafficCar38(i){
  const key=["taxi","delivery","suv"][i%3];
  const root=group(game),brakes=group(root),head=group(root),indicator=group(root);
  const item={root,brakes,head,indicator,wheels:[]};
  const back=key==="delivery"?-2.32:key==="taxi"?-1.994:-1.98;
  const nose=key==="delivery"?2.24:key==="taxi"?1.92:2.05;
  shade(root,0,0,2.16,4.75).position.y=.018;
  for(const d of [-1,1]){
    box(brakes,red,d*.65,.74,back,.32,.105,.05).material=light29;
    box(head,white,d*.61,.72,nose,.38,.087,.05).material=beam38;
  }
  box(indicator,0xffae25,.8,.75,back,.12,.1,.065).material=bulbs29[1];
  box(indicator,0xffae25,.8,.75,nose,.12,.1,.065).material=bulbs29[1];
  model38(key).then(scene=>{
    if(!scene)return;
    const model=scene.clone(true);
    model.traverse(m=>{if(/^Wheel\d+$/.test(m.name))item.wheels.push(m)});
    root.add(model);
    streetRenderer.merge38?.(model,key);
    item.ready=true;
  });
  return item;
}
const beam38=new T.MeshBasicMaterial({color:0xfff4d2});
function signals38(i){
  const z=Sim.crossings36[i],root=group(game,0,0,z),heads=[];
  for(const d of [-1,1]){
    box(root,white,0,.042,8.9*d,7.6,.012,.19);
    box(root,white,7*d,.058,0,.18,.012,8.5);
    const pole=group(root,d*4.65,0,d*5.3);
    box(pole,0x273d49,0,2,0,.158,4,.158,cyl);
    box(pole,0xfba422,0,.43,0,.252,.86,.252,cyl);
    for(const side of [false,true]){
      const unit=group(pole);
      unit.rotation.y=(side?Math.PI/2:0)+(d>0?0:Math.PI);
      const y=side?2.54:4;
      if(!side){
        box(pole,navy,-d*1.1,4.5,0,2.3,.12,.135);
        unit.position.x=-d*2.18;
      }
      box(unit,navy,0,y,.19,.69,1.68,.34,soft);
      const lamps=[];
      for(let k=0;k<3;k++){
        const l=box(unit,navy,0,y+.5-k*.5,.453,.419,.064,.419,cyl);
        l.rotation.x=Math.PI/2;lamps.push(l);
        box(unit,navy,0,y+.737-k*.5,.46,.52,.052,.32);
      }
      heads.push({side,lamps});
    }
  }
  for(let j=-5;j<=5;j++)box(root,0xfff4da,j*.68,.046,7.2,.39,.018,1.92);
  return {root,heads};
}
function cityWalker38(i){
  const coat=[0x337b81,0xc47542,0x3c5b86][i];
  const o=builder(game,0,0,coat);
  o.walker=true;o.stride=0;o.scale.setScalar(.94+.035*i);
  installModel(o,loadedModels.get("foreman"),"foreman",{
    teal:coat,gold:[0xffcc65,0xede4c9,0x73322d][i],denim:0x283850,
    mint:0xf1e4c6,skin:[0xb87d56,0xcd936b,0x9e6345][i]
  });
  return o;
}
function animateCity38(dt){
  const p=s?.ps[me],active=!!(p&&s.city36&&s.traffic28);
  if(!p)return;
  for(const b of blocks38){
    if(!b.g.visible||!b.obj)continue;
    const detailed=R.isWebGLRenderer||Math.hypot(p.x-b.g.position.x,p.z-b.g.position.z)<24;
    b.obj.visible=detailed;b.base.visible=!detailed;
  }
  for(let i=0;i<3;i++){
    const here=active&&Math.abs(p.z-Sim.crossings36[i])<74;
    if(!here){
      if(junctions38[i]){junctions38[i].root.visible=false;if(junctions38[i].actor)junctions38[i].actor.visible=false}
      continue;
    }
    const j=junctions38[i]??=signals38(i);
    j.root.visible=true;
    for(const h of j.heads){
      const phase=Sim.signal38(s.t,i,h.side);
      if(h.phase===phase)continue;
      h.phase=phase;
      h.lamps.forEach((l,k)=>l.material=k===phase?bulbs29[k]:dark29);
    }
    if(!loadedModels.has("foreman"))continue;
    const o=j.actor??=cityWalker38(i),a=Sim.pedestrian38(s.t,i);
    o.visible=Sim.dist(p,a)<38;
    if(o.visible){
      o.position.set(a.x,.05,a.z);
      const facing=Math.sign(a.x)*-Math.PI/2;
      o.rotation.y=a.walk?a.dir*Math.PI/2:facing;
      o.stride+=(Number(a.walk)-o.stride||0)*(1-Math.exp(-12*dt));
      o.phase=a.step*4.62;
    }
  }
  for(let i=0;i<8;i++){
    const n=active&&s.city36.cars?.[i];
    if(!n||Sim.dist(p,n)>(R.isWebGLRenderer?79:39)){
      if(traffic38[i])traffic38[i].root.visible=false;
      continue;
    }
    const e=traffic38[i]??=trafficCar38(i);
    e.root.visible=!!e.ready;
    e.root.position.set(n.x,.044,n.z);
    e.root.rotation.y=n.yaw;
    e.brakes.visible=n.brake;e.head.visible=s.night||s.weather!==0;
    const ahead=Sim.pose38(n.loop,n.m+5);
    e.indicator.visible=!!(n.steer||ahead.steer)&&Math.floor(s.t*3.2)%2===0;
    const travel=n.m-(e.last??n.m);
    e.last=n.m;
    for(const w of e.wheels){
      const a=Sim.hub38(w.position,travel,0,n.steer?travel/8:0,n.steer,2.2,false);
      w.userData.spin=((w.userData.spin||0)+a.step)%(2*Math.PI);
      w.rotation.set(w.userData.spin,a.angle,0,"YXZ");
    }
  }
  updateHome38(p,dt);
}
function cityNotice38(){
  if(s?.homeLesson38){
    const hint=s.homeDone38?"Bajarildi  •  +100 000 so‘m":!s.house?"Uy quring":!s.garage38?"Garaj oling":
      !s.lounge38?"Mebel oling":!s.car.team.length?"Orzu S ga o‘tiring":
      Sim.near(s.car,-11.8,209)?"To‘xtang va ta’mirlang":"209 m • Garajga kiring";
    setHudText("task","24   /   UY VA GARAJ\n"+hint);
  }
  if(!s?.city36||!s.traffic28)return;
  const v=Sim.held(s,me);
  if(!v?.model)return;
  const heading=-(v.yaw||0)+(v.gear==="R"?Math.PI:0);
  const cross=Math.abs(Math.sin(heading))>.71;
  for(const [i,z] of Sim.crossings36.entries()){
    const d=cross?-v.x*Math.sign(Math.sin(heading))-7:(z-v.z)*Math.sign(Math.cos(heading))-8.9;
    if((cross?Math.abs(v.z-z)>5:Math.abs(v.x)>4.5)||d<-.5||d>43)continue;
    const phase=Sim.signal38(s.t,i,cross);
    const el=$("signal29");el.hidden=false;
    el.style.color=["#ff846b","#ffd877","#73ffca"][phase];
    setHudText("signal29",["● To‘xtang","● Sariq","● Yashil"][phase]+" · "+Math.max(0,Math.ceil(d))+" m");
    break;
  }
}

// An interactive garage next to the existing house plot, facing the avenue.
const lounge38=group(house),workshop38=group(game,-11.86,0,209);
const gate38=group(workshop38,3.12,0,0);
const gateSign38=label(workshop38,"USTA  •  209",3.18,3.12,0,4.8,.78,"#112732","#ffcb6e");
gateSign38.rotation.y=Math.PI/2;
for(const k of [-1,1]){
  box(workshop38,0x283b4b,0,1.58,k*2.75,6.4,3.16,.16);
  box(workshop38,0xf19c36,3.13,1.45,k*2.65,.22,2.94,.26);
  box(workshop38,white,0,2.95,k*1.38,4,.06,.18).material=beam38;
  box(workshop38,0xeead43,0,.059,k*1.3,5.9,.01,.078);
  for(let i=0;i<3;i++)box(workshop38,0x1d2631,-2.28,.2+i*.29,k*1.85,.85,.27,.85,cyl);
  box(lounge38,wood,-2.85,.27,k*1.57,.14,.5,.17);
  box(lounge38,0x22525a,-3.59,.67,k*1.5,1.18,.57,.25,soft);
  box(lounge38,0x4a8684,-3.59,.52,k*.68,1.06,.24,1.31,soft);
  box(lounge38,0xe8ac55,-3.87,.89,k*.91,.25,.54,.7,soft).rotation.z=.22;
}
box(lounge38,0x264b55,-3.69,.34,0,1.14,.38,3.18,soft);
box(lounge38,0x337477,-4.1,.79,0,.22,.95,3.15,soft);
box(lounge38,wood,-2.85,.54,0,.45,.08,3.41);
box(lounge38,0xd99741,-3.6,.98,2.51,.06,1.9,.06,cyl);
box(lounge38,0xffd481,-3.6,1.99,2.51,.74,.57,.74,cyl);
box(workshop38,0x9c9a92,1,-.054,0,8.5,.21,5.62);
box(workshop38,0x2a3844,-3.12,1.59,0,.19,3.18,5.48);
box(workshop38,0x1f3543,0,3.55,0,6.74,.23,5.93);
box(workshop38,0xe5a84d,3.31,3.53,0,.2,.19,5.89);
for(let n=0;n<11;n++)box(gate38,n%2?0x58697a:0x677d8d,0,.142+n*.25,0,.12,.247,5.13);
// Finish the roof, cornice and service bay. Keep animated shutters separate.
box(house,0xf0dfbd,-2.04,2.99,0,5.26,.11,6.82);
for(const z of [-2.95,0,2.95])box(house,wood,-2.01,2.88,z,5.2,.16,.17);
box(house,0xede0bd,-2.25,2.76,0,1.03,.07,.54).material=beam38;
for(const d of [-1,1]){
  box(house,wood,-2,.145,d*3.22,5.1,.18,.085);
  box(house,wood,-4.25,1.04,d*1.92,.26,.075,1.96);
  box(lounge38,0x488e68,-4.17,1.31,d*1.91,.31,.52,.28,leaf);
  box(lounge38,0xa96041,-4.17,1.14,d*1.91,.27,.21,.27,cyl);
  for(let j=0;j<5;j++)box(workshop38,0xe3aa39,-2.97,1.22+j*.2,d*2.4,.04,.095,.34).rotation.x=d*.25;
}
box(workshop38,0x3f5363,-2.95,1.62,0,.16,1.22,3.2);
for(let k=-5;k<=5;k++){
  const len=.22+Math.abs(k%4)*.11;
  box(workshop38,k%2?0xd78b34:0x9dabae,-2.82,1.91-len/2,k*.25,.064,len,.065);
  box(workshop38,0xc6ced1,-2.82,1.94,k*.25,.074,.11,.142);
}
box(workshop38,wood,-2.65,.97,0,.8,.13,3.23);
for(let k=0;k<3;k++){
  box(workshop38,0x9f412b,-2.65,.26+.26*k,0,.74,.245,2.88);
  box(workshop38,0xd0d3ca,-2.26,.26+.26*k,0,.036,.06,.95);
}
batch(gate38);batch(lounge38);
function updateHome38(p,dt){
  workshop38.visible=!!s.garage38&&Math.abs(p.z-209)<65;
  lounge38.visible=!!s.lounge38;
  if(!workshop38.visible)return;
  const open=[p,s.car,s.bike].some(o=>o&&Math.abs(o.z-209)<5.4&&o.x<1);
  gate38.scale.y=T.MathUtils.damp(gate38.scale.y,open?.016:1,6,dt);
  gate38.position.y=2.75*(1-gate38.scale.y);
  retitle(gateSign38,s.repaired38===s.day?"ERTAGA  •  209":"USTA  •  209","#112732","#ffcb6e");
}
function homePractice38(){
  start(1);s.homeLesson38=true;introUntil=0;goal=-3;
  Object.assign(s.ps[0],{x:-6.5,z:200,face:-Math.PI/2,msg:"Uy quring, mebel va garaj oling • 209 m da mashinani tuzating",until:8});
  s.car={model:"car",sedan29:true,x:-5,z:209,yaw:Math.PI/2,team:[],n:1,damage:32,box:true,boxOwned:true};
  yaw=Math.PI/2;pitch=.04;
}
