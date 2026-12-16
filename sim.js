const Sim = (() => {
  // Economy values are integer thousands of UZS.
  function som(value) {
    return (
      (value * 1000).toLocaleString("en-US").replaceAll(",", " ") + " so‘m"
    );
  }
  const course = [
    { x: 0, z: 10 },
    { x: 1.6, z: 6 },
    { x: 0, z: 2 },
  ];
  const goods = [
    ["Bo‘yoq", 60, 110],
    ["Sement", 120, 235],
    ["Taxta", 200, 390],
    ["Seyf", 320, 620],
    ["Kafel", 170, 370],
    ["Chiroq", 85, 165],
    ["Mix", 35, 76],
    ["Quvur", 100, 205],
    ["G‘isht", 75, 150],
    ["Eshik", 175, 335],
    ["Izolenta", 12, 30],
    ["Rozetka", 24, 57],
    ["Bolt", 8, 21],
    ["Ruletka", 19, 42],
    ["Bolg‘a",35,78], ["Otvyortka",16,39], ["Ombir",24,54],
    ["Kabel",52,114], ["LED lenta",36,83], ["Avtomat",49,109],
    ["Kran",85,172], ["Ventil",27,61], ["Shlang",46,102],
    ["Valik",23,53], ["Mo‘yqalam",11,27], ["Lak",58,127],
    ["Kaska",34,76], ["Qo‘lqop",9,22], ["Ko‘zoynak",18,43],
    ["Drel",195,398], ["Shurup",13,32], ["Parma",28,62],
    ["Yelim",21,48], ["Silikon",29,65], ["Ko‘pik",37,84],
    ["Qulf",43,96], ["Ilgak",12,29], ["Tutqich",32,73],
    ["Fonar",42,94], ["Batareya",14,34], ["Uzatgich",64,138],
    ["Skotch",10,25],
  ];
  const inventory = [
    [0, 1, 10],
    [2, 3, 6],
    [4],
    [5, 6, 11],
    [7, 8, 12],
    [9, 0],
    [1, 8],
    [4, 5],
    [0, 6, 13],
  ];
  const story = [
    [
      0,
      5,
      70,
      "Eski kinoteatr",
      "Bo‘ron kinoteatr peshtoqini ko‘chiribdi. Eshik rastasidan bo‘yoq olib kel. Kechqurun premyera!",
    ],
    [
      8,
      4,
      95,
      "Suv bosgan kirish",
      "Bu yerda kino emas, baliq ko‘rsatamiz shekilli! Quvur rastasidan g‘isht kerak.",
    ],
    [
      5,
      7,
      130,
      "Chiroqsiz premyera",
      "Elektrchi chiroqlarni Kafel rastasida unutibdi. Borib top, tomoshabinlar kutyapti!",
    ],
    [
      4,
      2,
      180,
      "So‘nggi qatnov",
      "Foyega kafel yetmayapti. Zavoddan yetkazsak, birinchi qator bizniki!",
    ],
  ];
  const weight = [1, 2, 3, 4, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1];
  while(weight.length<goods.length)weight.push(1);
  const shops = [
    [-8, 8, "Bozor"],
    [8, 8, "Ombor"],
    [8, 200, "Zavod"],
    [-8, 144, "Elektr"],
    [-8, 44, "Quvur"],
    [8, 44, "Eshik"],
    [8, 144, "G‘isht"],
    [8, 94, "Kafel"],
    [-8, 94, "Ranglar"],
  ];
  for (const [x, z, name, stock] of [
    [-8, 263, "Mis", [7, 12]],
    [8, 328, "Yoritish", [5, 11]],
    [-8, 390, "Yog‘och", [2, 9]],
    [8, 457, "Ulgurji", [6, 10, 13]],
    [-8, 519, "Granit", [4, 8]],
    [8, 584, "Metall", [3, 12]],
    [-8, 650, "Lak", [0, 10]],
    [8, 714, "Beton", [1, 8]],
    [-8, 779, "Depo", [5, 6, 13]],
  ]) {
    shops.push([x, z, name]);
    inventory.push(stock);
  }
  // Starter stalls stock a small selection of the new ranges.
  for(const [i,g] of [[0,41],[1,14],[2,29],[3,17],[4,20],[5,35],[6,32],[7,23],[8,24],[9,21],[10,18],[11,36],[12,27],[13,33],[14,16],[15,25],[16,26],[17,38]])inventory[i].push(g);
  // Shared junctions and destinations drive collision, navigation and scenery.
  const crossings36=[880,1000,1132];
  const areas36=[
    {x:-56,z:940,name:"Chorsu bozori",load:"Meva qutilari",color:0xf49b36},
    {x:56,z:940,name:"Aloqa minorasi",load:"Antenna",color:0x56d8c7},
    {x:56,z:1066,name:"Yashil bog‘",load:"Ko‘chatlar",color:0x96cb54},
    {x:-56,z:1066,name:"Temiryo‘l",load:"Ehtiyot qismlar",color:0xe86449}
  ];
  function cross36(z,r=6){return crossings36.some(k=>Math.abs(z-k)<=r)}
  function street36(x,z){
    const d=Math.abs(x);
    return d<=9 || (d<=62 && (cross36(z) || (d>=50 && z>=874 && z<=1138)));
  }
  function begin36(s){
    s.traffic28=true;
    s.city36={seen:[],target:0,count:0,wait:0};
    Object.assign(s.ps[0],{x:0,z:858,face:0,msg:"M • Xarita oching yoki birinchi chorrahadan buriling",until:6});
    s.car={model:"car",sedan29:true,x:0,z:858,yaw:0,team:[0],n:1,cargo:null,box:true,boxOwned:true,tuned:true};
  }
  function tour36(s,dt){
    const c=s.city36,p=s.ps[0],v=s.car;
    if(!c||!p)return;
    const i=areas36.findIndex(a=>dist(a,p)<5);
    if(i<0){c.wait=0;c.unloaded=false;return}
    const a=areas36[i];
    if(!c.seen.includes(i)){
      c.seen.push(i);
      const prize=c.seen.length===4?150:25;
      p.m+=prize;say(s,p,a.name+" ochildi • +"+som(prize));
    }
    if(c.unloaded||!v||v.team[0]!==0||!stopped25(v)||v.cargo||v.parcel25||s.tow||
        (c.job&&i!==c.target)){c.wait=0;return}
    c.wait+=dt;
    if(c.wait<1.5)return;
    c.wait=0;
    if(c.job){
      const pay=c.job.pay+(!c.job.red&&!c.job.dented&&(v.damage||0)<=c.job.damage?40:0);
      c.count++;p.m+=pay;c.job=null;c.unloaded=true;
      say(s,p,"Reys "+c.count+" • +"+som(pay));return;
    }
    c.target=(i+1+c.count%3)%4;
    const pay=60+Math.round(dist(a,areas36[c.target])/5);
    c.job={load:a.load,pay,damage:v.damage||0};
    say(s,p,a.load+" → "+areas36[c.target].name);
  }
  const roadEnd=1391;
  const lampStops=[13,49,99,149,205,268,333,395,462,524,589,655,719,784];
  for(const [i,name] of ["Asbob","Energiya","Suv","Pardoz","Himoya","Uskuna","Montaj","Furnitura","Nur"].entries()){
    const z=844+65*i,g=14+3*i;
    shops.push([i%2?-8:8,z,name]);
    inventory.push([g,g+1,g+2]);
    lampStops.push(z+5);
  }
  // Supplier, product, wholesale, retail, display family.
  const stock35=[
    [18,"Arra",48,99,"saw"],[18,"Egov",17,41,"tool"],[1,"Iskana",20,44,"tool"],
    [1,"Kalit",26,56,"tool"],[12,"Tarozi",87,182,"case"],[12,"Sath o‘lchagich",52,108,"level"],
    [3,"Patron",13,28,"lamp"],[3,"Kalit tugma",18,38,"case"],[19,"LED lampa",23,52,"lamp"],
    [19,"Saqlagich",12,26,"pack"],[10,"Projektor",125,258,"case"],[10,"Lyustra",165,334,"lamp"],
    [4,"Sifon",32,71,"pipe"],[4,"Mufta",11,25,"pipe"],[20,"Filtr",48,102,"tube"],
    [20,"Dush kallagi",63,132,"tool"],[9,"Tirsak",16,37,"pipe"],[9,"Xomut",8,19,"ring"],
    [8,"Grunt",48,93,"tin"],[8,"Emal",64,133,"tin"],[21,"Shpatel",22,48,"tool"],
    [21,"Bo‘yoq lotogi",16,38,"case"],[15,"Erituvchi",28,62,"tube"],[15,"Yog‘och moyi",65,138,"tin"],
    [22,"Niqob",12,25,"pack"],[22,"Quloqchin",44,92,"ring"],[16,"Ish etiklari",95,202,"pair"],
    [16,"Nimcha",52,113,"pack"],[23,"Silliqlagich",175,355,"drill"],[23,"Perforator",249,497,"drill"],
    [2,"Elektr arra",230,480,"saw"],[2,"Lazerli metr",142,289,"case"],[14,"Kesish diski",13,31,"ring"],
    [14,"Gayka",8,18,"pack"],[24,"Dyubel",12,29,"pack"],[24,"Anker",18,41,"pair"],
    [6,"Gips",45,94,"bag"],[6,"Qum",25,56,"bag"],[13,"Marmar",152,315,"tile"],
    [13,"Mozaika",74,156,"tile"],[7,"Fuga",29,63,"bag"],[7,"Kafel yelimi",55,117,"bag"],
    [25,"Oshiq-moshiq",22,47,"pair"],[25,"Zanjir",42,91,"ring"],[5,"Eshik ko‘zi",32,66,"pipe"],
    [5,"Surma qulf",43,92,"case"],[11,"Fanera",92,191,"tile"],[11,"Laminat",115,237,"tile"],
    [11,"Plintus",31,68,"level"],[17,"Kanistr",44,98,"tube"],[17,"Arqon",27,62,"ring"],
    [26,"Akkumulyator",198,398,"case"],[26,"Quvvatlagich",87,179,"case"],[0,"Chelak",20,43,"tin"],
    [0,"Supurgi",17,37,"tool"],[12,"Plyonka",35,77,"ring"],[9,"Suv hisoblagich",122,245,"case"],
    [22,"Birinchi yordam qutisi",67,136,"aid"]
  ];
  for(const [stall,name,cost,price,shape] of stock35){
    inventory[stall].push(goods.length);
    goods.push([name,cost,price,shape]);
    weight.push(1);
  }
  const capacity35=s=>s.market35?12:s.wide?8:4;
  const binLimit35=s=>s.market35?36:s.wide?18:8;
  const price35=g=>Math.ceil(goods[g][1]*11/10);
  function slot35(s,index){
    const bay=Math.floor(index/4);
    const x=s.market35?[1.48,3.78,6.08][bay]:2+4*bay;
    return x+(index%2?1:-1)*(s.market35 ? .49 : .55);
  }
  function put35(s,index){
    if(!s.bins35[index]||s.shelf.length+Number(!!s.customer?.loot)>=capacity35(s))return false;
    if(!s.shelf.length && s.open && !s.customer)scheduleVisit(s);
    s.shelf.push(s.bins35.splice(index,1)[0]);
    return true;
  }
  function manage35(s,i,p,k,tell){
    if(!s.marketLesson&&!near(p,-2,-4)&&!(s.market35&&near(p,7,-2)))return tell("Kassa yoniga boring");
    const [op,arg,qty]=k.split(":").slice(1);
    if(op==="build"){
      if(s.market35||!s.wide)return tell("Avval qo‘shimcha zalni oching");
      if(p.m<850)return tell("850 000 so‘m kerak");
      p.m-=850;s.market35=true;return tell("STROY MARKET ochildi!");
    }
    if(op==="hire"){
      const fee=arg==="cash"?95:arg==="stock"?65:0;
      if(!fee||s.crew35[arg]!=null||s.night)return tell("Bu smenada yollab bo‘lmaydi");
      if(p.m<fee)return tell("Pul yetmaydi");
      s.crew35[arg]=i;p.m-=fee;
      return tell(arg==="cash"?"Kassir Dilshod ish boshladi":"Omborchi Anvar ish boshladi");
    }
    if(op==="order"){
      const g=Number(arg),n=Number(qty);
      if(!Number.isInteger(g)||!goods[g]||![1,3].includes(n))return;
      if(s.bins35.length+n>binLimit35(s))return tell("Omborda joy yetmaydi");
      const total=n*price35(g);
      if(p.m<total)return tell("Pul yetmaydi");
      p.m-=total;s.orders35=(s.orders35||0)+n;
      for(let j=0;j<n;j++)s.bins35.push({g,bar:ean("24"+String(++s.serial).padStart(5,"0")),owner:i});
      return tell(goods[g][0]+" × "+n+" • Omborga keldi");
    }
    if(op==="put"){
      const at=s.bins35.findIndex(l=>l.bar===arg);
      if(at<0)return tell("Mahsulot ko‘chirilgan");
      return tell(put35(s,at)?"Tokchaga qo‘yildi":"Tokcha to‘la");
    }
  }
  function work35(s){
    const crew=s.crew35,c=s.customer;
    if(s.marketLesson&&!s.won35&&s.sold>=3&&s.orders35>=3){
      s.won35=true;s.ps[0].m+=180;say(s,s.ps[0],"Supermarket • +180 000 so‘m");
    }
    if(crew.stock!=null && !s.night && s.bins35.length && s.t>=(crew.next||0)){
      if(put35(s,0)){crew.moves=(crew.moves||0)+1;crew.movedAt=s.t}
      crew.next=s.t+5;
    }
    if(crew.cash==null || !c || c.audit30 || s.lineLesson || !c.item || c.item.torn)return;
    const key=({scan:"scan:"+c.item.bar,ring:"ring",pay:"collect",drawer:"drawer",deposit:"deposit"})[c.stage];
    if(!key)return;
    if(c.autoKey!==key){c.autoKey=key;c.autoAt=s.t+1.35;return}
    if(s.t<c.autoAt)return;
    const i=s.ps[crew.cash]?crew.cash:Object.keys(s.ps)[0];
    if(i==null)return;
    // Let the worker handle the drawer without moving the player’s hands.
    const worker={...s.ps[i],name:"Dilshod"};
    business(s,i,key,worker,null,()=>{},true);
    s.ps[i].m=worker.m;
    crew.last=s.t;
    if(!s.customer)crew.sales=(crew.sales||0)+1;
  }
  function marketLesson35(s){
    Object.assign(s,{wide:true,market35:true,marketLesson:true,open:true,next:s.t+9,sinceTheft:1});
    s.crew35={cash:0,stock:0,next:s.t+5};
    for(const g of [60,61,62,69,70,71,50,52,78,83,91,99,14,34,81,38,47,85])
      s.bins35.push({g,bar:ean("24"+String(++s.serial).padStart(5,"0")),owner:0});
    for(let n=0;n<capacity35(s);n++)put35(s,0);
  }

  function init() {
    return {
      t: 0,
      day: 1,
      dawn: 0,
      night: false,
      open: false,
      till: 0,
      receipts: [],
      serial: 0,
      batch: 0,
      stolen: 0,
      next: 0,
      line: [],
      sold: 0,
      quest: 0,
      chapter: 0,
      trip: 0,
      hit: {},
      reactions: {},
      wide: false,market35:false,bins35:[],crew35:{},
      ps: {},
      loads: [],
      shelf: [],
      cart: { x: 2.9, z: 1.25, n: 2, team: [], cargo: null },
      chat: [],
      weather: 0,
    };
  }
  function join(s, i) {
    s.ps[i] = {
      x: [-0.35, -1.6, 1.25, 2.1][i],
      z: 4.8,
      m: 500,
      name: "Usta " + (i + 1),
      emote: "",
      pose: 0,
      deal: 0,
      dance: 0,
      face: 0,
      msg: "",
      until: 0,
    };
  }
  function dist(p, o) {
    return Math.hypot(p.x - o.x, p.z - o.z);
  }
  function near(p, x, z) {
    return dist(p, { x, z }) < 2.25;
  }
  function held(s, i) {
    return [...vehicles(s), ...s.loads].find((a) => a?.team.includes(i));
  }
  function drop(s, i) {
    let a = held(s, i);
    if (a) {
      a.team = a.team.filter((j) => j !== i);
      if (a === s.cart) a.steer = 0;
      if (a.model) {
        a.roll = a.pitch = a.heave = 0;
        a.braking = false;
        a.gear = 0;
      }
      if (a.model) a.speed = a.lean = a.rpm = a.steer = a.vx = a.vz = a.kph = 0;
    }
  }
  function atDealer(p, workshop) {
    const x = workshop ? -p.x : p.x;
    return x >= 4 && x <= 9 && Math.abs(p.z - 25) <= (workshop ? 4 : 7.6);
  }
  function market(p) {
    return shops.findIndex(([x, z]) => near(p, x, z));
  }
  function available(s, p) {
    return [...vehicles(s), ...s.loads]
      .filter((a) => a && a.team.length < a.n && dist(a, p) < 2.5)
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
  }
  function say(s, p, msg) {
    p.msg = msg;
    p.until = s.t + 2.6;
  }
  function vehicles(s) {
    return [s.cart, s.car, s.bike].filter((v) => v && !(v === s.cart && s.tow));
  }
  function transport(s, p) {
    return vehicles(s)
      .filter((v) => dist(p, v) < 2.6)
      .sort((a, b) => dist(p, a) - dist(p, b))[0];
  }
  function moveTo(o, x, z, d) {
    let r = Math.hypot(x - o.x, z - o.z);
    if (r <= d) {
      o.x = x;
      o.z = z;
      return true;
    }
    o.x += ((x - o.x) * d) / r;
    o.z += ((z - o.z) * d) / r;
    return false;
  }
  function scheduleVisit(s) {
    s.next = s.t + 12 + Math.random() * 11;
  }
  // Only this simulation mutates stock, including when a room is online.
  function shopForGoods(s, c, dt) {
    if (c.stage === "browse") {
      if (c.slot == null) {
        c.slot = s.sold % s.shelf.length;
        const item = s.shelf[c.slot];
        c.want = item.g;
        c.pick = item.bar;
      }
      const x = slot35(s,c.slot);
      if (moveTo(c, x, -3.36, dt * 1.75)) {
        c.stage = "reach";
        c.at = s.t;
      }
      return;
    }
    if (s.t - c.at < 1.25) return;
    const item = s.shelf.splice(c.slot, 1)[0];
    delete c.slot;
    delete c.pick;
    item.given = s.t;
    item.price = goods[item.g][2] + (s.wide ? 30 : 0);
    c.basket.push(item);
    if (c.basket.length < c.count && s.shelf.length) {
      c.stage = "browse";
      return;
    }
    c.item = c.basket[0];
    c.want = c.item.g;
    c.stage = "toTill";
    c.handover = s.t;
    c.price = c.basket.reduce((sum, line) => sum + line.price, 0);
  }
  function shift(s, dt) {
    if (!s.night && s.t - s.dawn >= 240) {
      s.night = true;
      s.open = false;
      s.line = [];
      if (s.customer?.stage === "walk") s.customer = null;
    }
    if (s.departing) {
      const d = s.departing;
      const [x, z] = [
        [-0.45, -1.5],
        [-0.45, 1.6],
        [5, 1.6],
        [5, 19],
      ][d.step];
      if (moveTo(d, x, z, dt * 2.65) && ++d.step === 4) delete s.departing;
    }
    const line = (s.line ??= []);
    const current = s.customer;
    // Only the active buyer can touch stock. Reserve enough units for
    // their remaining requests, and leave one per customer in the line.
    const pending = ["walk", "browse", "reach"].includes(current?.stage)
      ? current.count - current.basket.length
      : 0;
    if (!s.open || (!current && !s.shelf.length)) line.length = 0;
    if (
      s.open &&
      current &&
      !current.stage.startsWith("steal") &&
      current.stage !== "walk" &&
      line.length < 2 &&
      s.shelf.length - pending > line.length &&
      s.t >= (s.lineAt || 0)
    ) {
      line.push({
        person: (s.sold + 1 + line.length) % 7,
        x: 1.15,
        z: 8,
        entered: false,
      });
      s.lineAt = s.t + 3.5;
    }
    for (const [i, q] of line.entries()) {
      if (!q.entered) q.entered = moveTo(q, 1.05 + i * 1.22, 0.38, dt * 2.12);
      else moveTo(q, 1.05 + i * 1.22, -1.1 + i * 0.25, dt * 2.12);
    }
    if (!current && !s.departing && s.open && s.shelf.length && s.t >= s.next) {
      const first = line[0];
      if (!first || first.entered) {
        if (first) line.shift();
        let item = s.shelf[s.sold % s.shelf.length];
        s.customer = {
          x: first?.x ?? -5,
          z: first?.z ?? 19,
          stage: "walk",
          want: item.g,
          count: Math.max(
            1,
            Math.min(s.shelf.length - line.length, 2 + (s.sold % 2)),
          ),
          basket: [],
          scanned: 0,
          subtotal: 0,
          person: first?.person ?? s.sold % 7,
          step: first ? 2 : 0,
        };
      }
    }
    let c = s.customer;
    if (!c || security(s, dt)) return;
    if (c.stage === "browse" || c.stage === "reach")
      return shopForGoods(s, c, dt);
    if (c.stage === "walk") {
      let coords = [
        [-5, 1.6],
        [-0.35, 1.6],
        [-0.35, -1.55],
      ][c.step];
      if (moveTo(c, ...coords, dt * 2.65) && ++c.step === 3) {
        c.stage =
          !s.lineLesson && !s.marketLesson &&
          s.wide &&
          (!s.sinceTheft || s.sinceTheft >= 4 || Math.random() < 0.25)
            ? "stealWalk"
            : "browse";
        s.sinceTheft = c.stage === "browse" ? (s.sinceTheft || 0) + 1 : 1;
      }
    } else if (c.stage === "toTill" && moveTo(c, -2, -2.55, dt * 1.5))
      c.stage = "scan";
  }
  function business(s, i, k, p, a, tell,auto=false) {
    let c = s.customer,
      desk = auto || near(p, -2, -4);
    if (k === "toggle") {
      if (s.night) return tell("Tungi smena tugadi");
      s.open = !s.open;
      if (s.open && !c) scheduleVisit(s);
      if (!s.open) s.line = [];
      if (!s.open && c?.stage === "walk") s.customer = null;
      return tell(s.open ? "Do‘kon ochildi" : "Do‘kon yopildi");
    }
    if (k === "finish" && desk && !s.night && !c) {
      s.night = true;
      s.open = false;
      s.line = [];
      return;
    }
    if (k === "settle" && s.night && desk && !s.report && !c) {
      let ids = Object.keys(s.ps),
        share = Math.floor(s.till / ids.length),
        extra = s.till % ids.length;
      let payouts = ids.map((id, n) => {
        let amount = share + (n < extra ? 1 : 0);
        s.ps[id].m += amount;
        return { name: s.ps[id].name, amount };
      });
      s.report = {
        day: s.day,
        clerk: p.name,
        total: s.till,
        payouts,
        count: s.receipts.length,
      };
      s.till = 0;
      return tell("Tushum taqsimlandi");
    }
    if(k==="lounge38" || k==="garage38"){
      if(!s.house||!near(p,-8,200)||a)return tell("Uy oldiga piyoda boring");
      const cost=k==="garage38"?125:65;
      if(s[k])return tell("Bu allaqachon olingan");
      if(p.m<cost)return tell("Mablag‘ yetmaydi");
      p.m-=cost;s[k]=true;
      return tell(k==="garage38"?"Garaj ochildi • 209 m":"Divan, stol va chiroq o‘rnatildi");
    }
    if(k==="repair38"){
      if(!s.garage38||!a?.model||a.team[0]!==i||!stopped25(a)||!near(a,-11.8,209))return tell("Garaj ichida to‘xtang");
      if(s.homeLesson38&&!s.lounge38)return tell("Avval uyga mebel oling");
      if(!a.damage)return tell("Transport soz");
      if(s.repaired38===s.day)return tell("Bugungi ta’mirdan foydalandingiz");
      s.repaired38=s.day;a.damage=0;delete a.impact25;
      if(s.homeLesson38&&!s.homeDone38&&s.lounge38){
        s.homeDone38=true;p.m+=100;return tell("Orzu S soz • +100 000 so‘m");
      }
      return tell("Uy garajida ta’mirlandi");
    }
    if (k === "house" || k === "bed") {
      if (!near(p, -8, 200)) return tell("Uy quriladigan yerga boring");
      if (k === "house" && !s.house && p.m >= 240) {
        s.house = true;
        p.m -= 240;
        return tell("Jamoa uyi qurildi!");
      }
      if (k === "bed" && s.house && !s.bed && p.m >= 80) {
        s.bed = true;
        p.m -= 80;
        return tell("Karavot tayyor");
      }
      return tell("Uy yoki mablag‘ni tekshiring");
    }
    if (k === "sleep" && s.night && s.report) {
      if (!(s.bed ? near(p, -8, 200) : desk))
        return tell(s.bed ? "Uyga boring" : "Kassaga boring");
      p.ready = true;
      if (!Object.values(s.ps).every((q) => q.ready))
        return tell("Sheriklarni kutyapmiz");
      s.day++;s.crew35={};
      s.night = false;
      s.dawn = s.t;
      s.receipts = [];
      delete s.departing;
      s.report = null;
      s.open = false;
      for (let q of Object.values(s.ps)) {
        q.ready = false;
        if (s.bed) q.m += 15;
        say(s, q, "Yangi kun • Do‘konni oching");
      }
      return;
    }
    if (k === "bike" && desk && !s.bike) {
      if (p.m < 350) return tell("350 000 so‘m kerak");
      p.m -= 350;
      s.bike = { model: "bike", x: -3, z: 3, n: 1, team: [], cargo: null };
      return tell("Mototsikl tashqarida");
    }
    if (k === "hitch" && a && (a === s.car || a === s.bike)) {
      if (s.coupling) return tell("Qulf harakatda");
      if (a.kph > 1) return tell("Avval to‘xtang");
      const release = s.tow === a.model;
      if (!release && (s.tow || s.cart.team.length || dist(a, s.cart) > 4.5))
        return tell("Bo‘sh aravaga yaqinlashing");
      const angle = -(a.yaw ?? -p.face);
      s.coupling = {
        at: s.t,
        model: a.model,
        release,
        x: s.cart.x,
        z: s.cart.z,
        yaw: s.cart.yaw || 0,
        angle,
        driver: i,
      };
      if (!release) s.tow = a.model;
      a.yaw = -angle;
      a.speed = a.vx = a.vz = 0;
      return tell(release ? "Qulf ochilyapti" : "Tirkama ulanyapti");
    }
    if (!c) return false;
    if (!desk || a) return false;
    if (c.item?.bar && c.stage === "scan" && (k.startsWith("scan:") || k.startsWith("manual:"))) {
      if (c.item.torn) {
        if (!c.audit30) return false;
        if (k === "scan:"+c.item.bar) {
          c.failed30 = c.item.bar;
          return tell("Yorliq yirtilgan • oxirgi 4 raqamni kiriting");
        }
        if (c.failed30 !== c.item.bar || !/^manual:[0-9]{4}$/.test(k)) return false;
        if (k.slice(7) !== c.item.bar.slice(-4)) {
          c.audit30.errors++;
          return tell("Kod mos kelmadi");
        }
        delete c.failed30;
      } else if (k !== "scan:"+c.item.bar) return false;
      const line = c.item;
      c.subtotal += line.price;
      c.scanned++;
      if (c.scanned === c.basket.length) c.stage = "ring";
      else {
        c.item = c.basket[c.scanned];
        c.want = c.item.g;
      }
      return tell(goods[line.g][0] + " • " + som(line.price));
    }
    if (k === "ring" && c.stage === "ring") {
      c.stage = "pay";
      c.issued = s.t;
      c.cashier = i;
      p.motion = "receipt";
      p.started = s.t;
      return tell("Mijoz pul uzatdi");
    }
    if (k === "collect" && c.stage === "pay") {
      c.stage = "drawer";
      p.motion = "cash";
      p.started = s.t;
      return tell(som(c.price) + " olindi");
    }
    if (k === "drawer" && c.stage === "drawer") {
      c.stage = "deposit";
      return;
    }
    if (k === "deposit" && c.stage === "deposit") {
      p.motion = "deposit";
      p.started = s.t;
      if(c.reply32){
        p.m+=25;
        if(s.comedy32)s.comedy32.tips++;
      }
      s.till += c.price;
      s.sold++;
      s.receipts.push({
        bar: c.basket.map((l) => l.bar).join(", "),
        name: c.basket.map((l) => goods[l.g][0]).join(", "),
        lines: c.basket,
        price: c.price,
        cashier: auto?"Dilshod":p.name,
      });
      let contract = story[s.chapter];
      if (contract && c.basket.some((l) => l.g === contract[0])) {
        p.m += contract[2];
        s.chapter++;
        s.chapterTime = s.t;
      }
      reward(s, p, 0);
      if (c.basket.some((l) => l.g === 4)) reward(s, p, 5);
      s.departing = {
        person: c.person,
        x: c.x,
        z: c.z,
        step: 0,
        stage: "leave",
        basket: c.basket,
      };
      s.customer = null;
      if (s.line?.length) s.next = s.t + 4;
      else scheduleVisit(s);
      if (c.audit30) {
        const bonus = c.audit30.errors ? 65 : 125;
        p.m += bonus;
        return tell("Kassa • +" + som(bonus) + " • Xato " + c.audit30.errors);
      }
      if (s.lineLesson && s.sold === 3 && !s.lineLesson.done) {
        s.lineLesson.done = true;
        p.m += 90;
        return tell(s.comedy32?"Uch mehmon • +"+som(90+s.comedy32.tips*25):"Uch xaridor • +90 000 so‘m");
      }
      return tell("Kassaga +" + som(c.price)+(c.reply32?" • Choychaqa +25 000 so‘m":""));
    }
    return false;
  }

  function labelLesson30(s) {
    const basket = [1,10,6,0,13].map((g,i) => ({
      g, bar:ean("24"+String(++s.serial).padStart(5,"0")), price:goods[g][2],
      given:0, torn:i===1 || i===3
    }));
    Object.assign(s.customer,{basket,count:basket.length,item:basket[0],want:basket[0].g,
      scanned:0,subtotal:0,price:basket.reduce((sum,l)=>sum+l.price,0),
      audit30:{errors:0}});
  }
  function ean(digits) {
    return (
      digits +
      ((10 -
        ([...digits].reduce(
          (sum, n, j) => sum + (j % 2 ? 1 : 3) * Number(n),
          0,
        ) %
          10)) %
        10)
    );
  }
  function disruption(s, o, z) {
    if (s.rally24 || s.hen || !z || o.z < 4 || o.z > roadEnd-4) return;
    let h = s.hazard;
    if (
      h &&
      ((o.z - h.z) * (h.direction || 1) > 12 ||
        Math.abs(o.z - h.z) > 42 ||
        s.t - h.at > 65)
    ) {
      s.hazard = null;
      s.retryAt = s.t + 32 + Math.random() * 45;
    }
    if (s.hazard || s.t < (s.retryAt || 0)) return;
    // Roll once per travelled section, independent of the render rate.
    s.checkpoint ??= o.z;
    s.interval ??= 30 + Math.random() * 60;
    if (Math.abs(o.z - s.checkpoint) < s.interval) return;
    s.checkpoint = o.z;
    s.interval = 45 + Math.random() * 74;
    if (Math.random() < 0.56) {
      let dest = o.z + Math.sign(z) * (24 + Math.random() * 7);
      if (dest < 7 || dest > roadEnd-4) return;
      let kind =
        s.prevKind == null
          ? Math.floor(Math.random() * 4)
          : (s.prevKind + 1 + Math.floor(Math.random() * 3)) % 4;
      s.prevKind = kind;
      s.hazard = {
        kind,
        z: dest,
        direction: Math.sign(z),
        x: (Math.random() < 0.5 ? -1 : 1) * 1.58,
        at: s.t,
      };
    }
  }
  function security(s, dt) {
    let c = s.customer;
    if (!c || !c.stage.startsWith("steal")) return false;
    if (c.stage === "stealWalk" && moveTo(c, 1.8, -3.45, dt * 2)) {
      c.stage = "stealGrab";
      c.at = s.t;
    } else if (c.stage === "stealGrab" && s.t - c.at > 2) {
      c.loot = s.shelf.shift();
      c.stage = "stealRun";
    } else if (c.stage === "stealRun" && moveTo(c, 0, 6, dt * 1.65)) {
      s.stolen++;
      s.customer = null;
      s.next = s.t + 5;
      for (let p of Object.values(s.ps))
        say(s, p, goods[c.loot.g][0] + " yo‘qoldi!");
    }
    return true;
  }
  const runs25=[
    {name:"Do‘konga moy",z:14,price:85,time:50},
    {name:"Elektr ustasiga akkumulyator",z:136,price:125,time:55},
    {name:"Zavodga oyna",z:200,price:180,time:48,bonus:60},
    {name:"Lak sexiga bo‘yoq",z:650,price:320,time:80,bonus:100,limit:45},
    {name:"Suv • favqulodda kran",z:974,price:425,time:155,bonus:125,limit:45},
    {name:"Nur • zaxira batareyalar",z:1364,price:610,time:215,bonus:160,limit:45}
  ];
  const dispatch27=["oil25","cell25","glass27","paint27","water34","light34"];
  function pay27(job){
    const run=runs25[job.id];
    return run.price-(job.dented?(run.bonus||25):job.fast?run.bonus:0);
  }
  function pit34(z){return z>634?1200:68}
  function zone25(v) {
    if(!v?.model || Math.abs(v.z-pit34(v.z))>5) return "";
    return v.x>=1 ? "fuel" : v.x<=-1 ? "repair" : "middle";
  }
  function stopped25(v){return (v.kph||0)<=1 && Math.abs(v.speed||0)<.3}
  function destination25(v){
    return v?.parcel25 && Math.abs(v.z-runs25[v.parcel25.id].z)<3.8 && Math.abs(v.x)<4;
  }
  function maintenance25(s,p,v,k,tell){
    if(!v?.model || s.rally24 || !stopped25(v))return tell("Avval to‘xtang");
    const zone=zone25(v), job=v.parcel25;
    if(k==="deliver25"){
      if(!job || !destination25(v) || s.t>=job.until)return;
      const info=runs25[job.id];
      const prize=pay27(job);
      p.m+=prize;
      if(s.nightRide34 && job.id>=4)s.end34="Yetkazildi • +"+som(prize);
      delete v.parcel25;
      return tell(info.name+" • +"+som(prize));
    }
    if(dispatch27.includes(k)){
      if(!zone || pit34(v.z)!==68 || job || v.cargo || s.tow || s.hen || s.coupling) return tell("Bo‘sh transport bilan bekatga keling");
      const id=dispatch27.indexOf(k);
      v.parcel25={id,until:s.t+runs25[id].time};
      // The station dispatches each parked vehicle facing its destination.
      v.yaw=id?0:-Math.PI;
      p.face=-v.yaw;
      v.speed=v.steer=v.vx=v.vz=0;
      return tell(runs25[id].name+" • Yuk ortildi");
    }
    const fuel=v.fuel??100, damage=v.damage||0;
    if(k==="reserve25" && fuel<=0 && zone!=="fuel"){
      v.fuel=15;
      return tell("Yo‘l yordami • 15% zaxira");
    }
    const fill=k==="fuel25" && zone==="fuel", fix=k==="fix25" && zone==="repair";
    if(!fill && !fix)return;
    const cost=fill?Math.ceil((100-fuel)*.45):Math.ceil(damage*.8);
    if(cost<=0)return tell(fill?"Bak to‘la":"Transport soz");
    if(p.m<cost){
      if(fill && fuel<=0){ v.fuel=15;return tell("15% bepul zaxira"); }
      return tell(som(cost)+" kerak");
    }
    p.m-=cost;
    if(fill)v.fuel=100;
    else {v.damage=0;delete v.impact25}
    v.service25={fill,at:s.t};
    tell((fill?"Bak to‘ldi":"Ta’mirlandi")+" • −"+som(cost));
  }
  const repairs33=[
    ["Avariya chirog‘ini yoqish",.45],["Eshikni ochish",.85],["Bagajni ochish",.85],
    ["Domkratni ko‘tarish",1.25],["G‘ildirakni almashtirish",2.6],["Mashinani tushirish",1.15],
    ["Kapotni ochish",.9],["Tekshirish va yopish",1.45]
  ];
  const recovery33=[
    ["Evakuator chaqirish",3.6],["Platformani tushirish",1.6],["Lebedkani ulash",1.25],
    ["Mashinani tortish",4],["Platformani mahkamlash",1.6],["Ustaxonaga olib borish",8],
    ["Mashinani tushirish",5.8]
  ];
  function begin33(s,tow){
    const v=s.car;
    s.service33={tow,stage:0,at:null,progress:0,drive:false,done:false};
    Object.assign(v,{x:0,z:94,speed:0,yaw:0,team:[0],sedan29:true,flat33:true,ind31:null});
    Object.assign(s.ps[0],{x:0,z:94,face:0});
    s.traffic28=false;
  }
  function serviceTick33(s){
    const j=s.service33,v=s.car;
    if(!j || j.done || !v)return;
    if(j.drive){
      if(v.team[0]!==0 || !stopped25(v) || Math.abs(v.z-144)>4 || Math.abs(v.x)>3.8)return;
    }else{
      if(j.at==null)return;
      const list=j.tow?recovery33:repairs33;
      j.progress=Math.min(1,(s.t-j.at)/list[j.stage][1]);
      const u=j.progress*j.progress*(3-2*j.progress);
      if(j.tow){
        if(j.stage===3)v.z=94+5*u;
        if(j.stage===5)v.z=99+50*u;
        if(j.stage===6)v.z=149-5*Math.max(0,(u-.23)/.77);
        s.ps[0].z=v.z;
      }
      if(j.progress<1)return;
      if(!j.tow && j.stage===4)v.flat33=false;
      j.stage++;j.at=null;j.progress=0;
      if(j.stage<list.length)return;
      v.ind31=null;v.flat33=false;
      if(!j.tow){j.drive=true;return}
    }
    j.done=true;j.finishedAt=s.t;
    j.pay=j.tow?215:(v.damage?160:285);
    s.ps[0].m+=j.pay;
    say(s,s.ps[0],"Servis • +"+som(j.pay));
  }
  function act(s, i, k) {
    let p = s.ps[i];
    if (!p || typeof k != "string") return;
    let a = held(s, i),
      b = available(s, p),
      v = transport(s, p),
      m = market(p),
      tell = (t) => say(s, p, t);
    if(s.city36?.job && [...dispatch27,"load","hitch"].includes(k))return tell("Avval shahar yukini yetkazing");
    if ([...dispatch27,"deliver25","fuel25","fix25","reserve25"].includes(k))
      return maintenance25(s,p,a,k,tell);
    if (a?.parcel25 && ["hitch","load","ride"].includes(k))return tell("Avval buyurtmani yetkazing");
    if (k==="left31" || k==="right31" || k==="hazard31"){
      if(!s.car || a!==s.car || a.team[0]!==i)return;
      a.ind31=a.ind31===k?null:k;
      a.flash31=s.t;
      a.turned31=false;
      return;
    }
    const job33=s.service33;
    if(job33 && !job33.done && !job33.drive){
      if(i===0 && a===s.car && job33.at==null && k==="service33:"+job33.stage){
        job33.at=s.t;
        if(job33.stage===0){a.ind31="hazard31";a.flash31=s.t}
      }
      return;
    }
    if(k==="wash32"){
      if(!s.car || a!==s.car || a.team[0]!==i || !washZone32(a) || !stopped25(a) || a.wash32)return;
      if(s.tow || s.coupling)return tell("Avval tirkamani ajrating");
      if((a.dirt32||0)<.02)return tell("Mashina hali toza");
      if(p.m<15)return tell("15 000 so‘m kerak");
      a.wash32={at:s.t,driver:i,initial:a.dirt32};
      return tell("Ko‘pik • 6 soniya to‘xtab turing");
    }
    if(k.startsWith("reply32:")){
      const c=s.customer,guest=guests32[c?.person-4];
      if(!guest || !near(p,-2,-4) || a || c.stage!=="scan" || c.reply32!=null || !/^reply32:[01]$/.test(k))return;
      c.reply32=Number(k.slice(-1))===guest.correct;
      c.answerTime32=s.t;
      return tell(c.reply32?guest.joke:"Mayli, faqat chekni bering!");
    }
    if (k === "hen23") {
      if (!atDealer(p,false) || a || s.hen || s.henDay === s.day || !s.car ||
          s.car.team.length || s.car.cargo || s.car.parcel25 || s.tow || s.coupling ||
          Math.abs(s.car.z-25) > 7.6 || s.car.x < 0)
        return tell("Bo‘sh pikapni avtosalon oldiga olib keling");
      s.hen = {id:i, route:[18,12,5.8], index:0, wait:0, until:s.t+65};
      return tell("Pikapga mining. Uch bekatda jo‘jalarni oling!");
    }
    if (
      k === "buySedan29" || k === "buyVan28" || k === "road28" || k === "grip28" ||
      k === "tunePickup" ||
      k === "boxPickup" ||
      k === "buyExpress" ||
      k === "buyPickup" ||
      k === "buyMoto" ||
      k === "upgradeCart" ||
      k === "paintPickup"
    ) {
      const workshop = k === "upgradeCart";
      if (a || !atDealer(p, workshop))
        return tell("Savdo nuqtasiga piyoda boring");
      if(k==="road28"){
        s.traffic28=!s.traffic28;
        return tell(s.traffic28?"Yo‘lda transport harakati yoqildi":"Transport harakati o‘chirildi");
      }
      if(k==="grip28"){
        const v=s.car;
        if(!v || v.team.length || s.tow || s.coupling || v.grip28)return tell("Bo‘sh mashina kerak yoki shina o‘rnatilgan");
        if(p.m<65)return tell("65 000 so‘m kerak");
        p.m-=65;v.grip28=true;
        return tell("Yomg‘ir shinalari o‘rnatildi");
      }
      if (workshop) {
        if (s.cart.pro) return tell("Pro to‘plam o‘rnatilgan");
        if (s.tow || s.cart.team.length || s.cart.cargo || s.coupling)
          return tell("Aravani bo‘shating");
        if (p.m < 120) return tell("120 000 so‘m kerak");
        p.m -= 120;
        s.cart.pro = true;
        Object.assign(s.cart, { x: -4, z: 25, yaw: 0 });
        return tell("Pro arava tayyor • Yurish tezligi +25%");
      }
      if (k === "boxPickup" || k === "tunePickup") {
        const v = s.car,
          box = k === "boxPickup";
        if (!v || v.team.length || s.tow || v.cargo || s.coupling)
          return tell("Pikapni va yukxonani bo‘shating");
        if(box && v.sedan29)return tell("Sedan kuzovi almashtirilmaydi");
        if(box && v.van28)return tell("Furgon kuzovi yopiq");
        if (!box && v.tuned) return tell("Sport to‘plami o‘rnatilgan");
        const cost = box ? (v.boxOwned ? 0 : 155) : 95;
        if (p.m < cost) return tell(som(cost) + " kerak");
        p.m -= cost;
        if (box) {
          v.boxOwned = true;
          v.box = !v.box;
          return tell(
            v.box ? "Express kuzovi o‘rnatildi" : "Ochiq kuzov tayyor",
          );
        }
        v.tuned = true;
        return tell("Sport • dvigatel va tormoz yangilandi");
      }
      if (k === "paintPickup") {
        if (!s.car || s.car.team.length || s.tow || s.coupling)
          return tell("Pikap bo‘sh bo‘lishi kerak");
        if (p.m < 35) return tell("35 000 so‘m kerak");
        p.m -= 35;
        s.car.paint = ((s.car.paint || 0) + 1) % 3;
        return tell("Pikap rangi yangilandi");
      }
      const model = k === "buyMoto" ? "bike" : "car",
        price = k==="buySedan29"?830:k==="buyVan28"?920:k === "buyExpress" ? 855 : model === "car" ? 700 : 350;
      if (s[model]) return tell("Transport allaqachon bor");
      if (p.m < price) return tell(som(price) + " kerak");
      p.m -= price;
      s[model] = {
        model,
        van28:k==="buyVan28",sedan29:k==="buySedan29",
        box: k === "buyExpress" || k==="buyVan28" || k==="buySedan29",
        boxOwned: k === "buyExpress",
        x: 2,
        z: model === "car" ? 25 : 21.5,
        yaw: -Math.PI,
        n: 1,
        team: [],
        cargo: null,
      };
      if(k==="buyVan28"||k==="buySedan29")s.traffic28=true;
      return tell("Transport salon oldida tayyor");
    }
    if (k === "jump") {
      if (!a && !p.seated && !p.height && !p.vy) p.vy = 4.8;
      return;
    }
    if (k === "express") {
      if (p.expressUntil) {
        if (s.t >= p.expressUntil) {
          delete p.expressUntil;
          return tell("Vaqt tugadi");
        }
        if (!near(p, -2, -4) || a)
          return tell("Transportdan tushib, kassaga boring");
        delete p.expressUntil;
        p.expressDay = s.day;
        p.m += 145;
        return tell("Express yetkazildi • +145 000 so‘m");
      }
      if (p.expressDay === s.day) return tell("Yangi jo‘natma ertaga keladi");
      if (!near(p, -6.8, 312) || a) return tell("Bekatga piyoda yaqinlashing");
      p.expressUntil = s.t + 90;
      return tell("07-shkaf • 90 soniyada kassaga yetkazing");
    }
    if (k === "seat" || k === "stand") {
      p.seated = k === "seat" && near(a || p, -2, -4);
      return;
    }
    if (k === "cameras" || k === "tv") {
      let cost = k === "tv" ? 160 : 110;
      if (!s.wide || !near(p, -2, -4) || s[k] || p.m < cost)
        return tell("Zal yoki mablag‘ni tekshiring");
      p.m -= cost;
      s[k] = true;
      return tell(k === "tv" ? "TV o‘rnatildi" : "Kameralar o‘rnatildi");
    }
    if (k === "stopThief") {
      const c = s.customer;
      if (
        c?.stage.startsWith("steal") &&
        (near(p, c.x, c.z) || (s.tv && s.cameras && near(p, -2, -4)))
      ) {
        if (c.loot) s.shelf.unshift(c.loot);
        s.customer = null;
        s.next = s.t + 4;
        return tell("Tovar saqlab qolindi!");
      }
      return;
    }
    if (k.startsWith("stock:") || k === "print") {
      if (a?.g == null || a.team.length < a.n || !near(a, -2, -4) || a.check)
        return;
      if (k === "print") {
        if (!a.bar) return;
        a.printed = true;
        a.printedAt = s.t;
        return tell("Chek tayyor • Yorliqni yopishtiring");
      }
      let [, id, name, bar] = k.split(":");
      if (a.bar || String(a.id) !== id) return;
      const norm = (v) =>
        String(v)
          .toLowerCase()
          .trim()
          .replace(/[‘’'ʻ`]/g, "");
      if (norm(name) !== norm(goods[a.g][0]))
        return tell("Qutidagi nomni tekshiring");
      if (a.factory && bar !== a.factory) return tell("Barkodni tekshiring");
      a.bar = a.factory || ean("24" + String(++s.serial).padStart(5, "0"));
      return tell("Kirim saqlandi • " + a.bar);
    }
    if(k.startsWith("store35:"))return manage35(s,i,p,k,tell);
    if (business(s, i, k, p, a, tell) !== false) return;
    if (k.startsWith("name:")) {
      const n = k
        .slice(5)
        .replace(/[^\p{L}\p{N} _’‘'-]/gu, "")
        .trim()
        .slice(0, 16);
      if (n) p.name = n;
      return;
    }
    if (
      ["finger", "wave", "clap", "dance", "point", "peace", "thumb"].includes(k)
    ) {
      const nearby = [
        ["guide", -1.55, 1.13],
        ...shops.map(([x, z], j) => ["v" + j, x, z]),
      ];
      if (s.customer) nearby.push(["customer", s.customer.x, s.customer.z]);
      if (p.police?.started) nearby.push(["cop" + i, p.police.x, p.police.z]);
      for (const [j, q] of Object.entries(s.ps))
        if (+j !== i) nearby.push(["p" + j, q.x, q.z]);
      let closest = 6;
      p.target = null;
      for (const [key, x, z] of nearby) {
        const dx = x - p.x,
          dz = z - p.z,
          d = Math.hypot(dx, dz);
        if (
          d < closest &&
          dx * Math.sin(p.face) + dz * Math.cos(p.face) > 0.6 * d
        ) {
          p.target = key;
          closest = d;
        }
      }
      if (p.target && !p.target.startsWith("p")) {
        let reply =
          k === "finger"
            ? Math.random() < 0.5
              ? "finger"
              : "push"
            : k === "dance"
              ? "clap"
              : "wave";
        if (reply === "push" && closest > 2.3) reply = "finger";
        (s.replies ??= {})[p.target] = { at: s.t, i, reply };
        if (reply === "push") p.bump = s.t + 1.2;
      }
      p.emote = k;
      p.pose = s.t + 3.5;
      p.dance = k === "dance" ? p.pose : 0;
      return;
    }
    if (k === "talk" && near(p, -1.55, 1.13)) {
      p.lesson = ((p.lesson || 0) % 5) + 1;
      p.lessonEnd = s.t + 7;
      return;
    }
    if (k === "hit" && !a && !(p.punch > s.t)) {
      const cop = p.police;
      if (cop?.started && dist(p, cop) < 2.45) {
        p.punch = s.t + 0.5;
        cop.stagger = s.t + 0.95;
        cop.contact = 0;
        cop.strike = s.t + 1.5;
        return tell("Patrul javob qaytaryapti!");
      }
      if (s.customer && near(p, s.customer.x, s.customer.z)) {
        p.punch = s.t + 0.5;
        p.bump = s.t + 1.2;
        (s.replies ??= {}).customer = { i, at: s.t, reply: "push" };
        p.police ??= { at: s.t + 10, x: 0, z: 0 };
        return tell("Mijoz patrul chaqirdi");
      }
    }
    if (m >= 0 && (k === "insult" || (k === "hit" && !a))) {
      const hit = k === "hit",
        before = (s.reactions ??= {})[m];
      if (before && s.t - before.at < 2.6 && !hit)
        return tell("Usta hali jahldan tushmadi");
      if (hit && p.punch > s.t) return;
      let type = hit
        ? "call"
        : ["warn", "push", "call", "mock"][Math.floor(Math.random() * 4)];
      if (!hit && type === before?.type)
        type = type === "warn" ? "mock" : "warn";
      if (hit) {
        p.punch = s.t + 0.5;
        s.hit[m] = s.t + 0.65;
      }
      const line = {
        warn: "Avval muomala, keyin savdo!",
        push: "Hoy, nariroq tur!",
        call: "Alo, patrulmi? Do‘konimga keling!",
        mock: "Chegirma so‘rashni kim o‘rgatgan?",
      }[type];
      s.reactions[m] = { type, at: s.t, target: i, line };
      if (type === "call" && !p.police) p.police = { at: s.t + 10, x: 0, z: 0 };
      p.deal = 0;
      p.angry = s.t + (hit ? 10 : 6);
      return tell(line);
    }
    if (k.startsWith("chat:")) {
      s.chat.push(p.name + " • " + k.slice(5, 85));
      s.chat = s.chat.slice(-4);
      return;
    }
    if (k == "dance") {
      p.dance = s.t + 2;
      return;
    }
    if (
      a?.model &&
      s.coupling?.model === a.model &&
      ["drop", "ride", "use"].includes(k)
    )
      return tell("Qulfni kuting");
    if (k == "drop") {
      drop(s, i);
      return;
    }
    if (k == "ride" || k === "unload") {
      if (!v) return tell("Transport yoniga boring");
      if (a === v) {
        drop(s, i);
        return;
      }
      if (a && a.n === a.team.length && a.g != null && !v.cargo) {
        if (v.parcel25) return tell('Avval buyurtmani yetkazing');
        if (v.box && v.team.length) return tell("Avval mashinadan tushing");
        v.cargo = a;
        a.team = [];
        s.loads.splice(s.loads.indexOf(a), 1);
        tell("Yuk ortildi!");
        return reward(s, p, 1);
      }
      if (
        !a &&
        v.model === "car" &&
        v.box &&
        k === "unload" &&
        v.cargo &&
        v.team.length
      )
        return tell("Avval mashinadan tushing");
      if (!a && v.cargo && k === "unload") {
        let l = v.cargo;
        v.cargo = null;
        l.x = p.x;
        l.z = p.z;
        l.team = [i];
        s.loads.push(l);
        return;
      }
      if (!a && v.team.length < v.n) {
        v.team.push(i);
        if (v.model) p.face = -(v.yaw || 0);
        return;
      }
      return tell("Avval yukni tushiring yoki sherik chaqiring");
    }
    if (k === "unload") return;
    if (k == "deal" && m >= 0) {
      if (p.angry > s.t) return tell("Avval tinchlaning!");
      p.deal = Math.min(3, p.deal + 1);
      return tell(
        ["", "Mayli, 5% arzon!", "10% bo‘lsin!", "15% oxirgi narx!"][p.deal],
      );
    }
    if (k.startsWith("buy") && m >= 0 && !a) {
      let g = Number(k.slice(3));
      if (!inventory[m].includes(g)) return;
      let cost = Math.round(goods[g][1] * (1 - p.deal * 0.05)),
        n = weight[g];
      if (p.m < cost) return tell("Pul yetmaydi");
      if (Object.keys(s.ps).length < n) return tell(n + " kishi kerak");
      if (s.loads.length >= 12) return tell("Avval yuklarni soting");
      p.m -= cost;
      p.deal = 0;
      const job = {
        kind:
          p.z > 25 &&
          s.t >= (s.jobAfter || 0) &&
          !s.hazard &&
          Math.random() < 0.22
            ? Math.floor(Math.random() * 3)
            : -1,
        deadline: s.t + 50 + p.z / 3,
        x: Math.round(p.x * 0.52),
        z: p.z > 9 ? p.z * 0.56 : 0,
      };
      if (job.kind >= 0) s.retryAt = s.jobAfter = job.deadline + 25;
      if (p.z > 9) job.x = 0;
      let id = ++s.batch;
      s.loads.push({
        id,
        factory: g % 2 === 0 ? ean("47" + String(id).padStart(5, "0")) : null,
        g,
        n,
        job,
        x: p.x,
        z: p.z,
        team: [i],
        owner: i,
      });
      return tell(
        n > 1 ? "Sheriklar E ni 2 soniya ushlasin" : "Kassaga olib boring",
      );
    }
    if (k == "expand" && near(p, -2, -4) && !s.wide) {
      if (p.m < 550) return tell("550 000 so‘m kerak");
      p.m -= 550;
      s.wide = true;
      return tell("Yangi zal ochildi!");
    }
    if (k == "car" && near(p, -2, -4) && !s.car) {
      if (p.m < 700) return tell("700 000 so‘m kerak");
      p.m -= 700;
      s.car = { model: "car", x: 3, z: 4, n: 1, team: [], cargo: null };
      return tell("Pikap tashqarida!");
    }
    if (k != "use") return;
    if (a) {
      if (a.g == null) {
        drop(s, i);
        return;
      }
      if (a.team.length < a.n)
        return tell("Yana " + (a.n - a.team.length) + " kishi kerak");
      if (!a.check && near(a, -2, -4)) {
        if (!a.bar) return tell("Kompyuterda Prixodni oching");
        if (!a.printed) return tell("Avval chekni chop eting");
        p.seated = false;
        a.check = true;
        p.motion = "stick";
        p.started = s.t;
        if (a.job && s.t < a.job.deadline) {
          p.m += 25;
          a.bonus = true;
        }
        delete a.job;
        return tell(
          (a.bonus ? "Tez yetkazildi +25 000 so‘m • " : "") +
            goods[a.g][0] +
            " • " +
            a.bar,
        );
      }
      if (a.check && (near(a, 2, -4) || (s.wide && near(a, 6, -4)))) {
        if (s.shelf.length + (s.customer?.loot ? 1 : 0) >= capacity35(s))
          return tell("Tokcha to‘la");
        if (s.open && !s.shelf.length && !s.customer) scheduleVisit(s);
        s.shelf.push({ g: a.g, owner: a.owner, bar: a.bar });
        s.loads.splice(s.loads.indexOf(a), 1);
        return tell("Tokchaga qo‘yildi!");
      }
      return tell(a.check ? "Tokchaga boring" : "Kassaga boring");
    }
    if (b) {
      b.team.push(i);
      return;
    }
    tell("Obyektga yaqinlashing");
  }
  function henTick23(s, dt) {
    const job = s.hen;
    if (!job) return;
    const p = s.ps[job.id], v = s.car;
    if (!p || !v || s.t >= job.until) {
      if (p) say(s,p,"Tovuq piyoda ketdi! Keyingi safar tezroq.");
      delete s.hen;
      return;
    }
    const inZone = v.team[0] === job.id && Math.abs(v.x) < 3.4 &&
      Math.abs(v.z-job.route[job.index]) < 2.35;
    if (!inZone || Math.abs(v.speed || 0) > .28 || v.kph > 1) {
      job.wait = 0;
      return;
    }
    job.wait += dt;
    if (job.wait < .65) return;
    job.wait = 0;
    job.index++;
    if (job.index === job.route.length) {
      s.henDay = s.day;
      p.m += 110;
      say(s,p,"Qo‘q-qo‘! Taksiga besh yulduz! +110 000 so‘m");
      p.until = s.t+6;
      delete s.hen;
    } else say(s,p,job.index === 1 ? "Birinchi jo‘ja: «Oldinda o‘tiraman!»" : "Ikkinchisi: «Tuxumni ham kamar bilan bog‘lang!»");
  }
  function trial24(s,dt) {
    const r=s.rally24;
    if (!r || r.end) return;
    const v=s[r.vehicle];
    if (!v || v.team[0]!==0) { r.end="Tushdingiz"; return; }
    if (s.t>=60) { r.end="Vaqt tugadi"; return; }
    r.peak=Math.max(r.peak,v.kph||0);
    const [x,z]=r.route[r.index];
    if (r.index<3) {
      if (r.lastZ>z && v.z<=z) {
        const t=(r.lastZ-z)/(r.lastZ-v.z);
        const crossing=r.lastX+t*(v.x-r.lastX);
        if (Math.abs(crossing-x)>1.6) { r.end="Darvozadan chetga chiqdingiz"; return; }
        r.index++;
      }
      r.lastX=v.x;
      r.lastZ=v.z;
    } else {
      if(r.vehicle==="bike" && v.z<z-1.8){r.end="Parkovkadan o‘tib ketdingiz"; return;}
      const parked=Math.abs(v.x-x)<1.15 && Math.abs(v.z-z)<1.8 && v.kph<=1 && Math.abs(v.speed||0)<.3;
      r.wait=parked?r.wait+dt:0;
      if (r.wait>=.75) r.end="Marra";
    }
  }
  // Local single-road traffic. Stagger the two lanes and brake for slower vehicles.
  const guests32=[
    {name:"Sobir usta",ask:"Tokcha qiyshiq. Nima qilay?",answers:["Devorni ham qiyshaytiring","Avval sathini tekshiring"],correct:1,joke:"Mushugim endi sirpanmaydi!"},
    {name:"Lola opa",ask:"Bo‘yoq gilamga to‘kildi!",answers:["Dog‘ni ishqalamay shimdiring","Gilamni ham bo‘yang"],correct:0,joke:"Gilam hali taslim bo‘lmadi!"},
    {name:"Jasur",ask:"Mix qoqsam, qo‘shni taqillatadi.",answers:["Baraban olib keling","Vaqtni kelishib oling"],correct:1,joke:"Duetimiz ertaga qoldi!"}
  ];
  const radars32=[92,185,316,535];
  function washZone32(v){
    return !!v && Math.abs(v.x+5.65)<.83 && Math.abs(v.z-234)<1.95 && Math.abs(Math.sin(v.yaw||0))<.31;
  }
  // The demonstration drives through the same vehicle physics and traffic as the player.
  function demo32(s,v){
    const j=s.rinse32, a=-v.yaw;
    if(!j.washed && !v.wash32 && washZone32(v) && stopped25(v))act(s,0,"wash32");
    const aim=j.washed?(v.z<238?-5.65:0):v.z>204?-5.65:0;
    const steer=Math.min(.77,Math.max(-.77,2*(Math.atan2(aim-v.x,5)-a)));
    let gas=v.z>(j.washed?261.7:233.25)?0:.23;
    for(let i=0;i<2;i++){
      const left=signals29[i]-4-v.z;
      if(left>0 && left<3.3 && phase29(s.t,i)!==2)gas=0;
    }
    if(!j.entered && v.z>200){j.entered=true;act(s,0,"right31")}
    if(j.washed && !j.exited){j.exited=true;act(s,0,"left31")}
    return [gas*Math.sin(a)+steer*Math.cos(a),gas*Math.cos(a)-steer*Math.sin(a),a,0];
  }
  function streets32(s,v,p,fromZ,travel){
    if(!s.traffic28 || s.rally24 || s.help31 || s.run29 || s.run28)return;
    if(v===s.car && travel>0)v.dirt32=Math.min(1,(v.dirt32||0)+travel*(s.weather===1?.002:.0007));
    for(const z of radars32){
      if(!((fromZ<z && v.z>=z)||(fromZ>z && v.z<=z)))continue;
      if(v.radar32?.z===z && s.t-v.radar32.at<5)continue;
      const over=v.kph>40, fine=over?Math.min(35,Math.max(0,p.m)):0;
      p.m-=fine;
      v.radar32={z,at:s.t,kph:v.kph,over,fine};
      if(over){
        if(s.rinse32 && !s.rinse32.end)s.rinse32.fault=true;
        say(s,p,"Patrul • "+v.kph+" km/h • −"+som(fine));
      }
    }
  }
  function rinseTick32(s){
    const v=s.car,w=v.wash32,j=s.rinse32;
    if(w){
      const p=s.ps[w.driver];
      if(!p || v.team[0]!==w.driver || !washZone32(v) || !stopped25(v) || p.m<15){
        delete v.wash32;
        if(p)say(s,p,"Yuvish bekor qilindi • Pul yechilmadi");
      }else if(s.t-w.at>=6){
        p.m-=15;v.dirt32=0;delete v.wash32;v.clean32=s.t;
        if(j && !j.end)j.washed=true;
        say(s,p,"Toza! O‘rdak ham bepul yuvindi • −15 000 so‘m");
      }
    }
    if(!j || j.end)return;
    if(s.t>=j.until){j.end="Vaqt tugadi • Avtoyuvish";return}
    if(v.damage)j.fault=true;
    if(j.washed && v.team[0]===0 && Math.abs(v.z-263)<4 && Math.abs(v.x)<3.8 && stopped25(v)){
      if(j.demo){j.end='Namoyish tugadi • Mis';return}
      const pay=j.fault?195:320;
      s.ps[0].m+=pay;
      j.end="Mis • +"+som(pay);
      say(s,s.ps[0],j.end);
    }
  }
  function roadside31(s,dt){
    const v=s.car,j=s.help31;
    if(v.ind31 && v.ind31!=="hazard31"){
      const toward=v.ind31==="right31"?-1:1;
      if(toward*(v.steer||0)>.075)v.turned31=true;
      if((v.turned31 && toward*v.steer<.028) || s.t-v.flash31>12)v.ind31=null;
    }
    if(!j || j.end)return;
    if(s.t>=j.until){j.end="Vaqt tugadi • Yordam";return}
    if(v.damage)j.fault=true;
    const driven=v.team[0]===0;
    if(!j.fixed){
      if(driven && v.ind31==="right31" && v.z>100 && v.z<134)j.warned=true;
      j.parked=driven && Math.abs(v.z-130)<2.65 && Math.abs(v.x+5)<1.45 && stopped25(v);
      j.wait=j.parked && v.ind31==="hazard31"?j.wait+dt:0;
      if(j.wait>=3){
        j.fixed=true;v.ind31=null;
        say(s,s.ps[0],"G‘ildirak almashtirildi! Chap chiroqni yoqing.");
      }
    }else{
      if(driven && v.ind31==="left31" && v.x<-2.5 && v.z<142)j.merged=true;
      if(driven && Math.abs(v.z-200)<4 && Math.abs(v.x)<3.8 && stopped25(v)){
        const pay=185+(!j.fault?85:0)+(j.merged && j.warned?60:0);
        s.ps[0].m+=pay;
        j.end="Yordam yetkazildi • +"+som(pay);
        say(s,s.ps[0],j.end);
      }
    }
  }
  // All distances in metres, angles in radians. Use the actual axle location,
  // not the current suspension offset, and ignore vehicle respawns.
  function hub38(hub,forward,lateral,arc,steer,length,caster,last=0){
    const along=forward-arc*hub.x, across=lateral+arc*hub.z;
    let angle=hub.z>0?Math.atan2(length*Math.tan(steer),length-hub.x*Math.tan(steer)):0;
    const distance=Math.hypot(along,across);
    if(caster){
      angle=distance<1e-5?last:Math.atan2(across*Math.sign(along||1),Math.abs(along));
    }
    const signed=along*Math.cos(angle)+across*Math.sin(angle);
    return {angle,step:distance>12||Math.abs(signed)<1e-8?0:Math.sign(signed)*distance/hub.y};
  }

  // Green, amber and a clearance interval for each direction.
  function signal38(t,i,cross=false){
    const time=(t+7*i+(cross?12:0))%24;
    return time<9?2:time<10.6?1:0;
  }
  function pedestrian38(t,i){
    const cycle=t+i*7,phase=cycle%24;
    const dir=Math.floor(cycle/24)%2?-1:1;
    const progress=Math.max(0,Math.min(1,(phase-12)/8));
    return {x:dir*(progress*10.6-5.3),z:crossings36[i]+7.2,dir,
      walk:progress>0&&progress<1,step:progress*10.6};
  }
  // Two rounded rectangles, clockwise. The common middle street carries
  // opposite flows in separate lanes. Parameterised by arc length.
  const loops38=crossings36.slice(1).map((top,i)=>{
    const r=8,x=58,low=crossings36[i]-2,high=top+2;
    const segments=[];let total=0;
    function add(x,z,yaw,len,radius=0){
      segments.push({x,z,yaw,len,radius,start:total});total+=len;
    }
    const q=Math.PI/2,curve=r*q,height=high-low-2*r,width=2*(x-r);
    add(-x,low+r,0,height);
    add(-x,high-r,0,curve,r);
    add(-x+r,high,q,width);
    add(x-r,high,q,curve,r);
    add(x,high-r,2*q,height);
    add(x,low+r,2*q,curve,r);
    add(x-r,low,3*q,width);
    add(-x+r,low,3*q,curve,r);
    return {segments,total};
  });
  function pose38(loop,metres){
    const path=loops38[loop],d=metres%path.total;
    const seg=path.segments.find(a=>d<a.start+a.len)||path.segments[0];
    const m=d-seg.start,r=seg.radius,b=seg.yaw,yaw=r?b+m/r:b;
    return {x:seg.x+(r?r*(Math.cos(b)-Math.cos(yaw)):Math.sin(b)*m),
      z:seg.z+(r?r*(Math.sin(yaw)-Math.sin(b)):Math.cos(b)*m),
      yaw,steer:r?Math.atan(2.2/r):0};
  }
  function cityTraffic38(s,dt,fleet){
    const c=s.city36;
    c.cars??=Array.from({length:8},(_,i)=>{
      const loop=i%2,m=loops38[loop].total*(Math.floor(i/2)+.52)/4;
      return {loop,m,speed:5,cruise:6.5+i%3, ...pose38(loop,m)};
    });
    const actors=[s.car,s.bike,s.cart,...Object.values(s.ps),...fleet,...c.cars];
    for(const n of c.cars){
      const ux=Math.sin(n.yaw),uz=Math.cos(n.yaw);
      let room=100;
      for(const o of actors){
        if(!o||o===n)continue;
        const x=o.x-n.x,z=o.z-n.z,d=x*ux+z*uz;
        if(d>0&&Math.abs(x*uz-z*ux)<2.08)room=Math.min(room,d-4.8);
      }
      if(Math.abs(ux)>.98){
        const i=n.loop+(ux>0?1:0),ahead=-n.x*ux;
        if(ahead>7&&signal38(s.t,i,true)!==2)room=Math.min(room,ahead-9);
      }
      const target=Math.min(n.cruise,Math.max(0,room*1.2));
      n.brake=target<n.speed-.1||room<.6;
      n.speed+=Math.max(-dt*9,Math.min(dt*2.8,target-n.speed));
      n.m+=Math.min(n.speed*dt,Math.max(0,room));
      Object.assign(n,pose38(n.loop,n.m));
    }
  }
  function line38(s,v,p,fromX,fromZ){
    for(let i=0;i<crossings36.length;i++){
      const z=crossings36[i];
      for(const cross of [false,true]){
        if(cross?Math.abs(v.z-z)>5:Math.abs(v.x)>4.5)continue;
        const a=cross?fromX:fromZ-z,b=cross?v.x:v.z-z;
        const dir=Math.sign(b-a),line=dir*(cross?-7:-8.9);
        if((a-line)*dir<0&&(b-line)*dir>=0&&signal38(s.t,i,cross)===0){
          if(s.city36.job)s.city36.job.red=true;
          say(s,p,"Qizil chiroq • Chiziqda to‘xtang");
        }
      }
    }
  }
  const signals29=[106,166,294,466,622];
  function phase29(t,i){
    const phase=(t+i*7)%18;
    return phase<6?0:phase<16?2:1;
  }
  function traffic28(s,dt){
    if(!s.traffic28)return;
    const fleet=s.fleet28??=Array.from({length:14},(_,i)=>({
      x:i%2?2.35:-2.35,z:s.city36?735+68*Math.floor(i/2)+(i%2?32:0):45+105*Math.floor(i/2)+(i%2?57:0),
      dir:i%2?-1:1,speed:6,cruise:6+i%4,spin:0
    }));
    if(s.city36)cityTraffic38(s,dt,fleet);
    const obstacles=[s.car,s.bike,s.cart,...Object.values(s.ps),...fleet,...(s.city36?.cars||[])];
    for(const [index,n] of fleet.entries()){
      let gap=Infinity;
      for(const other of obstacles){
        if(!other || n===other || Math.abs(other.x-n.x)>1.94)continue;
        const d=(other.z-n.z)*n.dir;
        if(d>0 && d<gap)gap=d;
      }
      // The same clock drives lamps and both stop lines. Vehicles inside finish crossing.
      for(let i=0;i<signals29.length;i++){
        const distance=(signals29[i]-n.z)*n.dir;
        if(distance>3 && distance<gap && phase29(s.t,i)!==2)gap=distance;
      }
      if(s.city36)for(let i=0;i<crossings36.length;i++){
        const d=(crossings36[i]-n.z)*n.dir;
        if(d>9 && signal38(s.t,i)!==2)gap=Math.min(gap,d-6.5);
      }
      const target=Math.min(n.cruise,Math.max(0,(gap-5)*.92));
      n.brake=target<n.speed-.2 || gap<6;
      n.speed+=Math.max(-dt*10,Math.min(dt*2.7,target-n.speed));
      const move=Math.min(dt*n.speed,Math.max(0,gap-4.4));
      n.z+=move*n.dir;
      n.spin=(n.spin+move/(index%3===0 ? .411 : .39))%(2*Math.PI);
      if(n.z<2 || n.z>roadEnd){
        const entry=n.dir>0?3:roadEnd-1;
        if(!obstacles.some(o=>o && o!==n && Math.abs(o.x-n.x)<2 && Math.abs(o.z-entry)<10))n.z=entry;
        else {n.z=n.dir>0?roadEnd:2;n.speed=0}
      }
    }
  }
  function tick(s, inputs, dt) {
    if (s.rally24?.end) return;
    s.t += dt;
    traffic28(s,dt);
    for(const v of [s.car,s.bike]) if(v?.parcel25 && s.t>=v.parcel25.until){
      const driver=s.ps[v.team[0]];
      if(driver)say(s,driver,"Yetkazish vaqti tugadi");
      if(s.nightRide34)s.end34="Vaqt tugadi • Amaliy mashqlarda qayta urining";
      delete v.parcel25;
    }
    s.reactions ??= {};
    shift(s, dt);work35(s);
    if (s.coupling) {
      const link = s.coupling,
        v = s[link.model],
        c = s.cart;
      const u = Math.min(1, (s.t - link.at) / 1.55),
        k = Math.min(1, u / 0.67);
      const ease = k * k * (3 - 2 * k),
        length = v === s.car ? 3.97 : 3.09;
      if (!link.release) {
        c.x = link.x + (v.x - length * Math.sin(link.angle) - link.x) * ease;
        c.z = link.z + (v.z - length * Math.cos(link.angle) - link.z) * ease;
        const delta = -link.angle - link.yaw;
        c.yaw = link.yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * ease;
      }
      if (u >= 1) {
        if (link.release) s.tow = null;
        if (s.ps[link.driver])
          say(
            s,
            s.ps[link.driver],
            link.release ? "Arava ajratildi" : "Qulf yopildi • Arava ulandi",
          );
        s.coupling = null;
      }
    }
    if (s.hazard && s.t - s.hazard.at > (s.hazard.kind === 3 ? 13 : 65)) {
      s.hazard = null;
      s.retryAt = s.t + 38 + Math.random() * 35;
    }
    for (const [id, r] of Object.entries(s.reactions)) {
      const age = s.t - r.at,
        q = s.ps[r.target];
      if (age >= 4.6 || !q) {
        delete s.reactions[id];
        continue;
      }
      if (r.type === "push" && age >= 0.65 && !r.done) {
        r.done = true;
        const [x, z] = shops[id];
        if (!held(s, r.target) && near(q, x, z)) {
          q.x -= Math.sign(x) * 1.6;
          q.bump = s.t;
          say(s, q, "Usta sizni chetga surdi!");
        }
      }
    }
    s.weather = (s.nightRide34 && s.car?.parcel25 || s.run29 && !s.run29.end || s.help31 && !s.help31.end) ? 1 : s.night
      ? 0
      : [0, 1, 0, 2, 0, 3][Math.floor((s.t - s.dawn) / 32) % 6];
    for (let [id, p] of Object.entries(s.ps)) {
      if (p.vy || p.height) {
        p.height = Math.max(0, (p.height || 0) + p.vy * dt - 7.5 * dt * dt);
        p.vy = p.height ? p.vy - 15 * dt : 0;
      }
      if (p.expressUntil && s.t >= p.expressUntil) {
        delete p.expressUntil;
        say(s, p, "Vaqt tugadi • Express bekatida qayta urining");
      }
      let i = +id,
        a = held(s, i),
        u = inputs[i] || [],
        x = +u[0] || 0,
        z = +u[1] || 0;
      if(i===0 && s.rinse32?.demo && !s.rinse32.end){
        if(a!==s.car || x || z || u[3]) s.rinse32.demo=false;
        else {u=demo32(s,a);x=u[0];z=u[1]}
      }
      if (!Number.isFinite(x + z)) continue;
      if (p.police && s.t >= p.police.at) {
        let c = p.police;
        if (!c.started) {
          c.started = true;
          c.x = Math.min(8, Math.max(-8, p.x + 7 * Math.sin(p.face)));
          c.z = Math.min(roadEnd-1, Math.max(-6, p.z + 7 * Math.cos(p.face)));
          if (dist(p, c) < 4 || Math.abs(c.x) > 6.8) {
            c.x = 0;
            c.z = p.z + (p.z > roadEnd-11 ? -5 : 5);
          }
          c.end = s.t + 20;
        }
        if (s.t >= c.end) {
          delete p.police;
          say(s, p, "Ta’qib tugadi • Jarima bekor qilindi");
        } else {
          const gap = dist(p, c);
          if (!(c.stagger > s.t) && gap > 1)
            moveTo(c, p.x, p.z, Math.min(gap - 1, 4.45 * dt));
          if (c.strike && s.t >= c.strike) {
            if (dist(p, c) < 2.35) p.bump = s.t + 0.5;
            delete c.strike;
          }
          c.contact =
            dist(p, c) < 1.25 && !(c.stagger > s.t) ? (c.contact || 0) + dt : 0;
          if (c.contact >= 1.8) {
            let fine = Math.min(45, Math.max(0, p.m - 35));
            p.m -= fine;
            delete p.police;
            say(s, p, "Politsiya • Jarima " + som(fine));
          }
        }
      }
      if (p.bump > s.t && p.bump - s.t < 0.5 && !a) {
        x = -Math.sin(p.face) * 0.55;
        z = -Math.cos(p.face) * 0.55;
      }
      if (p.seated && (!near(a || p, -2, -4) || x || z)) p.seated = false;
      if (market(p) !== p.shop && p.shop !== undefined) p.deal = 0;
      p.shop = market(p);
      if (s.sold >= 3) reward(s, p, 2);
      if (s.quest === 1 && Object.keys(s.ps).length === 1 && s.sold >= 2)
        reward(s, p, 1);
      if (s.wide) reward(s, p, 3);
      if (s.car) reward(s, p, 4);
      if (a && (a.team[0] != i || (a !== s.cart && a.team.length < a.n)))
        continue;
      if(a===s.car && s.service33 && !s.service33.done && !s.service33.drive)continue;
      if (a?.model && s.coupling?.model === a.model) {
        p.face = s.coupling.angle;
        continue;
      }
      let o = a || p,
        d = Math.max(1, Math.hypot(x, z)),
        speed =
          (a && (a === s.car || a === s.bike)
            ? (a === s.bike ? 12 : a.sedan29 ? 20 : a.van28 ? 15 : 10) * (s.tow === a.model ? 0.76 : 1)
            : a === s.cart
              ? a.team.length === 1
                ? a.cargo
                  ? 1.6
                  : 2.25
                : 5
              : a
                ? 3
                : 5.5) * dt;
      if (a === s.cart && s.cart.pro) speed *= 1.25;
      let job =
        a?.job ||
        a?.cargo?.job ||
        (s.tow && s.tow === a?.model ? s.cart.cargo?.job : null);
      if (job && s.t < job.deadline) {
        if (job.kind === 1 && Math.abs(o.z - job.z) < 9) {
          x += Math.sin(s.t * 2.1) * 0.72;
          speed *= 0.79;
        }
        if (
          job.kind === 2 &&
          dist(o, { x: job.x + 2.6 * Math.sin(s.t * 1.8), z: job.z }) < 1.35
        ) {
          speed *= 0.23;
        }
      }
      if (o.z > 0 && o.z < 9) {
        if (s.weather == 1) speed *= 0.78;
        if (s.weather == 2) speed *= 0.6;
        if (s.weather == 3) x += 0.62 * Math.sin(s.t * 3);
      }
      const power25 = a?.model ? (a.fuel===0 ? 0 : 1-(a.damage||0)*.006) : 1;
      const riding = a?.model === "bike";
      if (riding) {
        const look = Number.isFinite(u[2]) ? u[2] : p.face;
        const gas = Math.max(
          -1,
          Math.min(1, x * Math.sin(look) + z * Math.cos(look)),
        );
        const steer = Math.max(
          -1,
          Math.min(1, x * Math.cos(look) - z * Math.sin(look)),
        );
        const wet = s.weather === 1 || s.weather === 2;
        const tow = s.tow === a.model;
        const cap = (tow ? 13 : 26)*power25;
        let v = a.speed || 0;
        const traction = wet ? 0.78 : 1;
        if (u[3]===1) v=Math.max(0,v-dt*19*traction);
        else if (gas > 0.03) v += dt * (tow ? 4.1 : 8.25) * gas * traction * power25;
        else
          v = Math.max(
            0,
            v - dt * (gas < -0.04 ? 16 * traction : (tow ? 2.3 : 1.17) + v * 0.08),
          );
        v = a.speed = Math.min(cap, v);
        // Bound lateral acceleration even when an abrupt throttle change
        // leaves the steering fork pointing into a low-speed turn.
        const speedLimit=Math.atan(1.724*(wet?4.8:6.8)/Math.max(1,v*v));
        const range=Math.min(tow ? .32 : .41,speedLimit);
        const aim=range*steer*(.63+.37*steer*steer);
        const oldSteer=a.steer||0;
        a.steer=oldSteer+(aim-oldSteer)*(1-Math.exp(-dt*(Math.abs(aim)<Math.abs(oldSteer)?12:6)));
        const turn = (v * Math.tan(Math.max(-range,Math.min(range,a.steer)))) / 1.724;
        p.face = -(a.yaw || 0) + turn * dt;
        a.lean = -(Math.atan((turn * v) / 9.81) * 0.54);
        a.gear = v < 0.1 ? 0 : v < 5 ? 1 : v < 10 ? 2 : v < 14 ? 3 : 4;
        a.rpm = 1200 + Math.round((5300 * v) / [1, 5, 10, 14, 26][a.gear]);
        x = Math.sin(p.face);
        z = Math.cos(p.face);
        a.vx = x * v;
        a.vz = z * v;
        d = 1;
        speed = v * dt;
        if (!v) x = z = 0;
      } else if (a?.model === "car") {
        // Convert world-space input back to the driver's controls. Only wheel
        // travel can change vehicle heading, even with a free camera.
        const look = Number.isFinite(u[2]) ? u[2] : p.face;
        const limit = (v) => Math.max(-1, Math.min(1, v));
        const throttle = limit(x * Math.sin(look) + z * Math.cos(look));
        const steer = limit(x * Math.cos(look) - z * Math.sin(look));
        const tow = s.tow === "car",
          load =
            1 + (tow ? 0.33 : 0) + (a.cargo ? 0.16 : 0) + (a.box ? 0.07 : 0);
        const grip = s.weather === 1 ? (a.grip28 ? .96 : .8) : s.weather === 2 ? (a.grip28 ? .83 : .64) : 1;
        const old = a.speed || 0,
          base = speed / Math.max(0.00001, dt);
        const vmax =
          throttle < 0 ? Math.min(4, base) : base * (a.tuned ? 1.25 : 1);
        const braking = u[3] === 1 || old * throttle < -0.05;
        const target = braking ? 0 : throttle * vmax * power25;
        const force = braking
          ? a.tuned
            ? 30
            : 24
          : Math.abs(throttle) < 0.01
            ? 17
            : a.tuned
              ? 12.8
              : 9.8;
        const change = (dt * force * grip) / load;
        const v = (a.speed =
          old + Math.max(-change, Math.min(change, target - old)));
        a.braking = braking || Math.abs(v) < Math.abs(old) - 0.05;
        const steerLimit = (tow ? 0.49 : 0.59) / (1 + v * v * 0.021);
        a.steer =
          (a.steer || 0) +
          (steer * steerLimit - (a.steer || 0)) * (1 - Math.exp(-dt * 9));
        const turn = ((v * Math.tan(a.steer)) / (a.sedan29?2.47:2.134)) * grip;
        const start = -(a.yaw || 0);
        p.face = start + turn * dt;
        const mid = start + turn * dt * 0.5;
        x = Math.sin(mid);
        z = Math.cos(mid);
        speed = v * dt;
        d = 1;
        a.vx = x * v;
        a.vz = z * v;
        a.gear =
          v < -0.05
            ? "R"
            : v < 0.05
              ? 0
              : v < 3
                ? 1
                : v < 6
                  ? 2
                  : v < 9
                    ? 3
                    : 4;
        a.rpm = Math.round(
          850 +
            (Math.abs(v) * 3500) /
              (a.gear === "R" ? 4 : [1, 3, 6, 9, 12.5][a.gear]),
        );
        const smooth = 1 - Math.exp(-dt * 8);
        a.pitch =
          (a.pitch || 0) +
          (-limit((v - old) / Math.max(0.001, dt * 17)) * 0.049 -
            (a.pitch || 0)) *
            smooth;
        a.roll =
          (a.roll || 0) +
          (limit((turn * v) / 8) * 0.061 - (a.roll || 0)) * smooth;
        a.heave =
          (a.heave || 0) +
          (Math.min(Math.abs(v) / 5, 1) *
            (0.013 * Math.sin(o.z * 3.1) +
              0.007 * Math.cos(o.x * 5 + o.z * 7)) -
            (a.heave || 0)) *
            smooth;
      } else if (Number.isFinite(u[2])) p.face = u[2];
      else if (x || z) p.face = Math.atan2(x, z);
      const fromX = o.x,
        fromZ = o.z;
      const hauling = a === s.cart || !!(s.tow && s.tow === a?.model);
      if (hauling) disruption(s, o, z);
      let h = s.hazard;
      if (h && hauling && Math.abs(o.z - h.z) < 4 && h.kind === 2) {
        speed *= 0.55;
        x += 0.68 * Math.sin(s.t * 2);
      }
      let driftX = 0,
        driftZ = 0;
      if (h?.kind === 3 && o.z > 3) {
        const dx = h.x - o.x,
          dz = h.z - o.z,
          r = Math.max(1, Math.hypot(dx, dz));
        const pull =
          Math.max(0, 1 - r / 24) *
          Math.min(1, (s.t - h.at) * 0.85, Math.max(0, 13 - s.t + h.at)) *
          (a?.model ? 2.7 : hauling ? 4.35 : 6.7);
        driftX = (dt * pull * (dx - 0.72 * dz)) / r;
        driftZ = (dt * pull * (dz + 0.72 * dx)) / r;
      }
      const safe = (X, Z) =>
        !h ||
        !hauling ||
        Math.abs(Z - h.z) > 4 ||
        (h.kind === 0
          ? Math.abs(X - h.x) < 1.08
          : h.kind === 1
            ? (s.t - h.at) % 4.8 > 3.6 ||
              Math.abs(X - 2.6 * Math.sin((s.t - h.at) * 1.7)) > 1.36 ||
              Math.abs(Z - h.z) > 1.38
            : true);
      let valid = (X, Z) =>
        (street36(X,Z) || (s.garage38 && X>=-13 && X< -8 && Math.abs(Z-209)<1.65)) && safe(X, Z) &&
        !(a?.model && s.help31 && !s.help31.end && Math.abs(X+5)<1.86 && Math.abs(Z-140)<4.24) &&
        !(a?.model && s.traffic28 && s.city36?.cars?.some(n=>
          Math.hypot(X-n.x,Z-n.z)<3.45 && Math.hypot(X-n.x,Z-n.z)<Math.hypot(fromX-n.x,fromZ-n.z))) &&
        !(a?.model && s.traffic28 && s.fleet28?.some(n=>{
          const dx=Math.abs(n.x-X),dz=Math.abs(n.z-Z);
          return dx<(a===s.car?1.85:1.3) && dz<(a===s.car?3.9:3.1) &&
            (dx<Math.abs(n.x-fromX) || dz<Math.abs(n.z-fromZ));
        })) &&
        !(a?.model && Math.abs(Z-pit34(Z))<4.2 && Math.abs(X)>5.9) &&
        !(
          !hauling &&
          job?.kind === 0 &&
          s.t < job.deadline &&
          Math.abs(Z - job.z) < 1.15 &&
          Math.abs(X - (job.z > 0 ? -1.55 : job.x)) < 2.13
        ) &&
        !shops.some(
          ([sx, sz], idx) =>
            Math.abs(sz - Z) < 4.25 &&
            (X - sx) * Math.sign(sx) > 0.55 &&
            (X - sx) * Math.sign(sx) < 5.75,
        ) &&
        !(Z < -0.7 && Math.abs(X + 4) < 0.24);
      let X = Math.min(62, Math.max(-62, o.x + driftX + (speed * x) / d));
      if (valid(X, o.z)) o.x = X;
      let Z = Math.min(roadEnd, Math.max(-6, o.z + driftZ + (speed * z) / d));
      if (valid(o.x, Z)) o.z = Z;
      else if (!safe(o.x, Z) && z && s.t >= (p.warn || 0)) {
        say(
          s,
          p,
          h.kind === 0
            ? "Lava! Ko‘prik o‘rtasiga o‘ting"
            : "Tosh! O‘tib ketishini kuting",
        );
        p.warn = s.t + 1;
      }
      if (a?.model) {
        a.yaw = -p.face;
        if (o.x === fromX) a.vx = 0;
        if (o.z === fromZ) a.vz = 0;
        // Very short remainder steps occur at frame and keyboard boundaries.
        const travel=Math.hypot(o.x-fromX,o.z-fromZ);
        const seconds=Math.max(dt,1e-9);
        a.kph=Math.round(3.6*travel/seconds);
        streets32(s,a,p,fromZ,travel);
        if(!s.rally24){
          if(s.traffic28 && a.kph>0){
            if(s.city36)line38(s,a,p,fromX,fromZ);
            const dir=Math.sign(a.z-fromZ);
            for(let j=0;j<signals29.length;j++){
              const line=signals29[j]-dir*4;
              if((fromZ-line)*dir<0 && (a.z-line)*dir>=0 && phase29(s.t,j)===0){
                say(s,p,"Qizil chiroq! Chiziqda to‘xtang.");
                if(s.run29 && !s.run29.end)s.run29.fault=true;
                if(s.rinse32 && !s.rinse32.end)s.rinse32.fault=true;
                if(s.help31 && !s.help31.end)s.help31.fault=true;
              }
            }
          }
          const cargo=a.parcel25;
          if(cargo && !cargo.fast && a.kph>runs25[cargo.id].limit){
            cargo.fast=true;
            say(s,p,"45 km/soat chegarasidan oshdingiz. Bonus bekor bo‘ldi.");
          }
          a.fuel=Math.max(0,(a.fuel??100)-travel*(riding ? .042 : .061)*(s.tow===a.model?1.35:1));
          const hitX=Math.abs(o.x-fromX-speed*x/d-driftX)/seconds;
          const hitZ=Math.abs(o.z-fromZ-speed*z/d-driftZ)/seconds;
          const impact=Math.max(hitX,hitZ);
          if(impact>3 && s.t>(a.impact25?.at??-2)+.85){
            a.damage=Math.min(100,(a.damage||0)+Math.round(impact*2.35));
            // Resolve the blocked motion in local body axes. Preserve dents until repair.
            const ix=hitX>hitZ?Math.sign(speed*x):0, iz=ix?0:Math.sign(speed*z);
            const lateral=ix*Math.cos(p.face)-iz*Math.sin(p.face);
            const ahead=ix*Math.sin(p.face)+iz*Math.cos(p.face);
            const side=Math.abs(lateral)>Math.abs(ahead)?Math.sign(lateral):0;
            const zone=side>0?1:side<0?2:ahead<0?3:0;
            const dents=a.impact25?.dents||[0,0,0,0];
            dents[zone]=Math.min(100,dents[zone]+Math.round(impact*2.35));
            a.impact25={at:s.t,side,level:impact,dents};
            if(s.city36?.job&&a===s.car)s.city36.job.dented=true;
            if(a.parcel25)a.parcel25.dented=true;
            say(s,p,"Zarba! Shikast "+a.damage+"% • Servis 68 m");
            a.speed*=.32;
          }
        }
        if (travel<1e-10 && Math.abs(a.speed)>.55 && dt>.00001) a.speed=0;
        if (s.tow === a.model) {
          // The trailer axle follows the ball, not the vehicle centre.
          const hitch = riding ? 1.15 : 2.03;
          const xh = a.x - hitch * Math.sin(p.face),
            zh = a.z - hitch * Math.cos(p.face);
          const raw = Math.atan2(xh - s.cart.x, zh - s.cart.z) - p.face;
          const joint = Math.atan2(Math.sin(raw), Math.cos(raw));
          // Keep a continuous joint angle through the +/- pi crossing.
          const limit=1.34;
          const bend=Math.max(-limit,Math.min(limit,joint));
          const theta=p.face+bend;
          s.cart.joint=bend;
          s.cart.steer=Math.atan2(-.66*Math.sin(bend),1.94);
          s.cart.x = xh - 1.94 * Math.sin(theta);
          s.cart.z = zh - 1.94 * Math.cos(theta);
          s.cart.yaw = -theta;
          if (
            s.lessonTow &&
            !s.lessonTow.done &&
            a === s.car &&
            dist(s.cart, { x: 0, z: 13 }) < 2.25
          ) {
            s.lessonTow.done = true;
            p.m += 65;
            say(s, p, "Tirkama yetkazildi  +65 000 so‘m");
            p.until = s.t + 6;
          }
        }
      }
      if (a === s.cart) {
        const trial = s.trial,
          mark = course[trial?.index];
        if (mark && (o.x !== fromX || o.z !== fromZ)) {
          trial.started ??= s.t - dt;
          if (dist(o, mark) < 1.05) {
            trial.index++;
            if (trial.index === course.length) {
              trial.time = s.t - trial.started;
              p.m += 30;
              say(
                s,
                p,
                "Manzilga yetdingiz • " +
                  trial.time.toFixed(1) +
                  " s  +" +
                  som(30),
              );
              p.until = s.t + 6;
            } else say(s, p, "Belgi " + trial.index + "/3  ✓");
          }
        }
        const heading = p.face - Math.PI;
        const old = -(a.yaw ?? -heading);
        const turn = Math.atan2(
          Math.sin(heading - old),
          Math.cos(heading - old),
        );
        const side =
          (o.x - fromX) * Math.cos(heading) - (o.z - fromZ) * Math.sin(heading);
        const target = Math.max(
          -0.67,
          Math.min(
            0.67,
            (-turn / Math.max(0.001, dt)) * 0.28 -
              (side / Math.max(0.001, dt)) * 0.34,
          ),
        );
        a.steer =
          (a.steer || 0) + (target - (a.steer || 0)) * (1 - Math.exp(-12 * dt));
        a.yaw = -heading;
      }
      if (a)
        a.team.forEach((j, l) => {
          let q = s.ps[j];
          q.x = o.x + (a.n > 2 ? (l % 2 ? 1 : -1) * 0.68 : 0);
          q.z = o.z + (a.n == 1 ? 0 : (a.n == 2 ? l : l >> 1) ? 1 : -1);
          if (a === s.cart) {
            const angle = -a.yaw;
            const offset = l ? -1.7 : 2.29;
            q.x = o.x + Math.sin(angle) * offset;
            q.z = o.z + Math.cos(angle) * offset;
            q.face = angle + (l ? 0 : Math.PI);
          }
        });
    }
    if(s.city36)tour36(s,dt);
    if(s.run28 && !s.run28.end){
      const v=s.car;
      if(s.t>=s.run28.until)s.run28.end="Vaqt tugadi";
      else if(v.team[0]===0 && Math.abs(v.z-328)<4 && Math.abs(v.x)<4 && stopped25(v)){
        const pay=v.damage?140:240;
        s.ps[0].m+=pay;s.run28.end="Yuk topshirildi • +"+som(pay);
      }
    }
    if(s.run29 && !s.run29.end){
      const v=s.car,job=s.run29;
      if(v.damage)job.fault=true;
      if(s.t>=job.until)job.end="Vaqt tugadi";
      else if(v.team[0]===0 && Math.abs(v.z-200)<4 && Math.abs(v.x)<4 && stopped25(v)){
        const pay=job.fault?120:260;
        s.ps[0].m+=pay;
        job.end="Zavod • +"+som(pay);
      }
    }
    if(s.car){roadside31(s,dt);rinseTick32(s);serviceTick33(s)}
    henTick23(s, dt);
    trial24(s, dt);
    const lesson=s.dock26;
    if(lesson && !lesson.done){
      const c=s.cart, v=s.car;
      const aligned=s.tow==="car" && !s.coupling && v.team[0]===0 &&
        Math.abs(c.z-91)<1.25 && Math.abs(c.x)<.9 &&
        Math.cos(c.yaw)<-.96 && Math.abs(c.joint||0)<.3;
      lesson.wait=aligned && stopped25(v)?lesson.wait+dt:0;
      if(lesson.wait>=.8){
        lesson.done=true;
        s.ps[0].m+=95;
        say(s,s.ps[0],"Tirkama joyida! +95 000 so‘m");
      }
    }
  }
  const missions = [
    "Birinchi savdo +40 000 so‘m",
    "Aravaga yuk orting +60 000 so‘m",
    "3 ta savdo +80 000 so‘m",
    "Zalni kengaytiring +100 000 so‘m",
    "Pikap oling +120 000 so‘m",
    "Zavod kafelini soting +150 000 so‘m",
  ];
  function reward(s, p, i) {
    if (s.quest !== i) return;
    let prize = 40 + i * 20;
    if (i === 5) prize = 150;
    p.m += prize;
    s.quest++;
    say(s, p, "Vazifa bajarildi! +" + som(prize));
  }
  return {
    hub38,signal38,pedestrian38,pose38,loops38,areas36,crossings36,cross36,street36,begin36,
    repairs33,recovery33,begin33,guests32,radars32,washZone32,labelLesson30,signals29,phase29,runs25,dispatch27,pay27,zone25,stopped25,destination25,
    som,
    course,
    transport,
    price35,capacity35,binLimit35,slot35,marketLesson35,pit34,roadEnd,lampStops,inventory,
    weight,
    story,
    missions,
    init,
    join,
    drop,
    tick,
    act,
    market,
    atDealer,
    held,
    available,
    near,
    goods,
    shops,
    dist,
  };
})();
if (typeof module != "undefined") module.exports = Sim;
