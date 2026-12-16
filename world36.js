// Connected city extension. Each block shares the existing road and vehicle renderer.
function open36(){
  expressDrive();
  Sim.begin36(s);
  yaw=-Math.PI; pitch=.015; goal=-1;
  cam.position.set(0,3,851);
}
const tiles36=[];
function tile36(x,z,r,make){
  tiles36.push({x,z,r,make});
}
function boulevard36(g,n,across){
  if(across)g.rotation.y=Math.PI/2;
  for(let j=-n/2;j<n/2;j+=4){
    const d=Math.min(4,n/2-j),z=j+d/2;
    box(g,0x495467,0,-.012,z,9,.1,d+.01);
    box(g,0xfff1cc,0,.046,z,.14,.01,1.8);
    for(const side of [-1,1]){
      box(g,0xcac6b9,side*5.54,-.068,z,2.08,.16,d+.01);
      box(g,0xf0c360,side*4.24,.046,z,.11,.01,d);
    }
  }
}
for(const z of Sim.crossings36){
  for(const d of [-1,1]){
    tile36(28*d,z,32,g=>{
      boulevard36(g,46,true);
      for(let i=-4;i<=4;i++)box(g,white,-17*d,.056,i*.86,2.5,.012,.4);
      for(const k of [-1,1]){
        const x=-12*d;
        box(g,navy,x,2.65,k*6.7,.17,5.3,.17,cyl);
        box(g,navy,x,5.23,k*5.55,.15,.16,2.45);
        box(g,0xfff1cc,x,5.12,k*4.6,.38,.08,.78);
        const l=label(g,d<0?"CHORSU  /  VOKZAL":"MINORA  /  BOG‘",x,3.9,k*6.7,6.4,1.1,"#0a605a");
        if(k>0)l.rotation.y=Math.PI;
      }
    });
    tile36(56*d,z,10,g=>{
      box(g,0x495467,0,-.013,0,11,.1,11);
      for(const k of [-1,1])for(let i=-3;i<=3;i++)box(g,white,i*.97,.054,k*4.6,.46,.012,1.4);
    });
  }
  tile36(0,z,9,g=>{
    box(g,0x495467,0,-.019,0,10,.1,9);
    for(let j=-1;j<=1;j++)box(g,white,0,.044,j*3,.15,.01,1.4);
  });
}
function block36(g,side,j){
  const height=6+((j+3)*7%5)*2.8;
  box(g,j%2?0xb9b3a7:0xcd946c,0,height/2,0,11,height,11);
  box(g,navy,0,height,0,11.5,.38,11.5);
  box(g,0x81919a,1,height+.6,2,3,1.3,2);
  for(let y=2;y<height;y+=3){
    box(g,0x284860,side*5.53,y,0,.12,1.65,9.7);
    box(g,0xebe1c9,side*5.73,y-.95,0,.56,.14,10);
    for(let k=-2;k<=2;k++)box(g,0xa0b2b5,side*5.62,y,k*1.92,.15,1.72,.095);
  }
}
function landmark36(g,i){
  const a=Sim.areas36[i],paint=a.color;
  // Local +Z faces the lane.
  g.rotation.y=-Math.sign(a.x)*Math.PI/2;
  box(g,0xb8b7a8,0,-.055,-11,36,.15,9.8);
  for(const k of [-1,1]){
    for(const j of [-1,1])box(g,paint,3.35*k,.06,j*2.65,1.7,.03,.2);
    box(g,paint,4.12*k,.06,0,.18,.03,5.4);
    box(g,navy,k*5.4,2,-7,.2,4,.2,cyl);
    box(g,paint,k*5.4,3.45,-7,.27,.65,.27,cyl);
    for(const x of [9,14]){
      box(g,wood,x*k,1.65,-10,.52,3.3,.52,cyl);
      oval(g,0x397452,x*k,4,-10,4.6,5,4.1);
      oval(g,0x769748,x*k+1,5,-10,3.2,3.8,3.4);
    }
  }
  box(g,navy,0,4.5,-7,11.6,1.7,.38);
  label(g,a.name.toUpperCase(),0,4.5,-6.79,10.9,1.45,"#12293a","#fff4d4");
  box(g,paint,0,5.39,-7,11.65,.13,.4);
  if(i===0){
    oval(g,0x159b99,0,4.8,-13,14,9,12);
    box(g,0xf8bb55,0,9.6,-13,.13,1.2,.13,cyl);
    box(g,0xe3bc88,0,2.4,-13,18,4.8,6);
    for(let k=-8;k<=8;k++){
      box(g,k%2?0xfff0cd:paint,k,3.12,-9,1,.18,2.9).rotation.x=.19;
      box(g,wood,k,.56,-8.5,1,1.1,1);
      for(let j=-1;j<=1;j++)oval(g,[0xe45939,0x85aa38,0xffba58][(k+9)%3],k+j*.3,1.2,-8.4,.34,.36,.35);
    }
  }else if(i===1){
    box(g,0x96a7b5,0,12,-12,2.3,24,2.3,cyl);
    for(const y of [15,19,21])box(g,y===19?0x235573:paint,0,y,-12,8,y===19?3.6:.7,8,cyl);
    for(let k=0;k<8;k++)box(g,k%2?white:red,0,24+k,-12,.45,1,.45,cyl);
    oval(g,red,0,32,-12,.8,.8,.8);
  }else if(i===2){
    for(let n=0;n<3;n++)box(g,[0xede0be,0x4ba9be,0xeee7d4][n],0,.36+n*.19,-11,[7,6.4,1][n],.64,[7,6.4,1][n],cyl);
    for(let k=-3;k<=3;k++)box(g,0x93e1ef,k*.43,1.43,-11,.14,3-Math.abs(k)*.64,.14,cyl).rotation.z=-k*.15;
    for(const k of [-1,1]){
      box(g,wood,6*k,.62,-9,3,.16,.9);
      for(const d of [-1,1])box(g,navy,6*k+d,.31,-9,.18,.62,.8);
    }
  }else{
    for(const j of [-1,1])box(g,navy,0,.12,-11+j,35,.16,.16);
    box(g,0xece6cf,0,2,-11,19,3.1,3.4);
    box(g,paint,0,1,-11,19.1,1,3.48);
    box(g,navy,0,3.62,-11,19.1,.24,3.54);
    for(let j=-5;j<=5;j++){
      box(g,0x29465d,j*1.68,2.58,-9.28,1.33,1.07,.1);
      if(Math.abs(j)>2)box(g,navy,j*1.68,.48,-9.7,.87,.87,.31,cyl).rotation.x=Math.PI/2;
    }
  }
}
Sim.areas36.forEach((a,i)=>{
  const d=Math.sign(a.x),n=i<2?110:122;
  tile36(a.x,a.z,22,g=>landmark36(g,i));
  for(let j=0;j<3;j++)tile36(a.x,a.z+(j-1)*n/3,23,g=>boulevard36(g,n/3,false));
  for(let j=-2;j<=2;j++)tile36(39*d,a.z+j*19,12,g=>block36(g,d,j+i));
});
function nav36(p,fallback){
  for(const t of tiles36){
    const visible=Math.abs(t.z-p.z)<t.r+(R.isWebGLRenderer?99:53)&&Math.abs(t.x-p.x)<t.r+86;
    if(visible&&!t.root){
      const g=t.root=group(game,t.x,0,t.z);
      t.make(g);batch(g);
    }
    if(t.root)t.root.visible=visible;
  }
  const c=s.city36,a=Sim.areas36[c?.target];
  if(!a||s.car?.parcel25)return fallback;
  if(Math.abs(a.x-p.x)<=6)return [a.x,a.z,a.name];
  const k=nearest36(p,a);
  return Math.abs(k-p.z)>5.9?[Math.abs(p.x)<10?0:Math.round(p.x/56)*56,k,"Chorraha"]:[a.x,k,a.name];
}
function nearest36(p,a){
  if(Math.abs(p.x)>9&&Math.abs(p.x)<50)return Sim.crossings36.find(z=>Math.abs(p.z-z)<=6)??1000;
  const cost=z=>Math.abs(z-p.z)+Math.abs(z-a.z);
  return Sim.crossings36.reduce((b,z)=>cost(z)<cost(b)?z:b);
}
function cityHud36(p){
  const c=s.city36,a=Sim.areas36[c.target];
  let msg=c.job?c.job.load+" → "+a.name+"  +"+Sim.som(c.job.pay):"M • Manzil tanlang";
  if(c.wait)msg=(c.job?"Tushirish":"Yuklash")+"  "+Math.min(100,Math.floor(c.wait/1.5*100))+"%";
  else if(!c.job&&c.unloaded)msg="Keyingi reys • Joydan siljing";
  else if(a&&Sim.dist(a,p)<15)msg="Belgida 1,5 s to‘xtang";
  setHudText("task","HUDUD "+c.seen.length+"/4   •   "+c.count+" reys\n"+msg);
}
function map36(){
  const p=s.ps[me],c=s.city36,A=Sim.areas36,a=A[c.target];
  const X=x=>160-x*1.94,Y=z=>Math.min(310,Math.max(6,1160-z));
  const k=a?nearest36(p,a):0;
  const points=a?[ [p.x,p.z],...(Math.abs(p.x-a.x)<6?[]:[[p.x,k],[a.x,k]]),[a.x,a.z]].map(([x,z])=>X(x)+","+Y(z)).join(" "):"";
  const path=Sim.crossings36.map(z=>"M51 "+Y(z)+"h218").join(" ")+" M51 28V280 M269 28V280 M160 0V320";
  const map='<svg viewBox="0 0 320 320" aria-label="Shahar xaritasi">'+
    '<path d="'+path+'" stroke="#506678" stroke-width="13" fill="none"/><path d="'+path+'" stroke="#b8c3b6" stroke-width="1" stroke-dasharray="4 5" fill="none"/>'+
    '<polyline points="'+points+'" stroke="#ffc450" stroke-width="5" stroke-linejoin="round" fill="none"/>'+
    A.map((q,i)=>'<g transform="translate('+X(q.x)+' '+Y(q.z)+')"><circle r="13" fill="'+(i===c.target?"#ffc450":c.seen.includes(i)?"#69dac6":"#ebf1fb")+'"/><text y="5" text-anchor="middle" font-size="14" font-weight="bold" fill="#091b2b">'+(i+1)+'</text></g>').join("")+
    '<circle cx="'+X(p.x)+'" cy="'+Y(p.z)+'" r="7" fill="#23c3fa" stroke="white" stroke-width="2"/>'+
    '<text x="176" y="310" fill="white" font-size="11">↓ Stroy Shop</text></svg>';
  modal("Shahar  /  "+c.seen.length+" ta hudud ochildi",'<div id="city36">'+map+'<section><small>● SIZ　 /　 '+Math.round(p.z)+' m</small>'+
    A.map((q,i)=>'<button '+(c.job?"disabled":"")+' class="'+(i===c.target?"play":"")+'" onclick="s.city36.target='+i+';panel.close()">'+(i+1)+'　'+q.name+(c.seen.includes(i)?" ✓":"")+'<small>'+q.load+" · "+Math.round(Sim.dist(p,q))+' m</small></button>').join("")+
    '</section></div><p>'+(c.job?c.job.load+" → "+a.name+" · Zarbasiz reys uchun +40 000 so‘m":"Istalgan manzilda mashinani 1,5 soniya to‘xtating. To‘rtinchi hududni ochsangiz 150 000 so‘m olasiz.")+'</p><button onclick="route(true)">Magistral · 27 rasta</button>');
}
