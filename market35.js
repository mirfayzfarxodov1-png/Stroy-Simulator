// Supermarket practice starts at the entrance. The normal shift keeps its progression.
function practice35(){
  start(1);
  Sim.marketLesson35(s);
  Object.assign(s.cart,{x:-6,z:1.7});
  Object.assign(s.ps[0],{x:2,z:7.12,msg:"3 ta savdo • Omborga yana 3 ta tovar buyurtma qiling",until:8});
  cam.position.set(2,1.65,7.12);
  pitch=.065;goal=-1;introUntil=0;
}
let workers35;
function worker35(role){
  const o=builder(game,0,0,teal35,amber35);
  o.walker=true;o.visible=false;
  assetTasks[0].then(()=>{
    const model=loadedModels.get("foreman");
    if(model)installModel(o,model,"foreman",{teal:role==="cash"?teal35:0x274860,gold:amber35});
  });
  return o;
}
function marketFrame35(){
  if(!s)return;
  const team=s.crew35;
  if(!team)return;
  if(s.marketLesson){
    const orders=Math.min(3,s.orders35||0);
    setHudText("task",s.won35?"Supermarket • +180 000 so‘m":"Savdo "+Math.min(3,s.sold)+"/3   ·   Buyurtma "+orders+"/3\nB • Market boshqaruvi");
  }
  if(panel.open&&$("manager35"))refresh35();
  if(!workers35){
    if(team.cash==null && team.stock==null)return;
    const porter=worker35("stock"),crate=parcel(game,0,0,0);
    crate.scale.setScalar(.5);
    workers35={porter,crate,clerk:worker35("cash")};
  }
  const {clerk,porter,crate}=workers35,close=s.ps[me].z<29;
  clerk.visible=close&&team.cash!=null&&(!s.night||!!s.customer);
  porter.visible=close&&team.stock!=null&&!s.night;
  crate.visible=false;
  if(clerk.visible){
    clerk.position.set(-2.23,.037,-4.83);
    const n=importedModels.get(clerk)?.nodes;
    if(n){
      const f=Math.max(0,1-(s.t-(team.last??-5)));
      n.ArmR.rotation.x=-.53-.82*Math.sin(f*3.14);
      n.ArmL.rotation.x=-.52;
      n.Head.rotation.y=.34+.17*Math.cos(2*s.t);
    }
  }
  if(porter.visible){
    const t=s.t-(team.movedAt??-10);
    const u=team.moves && t<5?Math.sin(Math.PI*t/5)**2:0;
    const start=s.wide?7:3.15;
    const end=s.market35?5.7:s.wide?4.95:1.36;
    const x=start+(end-start)*u,z=-1.85-.93*u;
    porter.position.set(x,.04,z);
    porter.rotation.y=u>.96?Math.PI:u>.01?Math.atan2(end-start,-.93)+(t>2.5?Math.PI:0):-.66;
    const n=importedModels.get(porter)?.nodes;
    crate.visible=!!team.moves&&t<2.45;
    crate.position.set(x+Math.sin(porter.rotation.y)*.39,1.1,z+Math.cos(porter.rotation.y)*.39);
    if(n){
      const k=u>.01?.46*Math.sin(9*t):0;
      n.ArmR.rotation.x=crate.visible?-1.04:k;
      n.ArmL.rotation.x=crate.visible?-1.04:-k;
      if(n.LegL&&n.LegR){n.LegL.rotation.x=k;n.LegR.rotation.x=-k}
    }
  }
}
function manager35(){
  if(!s)return;
  pcPage("Market",`<div id="manager35">
    <header><b>STROY　<span>MARKET</span></b><strong id="money35"></strong></header>
    <div id="numbers35"></div><nav>
    <button data-tab="order">Buyurtma</button><button data-tab="bins">Zaxira</button>
    <button data-tab="crew">Ishchilar</button><button data-tab="build">Zal</button></nav>
    <p id="notice35" role="status"></p>
    <input type="search" placeholder="100 mahsulotdan qidirish…" aria-label="Katalogdan qidirish" id="filter35">
    <div id="list35"></div></div>`);
  const m=$("manager35");
  m.dataset.page="order";
  m.onclick=e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.dataset.tab){
      $("notice35").textContent="";
      m.dataset.page=b.dataset.tab;$("list35").scrollTop=0;
    }else if(b.dataset.command){
      act(b.dataset.command);
      $("notice35").textContent=code?"So‘rov yuborildi":s.ps[me].msg;
    }
    refresh35();
  };
  $("filter35").oninput=()=>{refresh35();$("list35").scrollTop=0};
  refresh35();
}
function refresh35(){
  const m=$("manager35");
  if(!m||!m.dataset.page)return;
  const page=m.dataset.page,crew=s.crew35,p=s.ps[me];
  const clean=str=>str.toLowerCase().replace(/[^a-z0-9]/g,"");
  const term=clean($("filter35").value);
  const sig=[page,term,s.wide,s.market35,s.day,s.night,crew.sales,crew.moves,crew.cash,crew.stock,p.m,s.sold,s.shelf.length,s.bins35.map(l=>l.bar).join()].join("|");
  if(m.last===sig)return;
  m.last=sig;
  m.querySelectorAll("nav button").forEach(b=>b.classList.toggle("selected",b.dataset.tab===page));
  $("money35").textContent=Sim.som(p.m);
  $("numbers35").textContent="Tokcha "+s.shelf.length+"/"+Sim.capacity35(s)+"　 ·　 Zaxira "+s.bins35.length+"/"+Sim.binLimit35(s)+"　 ·　 Savdo "+s.sold;
  $("filter35").hidden=page!=="order";
  const btn=(key,label,off=false)=>`<button data-command="${key}" ${off?"disabled":""}>${label}</button>`;
  const row=(title,desc,buttons)=>`<article><div><b>${title}</b><small>${desc}</small></div>${buttons}</article>`;
  let html="";
  if(page==="order"){
    html="<p>Yetkazish narxga kiritilgan. Yorliqli tovar zaxiraga tushadi. Zaxira bo‘limidan tokchaga qo‘ying.</p>";
    let hits=0;
    Sim.goods.forEach(([name,,sale],g)=>{
      if(!clean(name).includes(term))return;
      hits++;
      const price=Sim.price35(g),free=Sim.binLimit35(s)-s.bins35.length;
      html+=row(name,"Sotuv "+Sim.som(sale+(s.wide?30:0)),btn("store35:order:"+g+":1","1 × "+Sim.som(price),free<1||p.m<price)+btn("store35:order:"+g+":3","3 ta · "+Sim.som(price*3),free<3||p.m<price*3));
    });
    if(!hits)html+="<p>Mahsulot topilmadi.</p>";
  }else if(page==="bins"){
    html=s.bins35.map(l=>row(Sim.goods[l.g][0],"№ "+l.bar,btn("store35:put:"+l.bar,"Tokchaga",s.shelf.length>=Sim.capacity35(s)))).join("")||"<p>Zaxira bo‘sh. Buyurtma bo‘limidan mahsulot oling.</p>";
  }else if(page==="crew"){
    html="<p>To‘lov bir smena uchun. Ertasi kuni ishchilarni qayta yollash mumkin.</p>";
    for(const [id,name,work,fee] of [["cash","Dilshod · kassir","Xaridlarni skanerlaydi va to‘lov oladi",95],["stock","Anvar · omborchi","Har 5 soniyada tokchani zaxiradan to‘ldiradi",65]]){
      const hired=crew[id]!=null;
      html+=row(name,work,btn("store35:hire:"+id,hired?"Ishda · "+(id==="cash"?crew.sales||0:crew.moves||0):"Yollash · "+Sim.som(fee),hired||s.night||p.m<fee));
    }
  }else{
    html='<div class="cover35"></div>'+row("Qo‘shimcha zal","8 tokcha joyi · 18 zaxira",btn("expand",s.wide?"Ochildi":"550 000 so‘m",s.wide||p.m<550))+row("Stroy Market","12 tokcha joyi · 36 zaxira",btn("store35:build",s.market35?"Ochildi":"850 000 so‘m",s.market35||!s.wide||p.m<850));
  }
  const list=$("list35"),scroll=list.scrollTop;
  list.innerHTML=html;list.scrollTop=scroll;
}
