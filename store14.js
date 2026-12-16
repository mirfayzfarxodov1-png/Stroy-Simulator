// Centimetre layout shared with the editable Stroy Shop scene.
// Keep the in-game GLB checkout devices and real inventory on top of this shell.
const shopLayout = [
  ["Floor", "c3c7ca", 0, 0, -400, 800, 6, 600, 0],
  ["Back wall", "224653", 0, 168, -698, 800, 338, 20, 0],
  ["Ceiling", "152935", 0, 345, -390, 848, 24, 656, 3],
  ["Side", "b6aba0", -383, 166, -400, 34, 335, 600, 0],
  ["Till base", "152935", -184, 50, -400, 298, 94, 92, 4],
  ["Stroy • counter", "252934", -184, 101, -400, 322, 13, 107, 3],
  ["POS trim", "096260", -184, 52, -352, 282, 68, 5, 2],
];
const shopRoot = group(game),
  shelfWing = group(extension, 4, 0, 0);
const meshBank = new Map(),
  paintBank = new Map();
for (const [name, col, x, y, z, w, h, d, r] of shopLayout) {
  const key = [w, h, d, r].join();
  if (!meshBank.has(key))
    meshBank.set(
      key,
      r
        ? new RoundedBoxGeometry(w * 0.01, h * 0.01, d * 0.01, 2, r * 0.01)
        : new T.BoxGeometry(w * 0.01, h * 0.01, d * 0.01),
    );
  if (!paintBank.has(col))
    paintBank.set(
      col,
      name === "Light"
        ? new T.MeshBasicMaterial({ color: "#" + col })
        : new T.MeshStandardMaterial({
            color: "#" + col,
            roughness: 0.56,
            metalness: 0.09,
          }),
    );
  let node = obj(
    shopRoot,
    new T.Mesh(meshBank.get(key), paintBank.get(col)),
    x * 0.01,
    y * 0.01,
    z * 0.01,
  );
  node.name = name;
  if (!R.isWebGLRenderer) {
    node.geometry = cube;
    node.scale.set(w * 0.01, h * 0.01, d * 0.01);
  }
  node.castShadow = name !== "Light";
  node.receiveShadow = true;

}
for (let j = 0; j < 2; j++) {
  const parent = j ? shelfWing : shopRoot;
  for (let z = -100; z > -690; z -= 75)
    box(parent, 0x998d7c, j ? 2 : 0, 0.031, z / 100, j ? 4 : 8, 0.003, 0.013);
  for (let x = j ? 0 : -3; x < 4; x++)
    box(parent, 0x998d7c, x, 0.031, -4, 0.012, 0.003, 6);
  for (let x of [-1.6, 0, 1.6])
    if (!j) box(parent, 0xffebc5, x, 2.92, -0.33, 1.38, 0.04, 0.17);
  batch(parent);
}
// Independent shop bays let the old 4 and 8 slot saves keep their positions.
const ink35=0x182736,amber35=0xff7619,teal35=0x096260;
const glow35=new T.MeshBasicMaterial({color:0xffefd6});
function fixture35(p,x,y,z,w,h,d,geo=cube){
  const o=box(p,white,x,y,z,w,h,d,geo);o.material=glow35;
}
function face35(w){
  const a=group(game,(w-8)/2,0,0);
  box(a,ink35,0,3.69,-.21,w+.32,1.36,.44);
  for(let x=-w/2;x<w/2;x+=.17)box(a,0x324050,x,3.69,.035,.035,1.33,.06);
  box(a,amber35,0,3.01,-.43,w+.42,.11,1.34);
  fixture35(a,0,3.01,.25,w+.42,.023,.02);
  for(let k=-2;k<=2;k++)fixture35(a,k*w*.19,2.938,-.12,.225,.033,.225,cyl);
  for(let j=-1;j<=1;j++)box(a,amber35,-w*.334+j*.28,3.67,.11,.195,.77,.106).rotation.z=-.45;
  label(a,w===12?"STROY MARKET":"STROY SHOP",w*.064,3.69,.092,w*.64,1.08,"#182736","#fff0d2");
  for(let k of [-1,1]){
    const x=k*(w*.5-.22);
    box(a,teal35,x,1.5,-.76,.49,3,.66);
    for(let j=0;j<6;j++)box(a,j%2?0x121d2c:yellow,x,.12+j*.117,-.413,.43,.12,.034);
  }
  if(R.isWebGLRenderer)batch(a);
  return a;
}
const fascia35=[face35(8),face35(12)];
const rack35=[0,1,2].map(i=>{
  const a=group(game,0,0,-4.34);
  for(const k of [-1,1]){
    box(a,ink35,k*1.04,1.34,0,.092,2.68,.85);
    box(a,amber35,k*1.04,1.34,.44,.094,2.68,.05);
    for(let j=0;j<11;j++)box(a,ink35,k*1.04,.1+j*.24,.473,.034,.052,.014);
  }
  for(const y of [.29,1.19,2.09,2.64]){
    box(a,ink35,0,y,0,2.12,.086,.85);
    box(a,amber35,0,y,.431,2.16,.084,.032);
    fixture35(a,0,y-.049,.389,1.91,.012,.051);
  }
  box(a,0x263746,0,1.36,-.42,2.02,2.53,.03);
  for(let j=0;j<4;j++){
    const x=-.37+j*.382;
    box(a,[0xc5532d,0x069889,0xe0a528,0x42629d][j],x,2.36,.19,.336,.37,.336,cyl);
    box(a,0xc5cbd3,x,2.562,.19,.352,.034,.352,cyl);
    box(a,0xffedd2,x,2.286,.19,.34,.084,.34,cyl);
  }
  const board=label(a,"",-.797,2.37,.468,.516,.429);
  if(R.isWebGLRenderer)batch(a);
  return {a,board};
});
const decor35=group(game),bay35=group(game);
for(const x of [-2.86,-.15,2.67,5.14,7.21]){
  const p=x>4?bay35:decor35;
  box(p,ink35,x,3.244,-4,.168,.116,5.6);
  for(const z of [-2.69,-5.34])fixture35(p,x,3.178,z,.116,.022,2.37);
}
for(const z of [-1.48,-3.97,-6.41]){
  box(decor35,0x313840,0,3.22,z,7.5,.126,.1);
  box(bay35,0x313840,5.9,3.22,z,4.1,.126,.1);
}
for(let j=0;j<2;j++){
  const a=j?bay35:decor35;
  const x=j?6:0;
  box(a,0xbda48a,x,1.64,-6.84,j?3.9:7.47,3.27,.05);
  box(a,0x263846,x,1.15,-6.61,j?3.75:7.02,2.18,.28);
  for(let row=0;row<3;row++){
    box(a,amber35,x,.22+row*.72,-6.33,j?3.75:7.02,.075,.56);
    const n=j?7:14;
    for(let k=0;k<n;k++){
      const u=x+(k-(n-1)/2)*.485;
      const col=[0xb87742,0xe0b788,0x20766e,0xe49424,0xd34c35,0x346192][(row*2+Math.floor(k/3))%6];
      const tin=row===1;
      box(a,col,u,.518+row*.72,-6.31,.426,.486,.43,tin?cyl:cube);
      if(tin)box(a,0xd6dbe1,u,1.488,-6.31,.438,.036,.44,cyl);
      box(a,0xffe3b4,u,.51+row*.72,-6.085,.198,.108,.018);
    }
  }
}
for(let j=0;j<9;j++){
  const z=-2.1-j*.48;
  box(decor35,0x3a4046,-3.61,1.58,z,.056,2.25,.466);
  box(decor35,j%2?yellow:amber35,-3.53,1.54,z,.08,.65,.081);
  box(decor35,0xaab5c2,-3.53,1.89,z,.128,.155,.32);
}
for(let k of [-1,1])box(decor35,amber35,-1.84+k*.68,.587+k*.066,-3.46,1.23,.072,.042);
box(decor35,amber35,-1.84,.587,-3.46,.226,.073,.042).rotation.z=.62;
box(bay35,0x495666,7.78,1.22,-2.36,.1,2.37,2.47);
for(let i=0;i<17;i++)box(bay35,0x81909a,7.716,.16+i*.128,-2.36,.046,.048,2.46);
label(bay35,"OMBOR",7.676,2.62,-2.36,2.52,.473,"#182736","#fff0d2").rotation.y=-Math.PI/2;
const cases35=Array.from({length:6},(_,j)=>parcel(game,7.18,.43+.77*Math.floor(j/2),-1.5-(j%2)*.83));
if(R.isWebGLRenderer){batch(decor35);batch(bay35)}
const saleScreen=label(shopRoot,"",-1.15,.388,-3.39,.75,.24);
const receiptLight=new T.PointLight(0xffe6bd,8,6,1.6);
obj(shopRoot,receiptLight,-.45,2.95,-3);
function refreshShop(p){
  const close=p.z<45,wide=!!s.wide;
  receiptLight.intensity=p.z>20?0:s.night?7:1.8;
  fascia35[0].visible=close&&!wide;fascia35[1].visible=close&&wide;
  decor35.visible=close;bay35.visible=close&&wide;
  cases35.forEach((o,i)=>o.visible=close&&wide&&s.bins35.length>i*6);
  for(const [j,{a,board}] of rack35.entries()){
    a.visible=close&&j*4<Sim.capacity35(s);
    if(!a.visible)continue;
    a.position.x=s.market35?[1.48,3.78,6.08][j]:2+j*4;
    retitle(board,"0"+(j+1),"#182736","#fff0d2");
  }
  sign.position.set(wide?1.99:0,wide?2.84:2.57,-.78);
  const price=s.customer?.subtotal;
  retitle(saleScreen,price?Sim.som(price):"01","#142735","#fff9e5");
}
