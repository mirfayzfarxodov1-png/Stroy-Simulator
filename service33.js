// Workshop and flatbed share the same articulated high-detail Orzu S.
let equipment33,truck33,arrival33;
function serviceStart33(tow){
  drive29();
  delete s.run29;
  Sim.begin33(s,tow);
  s.ps[0].msg=tow?"Motor ishlamayapti • Evakuator kerak":"Old chap shina teshildi";
  s.ps[0].until=4;
  equipment33??=kit33();
  if(tow && !arrival33){
    arrival33=glbLoader.loadAsync("models/recovery33.glb").then(({scene})=>{
      const root=group(game);
      root.visible=false;
      scene.userData.blenderRoot=true;
      scene.traverse(o=>{
        if(!o.isMesh)return;
        o.userData.fromBlender=true;o.castShadow=true;
        for(const key of ["normal","position"]){
          const a=o.geometry.attributes[key];
          if(a.isInterleavedBufferAttribute)o.geometry.setAttribute(key,a.clone());
        }
      });
      root.add(scene);
      const lights=[-1,1].map(k=>{
        const m=box(root,0xffa325,k*.436,2.759,2.56,.442,.099,.374);
        m.material=amber31;return m;
      });
      truck33={root,deck:scene.getObjectByName("Deck"),lights,axles:scene.children.filter(o=>o.name.startsWith("Axle"))};
    }).catch(e=>{arrival33=null;console.warn("Recovery model",e)});
  }
}
function kit33(){
  const jack=group(game,.87,.025,94.54),spare=group(game),wire=group(game);
  box(jack,0x182536,0,.027,0,.29,.042,.48);
  const arms=[-1,1].map(()=>box(jack,0xff8c19,0,.15,0,.079,.053,.43));
  const cap=box(jack,0x252932,0,.27,0,.183,.043,.222);
  for(const [r,d,c] of [[.765,.235,0x19212d],[.537,.258,0xadbcca],[.399,.27,0x293241],[.126,.288,0xceddeb]])
    box(spare,c,0,0,0,r,d,r,cyl).rotation.z=Math.PI/2;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    box(spare,0xa8b4c8,.139,.139*Math.cos(a),.139*Math.sin(a),.018,.214,.034).rotation.x=a;
  }
  box(wire,0xbac8ca,0,0,0,.029,.03,1);
  const bay=group(game,0,0,144);
  for(const k of [-1,1])box(bay,0x76ffbb,0,.062,k*4,7.6,.022,.154);
  label(bay,"144   /   SERVIS",0,3,0,3.51,.64,"#104b40").rotation.y=Math.PI;
  const helper=builder(game,0,0,0x214363);
  helper.walker=true;helper.visible=false;
  assetTasks[0].then(()=>{
    const model=loadedModels.get("foreman");
    if(model)installModel(helper,model,"foreman");
  });
  return {helper,jack,spare,arms,cap,wire,bay};
}
function advance33(){
  const j=s?.service33;
  if(!j || j.at!=null || j.drive || j.done || $("next33").disabled)return;
  act("service33:"+j.stage);
}
function serviceFrame33(dt){
  if(!equipment33)return;
  const j=s?.service33,kit=equipment33;
  const active=!!j && !j.done && !j.drive;
  $("svc33").hidden=!active;
  kit.bay.visible=!!j && !j.done && Math.abs(s.ps[0].z-144)<60;
  kit.jack.visible=kit.wire.visible=kit.spare.visible=false;
  kit.helper.visible=active && (!j.tow || j.stage<5);
  if(kit.helper.visible){
    dress(kit.helper,7);
    kit.helper.position.set(-2.24,.04,96.3);
    kit.helper.rotation.y=2.25;
    const arm=importedModels.get(kit.helper)?.nodes.ArmR;
    if(arm)arm.rotation.set(-.62,0,.77+.24*Math.sin(s.t*4));
  }
  if(truck33)truck33.root.visible=false;
  const rig=importedModels.get(car);
  if(rig?.key==="service33"){
    rig.model.rotation.x=s.car?.pitch||0;
    rig.model.position.y=s.car?.heave||0;
    for(const key of ["DoorL","DoorR","Boot","Hood"])rig.nodes[key].rotation.set(0,0,0);
    rig.nodes.Wheel0.position.x=.786;
    rig.nodes.Wheel0.scale.setScalar(1);
  }
  if(!j)return;
  const v=s.car;
  if(!active){
    if(j.tow && truck33 && s.t-j.finishedAt<6){
      const {root,deck,axles}=truck33,t=s.t-j.finishedAt;
      root.visible=true;
      deck.rotation.x=-.365*(1-T.MathUtils.smoothstep(t,0,1.2));
      root.position.z=150.024+2.6*Math.max(0,t-1.2)**2;
      for(const axle of axles)axle.rotation.x=(root.position.z-100)/.411;
    }
    setHudText("task",j.done?"Bajarildi • +"+Sim.som(j.pay):"144 m • Servisda to‘xtang\n"+Math.round(Math.abs(v.z-144))+" m • Space");
    return;
  }
  chaseView=true;hand.visible=cabView.visible=false;
  $("blink31").hidden=$("dash12").hidden=$("cameraMode").hidden=true;
  const list=j.tow?Sim.recovery33:Sim.repairs33;
  const ready=rig?.key==="service33" && (!j.tow || !!truck33);
  const busy=j.at!=null;
  setHudText("step33",(j.tow?"20　/　EVAKUATOR":"19　/　ORZU S")+"　　 "+(j.stage+1)+" / "+list.length);
  setHudText("note33",list[j.stage][0]);
  const quip=j.tow?
    ["Bugun mashina ham taksida ketadi!","Sekin tushiring, asfalt yangi.","Trosni mahkamlang.","Ana, o‘zi chiqyapti!","G‘ildiraklarni qotiring.","Yo‘l haqi hisoblagichini yoqmadim!","Manzilga yetdik. Besh yulduz berasizmi?"]:
    ["Mix topdik. Do‘kondan siznikimi?","Eshikni kengroq oching.","Zaxira shina qani?","Domkratni tekshiring.","Mixni esdalikka olib qo‘yaymi?","Ohista tushiring.","Moyni ham ko‘rib qo‘yamiz.","Bo‘ldi, endi sinovga!"];
  setHudText("helper33","Usta Olim  ·  "+quip[j.stage]);
  setHudText("next33",!ready?"3D yuklanmoqda…":busy?Math.round(j.progress*100)+"%":"Bajarish　↵");
  $("next33").disabled=!ready || busy;
  $("bar33").value=(j.stage+j.progress)/list.length;
  setHudText("task",j.tow?"Yo‘l yordami • 215 000 so‘m":"Shina servisi • 285 000 so‘mgacha");
  const smooth=x=>T.MathUtils.smoothstep(x,0,1);
  const step=i=>j.stage>i?1:j.stage<i?0:smooth(j.progress);
  const angle=step(2)*-1.18+step(5)*2.15;
  let eyeX=5.65*Math.cos(angle),eyeZ=5.65*Math.sin(angle),look=v.z;
  if(j.tow){eyeX=9.65;eyeZ=-4.77;look=v.z+2.1}
  if(!vr.active){
    const wide=Math.max(1,1.28/cam.aspect);
    cam.position.set(eyeX*wide,(j.tow?4.48:2.48)*wide,look+eyeZ*wide);
    cam.lookAt(0,j.tow?1.05:.69,look);
    cam.updateMatrixWorld();
  }
  if(!ready)return;
  const n=rig.nodes,w=n.Wheel0;
  if(!j.tow){
    const closing=step(7),lift=step(3)-step(5);
    n.DoorL.rotation.y=-1.11*(step(1)-closing);
    n.DoorR.rotation.y=.92*(step(1)-closing);
    n.Boot.rotation.x=1.26*(step(2)-closing);
    n.Hood.rotation.x=-1.08*(step(6)-closing);
    rig.model.position.y=.147*lift;
    kit.jack.visible=j.stage>=3 && j.stage<=5;
    kit.cap.position.y=.224+.145*lift;
    kit.arms.forEach((a,i)=>{a.position.y=.115+.073*lift;a.rotation.x=(i?1:-1)*Math.asin((.204+.145*lift)/.43)});
    const u=step(4),out=smooth(u*2)-smooth((u-.5)*2);
    w.position.x=.786+.866*out;
    w.position.y-=.42*smooth((u-.35)*6)*(1-smooth((u-.5)*7));
    w.scale.y=u<.5?.78:1;
    if(u<.5)w.position.y-=.075*(1-lift);
    kit.spare.visible=j.stage>=3 && j.stage<=5;
    kit.spare.position.set(1.63,.415,94.18+1.02*Math.sin(Math.PI*u));
    kit.spare.rotation.x=u*4.3;
    return;
  }
  const {root,deck,lights,axles}=truck33;
  const travel=step(5),unload=step(6);
  const tilt=step(1)-step(4)+Math.min(1,unload/.23);
  const truckZ=100.024+50*travel+15*(1-step(0));
  root.visible=true;root.position.set(0,.018,truckZ);
  for(const axle of axles)axle.rotation.x=(truckZ-100)/.411;
  lights.forEach((l,i)=>l.visible=Math.floor(s.t*5)%2===i);
  deck.rotation.x=-.365*tilt;
  const load=step(3)-Math.max(0,(unload-.23)/.77);
  const slope=smooth((load-.21)/.6);
  rig.model.position.y=.993*slope;
  rig.model.rotation.x=-.365*tilt*Math.sin(Math.PI*slope);
  for(const wheel of rig.wheels){
    wheel.userData.spin=wheel.rotation.x=load*5/.39;
  }
  const end=truckZ+1.1,start=v.z+2;
  kit.wire.visible=j.stage>=2 && j.stage<=4;
  kit.wire.scale.z=(end-start)*Math.max(.001,step(2));
  kit.wire.position.set(0,1.09,end-kit.wire.scale.z/2);
}
