// Street services. Reuse the road fleet, one car wash and one spray buffer.
const mud32=new T.Color(0x886449);
function grime32(v){
  if(!v)return 0;
  const w=v.wash32;
  const amount=w?w.initial*Math.max(0,1-(s.t-w.at)/6):v.dirt32||0;
  return Math.round(amount*12)/12;
}
function drive32(demo=false){
  drive29();delete s.run29;
  s.rinse32={until:s.t+115,demo};
  s.car.dirt32=.84;
  Object.assign(s.ps[0],{msg:"Radar 40 km/h • 234 m da o‘ngdagi avtoyuvishga kiring",until:7});
}
function guests32Practice(){
  linePractice();
  s.comedy32={tips:0};
  s.customer.person=4;s.line[0].person=5;s.line[1].person=6;
  Object.assign(s.ps[0],{x:-2.15,z:-5.45,face:0,msg:"Mehmonni kuting • Har bir choychaqa 25 000 so‘m",until:6});
  yaw=Math.PI;pitch=-.19;
  act("seat");
}
function answer32(i){act("reply32:"+i);checkout()}
function installPatrol32(root){
  const rig=group(root),lamps=[];
  root.userData.patrol32={rig,lamps};
  box(rig,0x142334,0,1.563,.025,1.15,.064,.285);
  for(const k of [-1,1]){
    const light=box(rig,0xffffff,k*.29,1.652,.025,.54,.13,.254);
    light.material=new T.MeshBasicMaterial({color:k>0?0x267dff:0xff3432});
    lamps.push(light);
    box(rig,0x104da5,k*.966,.773,0,.016,.21,1.91);
    label(rig,"PATRUL",k*.98,.774,.01,1.13,.186,"#124699").rotation.y=k*Math.PI/2;
  }
  label(rig,"PATRUL",0,.62,-2.17,.866,.193,"#123960").rotation.y=Math.PI;
}
function flashPatrol32(root){
  const {lamps}=root.userData.patrol32;
  const r=s.car?.radar32;
  const fast=r?.over && s.t-r.at<6;
  const phase=Math.floor(s.t*(fast?6:2))%2;
  for(let i=0;i<2;i++)lamps[i].material.color.setHex(i===phase?(i?0x288cff:0xff2727):(i?0x102a63:0x691218));
}
const posts32=Sim.radars32.map(z=>{
  const root=group(game,-4.24,0,z);
  root.visible=false;
  box(root,0x63737c,0,1.96,0,.105,3.92,.105,cyl);
  box(root,0xffbe42,0,3.68,0,.56,.65,.51);
  for(const side of [-1,1]){
    box(root,0x182536,0,3.7,.275*side,.406,.403,.068);
    oval(root,0x437b91,0,3.7,.318*side,.247,.247,.071);
    const plate=label(root,"40",0,2.73,.14*side,.75,.49,"#b92824","#ffffff");
    if(side<0)plate.rotation.y=Math.PI;
  }
  return {root,z};
});
let station32;
function makeStation32(){
  const root=group(game,-5.65,0,234),rollers=[];
  const sign=label(root,"OQIM  /  15 000",0,3.4,-3.208,3.65,.52,"#10263d","#d9ff8b");
  sign.rotation.y=Math.PI;
  for(const k of [-1,1])box(root,0x9fedb1,0,.133,k*2.17,3.24,.021,.1);
  trafficLoader29.loadAsync("models/wash32.glb").then(({scene})=>{
    scene.userData.blenderRoot=true;scene.userData.portal32=true;
    scene.traverse(o=>{
      if(o.isMesh){
        o.userData.fromBlender=true;o.castShadow=true;
        for(const key of ["position","normal"]){
          const a=o.geometry.attributes[key];
          if(a.isInterleavedBufferAttribute)o.geometry.setAttribute(key,a.clone());
        }
      }
      if(/^Brush(Left|Right)$/.test(o.name))rollers.push(o);
    });
    root.add(scene);
  }).catch(e=>console.warn("Oqim",e));
  const duck=group(root);
  oval(duck,0xffc400,0,0,0,.65,.42,.45);
  oval(duck,0xffd921,.17,.24,0,.34,.34,.34);
  oval(duck,0xf57d16,.342,.203,0,.22,.083,.19);
  for(const k of [-1,1])oval(duck,0x1c3147,.238,.286,k*.148,.048,.048,.048);
  let spray;
  if(R.isWebGLRenderer){
    const geometry=new T.BufferGeometry();
    const positions=new T.BufferAttribute(new Float32Array(3*220),3);
    positions.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute("position",positions);
    spray=new T.Points(geometry,new T.PointsMaterial({color:0xcdf8ff,size:.065,transparent:true,opacity:.72,depthWrite:false}));
    spray.frustumCulled=false;
    root.add(spray);
  }
  return {root,rollers,duck,sign,spray};
}
function washEffects32(v){
  const {rollers,sign,spray,duck}=station32;
  const age=v?.wash32?s.t-v.wash32.at:0;
  const running=!!v?.wash32;
  const cycle=Math.min(1,age/6);
  for(const o of rollers){
    const k=Math.sign(o.position.x);
    o.rotation.y=running?k*age*8:0;
    o.position.z=running?-2*Math.sin(cycle*2*Math.PI):0;
    o.position.x=k*(running?1.44:1.65);
  }
  duck.visible=running || s.t-(v?.clean32??-10)<2;
  if(duck.visible){
    const a=running?age:6+s.t-v.clean32;
    duck.position.set(Math.sin(3*a)*1.24,2.42+.19*Math.sin(6*a),-2.11);
    duck.rotation.y=Math.cos(3*a)<0?Math.PI:0;
    duck.rotation.z=.27*Math.sin(7*a);
  }
  retitle(sign,running?["KO‘PIK","CHO‘TKA","CHAYISH"][Math.min(2,Math.floor(age/2))]:duck.visible?"TOZA!":"OQIM  /  15 000","#10263d","#d9ff8b");
  if(!spray)return;
  spray.visible=running;
  if(!running)return;
  const a=spray.geometry.attributes.position;
  for(let n=0;n<a.count;n++){
    const f=(n*.617+age*1.7)%1;
    a.setXYZ(n,(n%2?1:-1)*(1.52-f*.95),2.92-2.58*f*f,(n%29)/6-2.36);
  }
  a.needsUpdate=true;
}
function streetFrame32(){
  const v=s?.car,player=s?.ps[me],j=s?.rinse32;
  const driving=!!v && v.team[0]===me;
  const z=player?.z??0;
  const active=s?.traffic28 && !s.rally24 && !s.help31 && !s.run29 && !s.run28;
  const alert=$("road32"),button=$("wash32");
  let distance=Infinity;
  for(const post of posts32){
    const d=post.z-z;
    post.root.visible=!!active && Math.abs(d)<65;
    if(post.root.visible && driving && d*Math.cos(v.yaw||0)>0)distance=Math.min(distance,Math.abs(d));
  }
  const near=!!s && Math.abs(z-234)<65;
  if(near)station32??=makeStation32();
  if(station32)station32.root.visible=near;
  if(near)washEffects32(v);
  button.hidden=!(driving && Sim.washZone32(v) && Sim.stopped25(v) && !v.wash32 && v.dirt32>=.02);
  if(j){
    const target=j.washed?"Mis • 263 m":v.wash32?"Yuvilmoqda":Math.abs(v.z-234)<7?"O‘ng yo‘lak • tekis to‘xtang":"Avtoyuvish • 234 m";
    setHudText("task",j.end||(j.demo?"▶ Namoyish • W bilan boshqaring":target)+"\n"+Math.ceil(j.until-s.t)+" s • "+(j.demo?target:(j.fault?"195 000":"320 000")+" so‘m"));
  }
  if(s?.comedy32 && s.customer?.stage==="scan" && !panel.open && Sim.near(player,-2,-4) && s.comedy32.served!==s.sold){
    s.comedy32.served=s.sold;
    checkout();
  }
  if(s?.comedy32)setHudText("task","Mehmonlar "+s.sold+"/3 • Choychaqa "+Sim.som(25*s.comedy32.tips)+(s.lineLesson.done?" • Tugadi":""));
  let msg="",warn=false;
  if(driving){
    if(v.wash32)msg="OQIM　"+Math.min(100,Math.floor((s.t-v.wash32.at)/6*100))+"%　•　To‘xtab turing";
    else if(active && v.radar32 && s.t-v.radar32.at<2.5){
      warn=v.radar32.over;
      msg="Patrul　"+v.radar32.kph+" km/h　"+(warn?"−"+Sim.som(v.radar32.fine):"✓");
    }else if(distance<35){
      msg="Radar　40 km/h　•　"+Math.ceil(distance)+" m";warn=v.kph>40;
    }else if(near && Math.abs(v.z-234)<14 && !j?.washed){
      msg="OQIM　•　"+Math.round(grime32(v)*100)+"% kir";
    }
  }
  alert.hidden=!msg;
  if(msg){setHudText("road32",msg);alert.classList.toggle("warn32",warn)}
}
