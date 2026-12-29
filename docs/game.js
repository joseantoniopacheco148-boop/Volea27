// Motor del partido. Campo: x = largo (±52), z = ancho (±34). Equipo 0 (tú) ataca hacia +x.
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a1830);
const cam=new THREE.PerspectiveCamera(38,1,1,400);
const R=new THREE.WebGLRenderer({antialias:opts.gfx==0,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
function resize(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}onresize=resize;resize();
scene.add(new THREE.HemisphereLight(0xffffff,0x224422,.85));const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(20,60,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:45,bottom:-45,far:150});scene.add(sun);
const mat=c=>new THREE.MeshLambertMaterial({color:c});
function mesh(g,c,x=0,y=0,z=0,p=scene){const m=new THREE.Mesh(g,typeof c=='object'?c:mat(c));m.position.set(x,y,z);p.add(m);return m}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);

(function stadium(){
 const c=document.createElement('canvas');c.width=1120;c.height=760;const g=c.getContext('2d');
 for(let i=0;i<16;i++){g.fillStyle=i%2?'#2c8a3c':'#33993f';g.fillRect(i*70,0,70,760)}
 for(let i=0;i<14000;i++){g.fillStyle=Math.random()<.5?'#ffffff12':'#00000018';g.fillRect(Math.random()*1120,Math.random()*760,2,4)}
 g.strokeStyle='#fff';g.lineWidth=3;const P=(x,z)=>[(x+56)*10,(z+38)*10];
 const rect=(x,z,w,h)=>g.strokeRect(...P(x,z),w*10,h*10);
 rect(-52,-34,104,68);rect(0,-34,0,68);rect(-52,-20,16,40);rect(36,-20,16,40);rect(-52,-9,6,18);rect(46,-9,6,18);
 g.beginPath();g.arc(560,380,91,0,7);g.stroke();
 const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;
 const grass=mesh(new THREE.PlaneGeometry(112,76),new THREE.MeshLambertMaterial({map:tx}));grass.rotation.x=-Math.PI/2;grass.receiveShadow=true;
 for(const s of[-1,1]){
  for(const z of[-3.66,3.66])mesh(box(.15,2.44,.15),0xffffff,s*52,1.22,z);
  mesh(box(.15,.15,7.47),0xffffff,s*52,2.44,0);
  mesh(box(2,2.44,7.3),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.25}),s*53,1.22,0);
 }
 const crowd=[],col=[],k=new THREE.Color();
 for(let row=0;row<12;row++){
  const y=1+row*1.1,off=row*1.5;
  mesh(box(116+off*2,1,1.5),0x3a4256,0,y-.8,-40-off);
  for(const s of[-1,1])mesh(box(1.5,1,78),0x3a4256,s*(58+off),y-.8,0);
  const add=(x,z)=>{crowd.push(x,y,z);k.setHSL(Math.random(),.6,.35+Math.random()*.4);col.push(k.r,k.g,k.b)};
  for(let x=-56;x<=56;x+=.9)add(x,-40-off);
  for(let z=-38;z<=38;z+=.9){add(58+off,z);add(-58-off,z)}
 }
 const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(crowd,3));g2.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 scene.add(new THREE.Points(g2,new THREE.PointsMaterial({size:.8,vertexColors:true})));
 for(let x=-50;x<50;x+=12.5)mesh(box(12,1,.3),x%25?0x1155cc:0xd8ff3e,x+6,.5,-37);
 for(const x of[-66,66])for(const z of[-52,44]){mesh(box(.8,30,.8),0x8890a0,x,15,z);mesh(box(7,3,1),new THREE.MeshBasicMaterial({color:0xfffbe0}),x,30,z)}
})();

const ballMesh=mesh(new THREE.IcosahedronGeometry(.45,1),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}));
const ring=mesh(new THREE.RingGeometry(.9,1.15,24),new THREE.MeshBasicMaterial({color:0xd8ff3e}));ring.rotation.x=-Math.PI/2;

const SKIN=['#f1c7a3','#e0a97e','#c68a5e','#9a633f','#6e452c'],HAIR=['#16100c','#3b2314','#7a4a21','#d9b25f','#a8441c'];
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)}
function makePlayer(shirt,shorts,name,num){
 let h=0;for(const ch of name)h=(h*31+ch.charCodeAt(0))>>>0;
 const skin=SKIN[h%5],hair=HAIR[(h>>>3)%5],style=(h>>>6)%5;
 const g=new THREE.Group();scene.add(g);
 const cyl=(a,b,l,c,y,p,x=0)=>mesh(new THREE.CylinderGeometry(a,b,l,10),c,x,y,0,p);
 cyl(.44,.3,.95,shirt,1.58,g).scale.z=.65;cyl(.31,.33,.35,shorts,1.05,g).scale.z=.75;cyl(.11,.12,.2,skin,2.1,g);
 const face=tex(256,128,c=>{c.fillStyle=skin;c.fillRect(0,0,256,128);
  for(const x of[50,78]){c.fillStyle='#fff';c.fillRect(x-7,54,14,8);c.fillStyle=(h&1)?'#3a2410':'#24507a';c.fillRect(x-3,54,6,8);c.fillStyle=hair;c.fillRect(x-9,46,18,4)}
  c.fillStyle='#00000030';c.fillRect(61,62,6,17);c.fillStyle='#9c4a44';c.fillRect(52,86,24,5);
  if(h&4){c.fillStyle=hair+'99';c.fillRect(42,93,44,16)}});
 mesh(new THREE.SphereGeometry(.3,14,12),new THREE.MeshLambertMaterial({map:face}),0,2.42,0,g);
 const cap=(r,len,tilt)=>{mesh(new THREE.SphereGeometry(r,16,10,0,Math.PI*2,0,len),hair,0,2.43,-.02,g).rotation.x=tilt};
 cap(.315,style==0?.9:1.25,-.45);
 if(style==1){mesh(box(.5,.45,.16),hair,0,2.3,-.24,g)}
 if(style==2)mesh(new THREE.SphereGeometry(.34,12,10),hair,0,2.6,-.08,g);
 if(style==3)mesh(new THREE.SphereGeometry(.17,10,8),hair,0,2.67,.02,g).scale.set(.55,.75,1.55);
 if(style==4)mesh(new THREE.SphereGeometry(.15,10,8),hair,0,2.68,-.24,g);
 const n=tex(64,64,c=>{c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=5;c.font='bold 44px sans-serif';c.textAlign='center';c.strokeText(num,32,48);c.fillText(num,32,48)});
 mesh(new THREE.PlaneGeometry(.55,.55),new THREE.MeshBasicMaterial({map:n,transparent:true}),0,1.7,-.3,g).rotation.y=Math.PI;
 const group=(x,y,p)=>{const o=new THREE.Group();o.position.set(x,y,0);p.add(o);return o};
 const legs=[-.2,.2].map(x=>{const l=group(x,1.05,g);cyl(.17,.13,.5,shorts,-.2,l);const k=group(0,-.5,l);cyl(.12,.09,.5,shirt,-.23,k);mesh(box(.22,.14,.4),0x111111,0,-.5,.08,k);l.knee=k;return l});
 const arms=[.52,-.52].map(x=>{const a=group(x,1.95,g);cyl(.13,.11,.35,shirt,-.15,a);cyl(.09,.07,.55,skin,-.58,a);return a});
 g.limbs=[...legs,...arms];g.traverse(o=>{if(o.isMesh)o.castShadow=true});
 return g;
}
// Formación 4-3-3 (atacando hacia +x)
const FORM=[[-49,0],[-32,-22],[-35,-8],[-35,8],[-32,22],[-14,-14],[-18,0],[-14,14],[6,-21],[10,0],[6,21]];
let M=null;const ball={x:0,y:.45,z:0,vx:0,vy:0,vz:0,owner:null};
const input={x:0,z:0,sprint:false,charge:0};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function startMatch(home,away,done){
 if(M)M.players.forEach(p=>scene.remove(p.g));
 paused=false;applyGfx();M={fouls:[0,0],cards:[0,0],pen:null,shots:[0,0],poss:[0,0],stam:1,cele:null,teams:[home,away],goals:[0,0],t:0,dur:opts.min*60,wait:1.5,done,players:[],ctl:null,over:false};
 [home,away].forEach((tm,s)=>FORM.forEach((f,i)=>(typeof small=='undefined'||!small||small.includes(i))&&M.players.push({s,i,keeper:!i,r:tm.r,name:tm.p[i],g:makePlayer(i?(s&&away.c==home.c?'#222222':tm.c):(s?'#ff00aa':'#19e0c0'),s?'#f4f4f4':'#141c33',tm.p[i],i?i+1:1),x:0,z:0,fx:s?-1:1,fz:0,cd:0,boost:0,phase:0})));
 const night=opts.sky!=1;scene.background.set([0x0a1830,0x7fc4ff,0x3a4654,0x9fb3c8,0x1a1f2e][opts.sky]);sun.intensity=night?.55:.8;rain.visible=opts.sky==2;
 kickoff(0);say('¡Comienza!');whistle();crowd(.05);
}
function kickoff(side){
 M.players.forEach(p=>{const d=p.s?-1:1,f=(typeof form=='function'?form(p.s):FORM)[p.i];p.x=d*Math.min(f[0],-1);p.z=f[1]*d;p.fx=d;p.fz=0});
 const k=M.players.find(p=>p.s==side&&p.i==9)||M.players.find(p=>p.s==side&&!p.keeper);k.x=0;k.z=0;give(k);M.wait=1.5;
}
const rain=(()=>{const v=[];for(let i=0;i<1800;i++)v.push(Math.random()*120-60,Math.random()*30,Math.random()*80-40);
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const m=new THREE.Points(q,new THREE.PointsMaterial({color:0xaaccff,size:.25}));m.visible=false;scene.add(m);return m})();
let paused=false;
function give(p){ball.owner=p;ball.vx=ball.vy=ball.vz=0}
function say(t){const e=document.getElementById('msg');e.textContent=t;clearTimeout(say.h);say.h=setTimeout(()=>e.textContent='',1600)}
function kick(p,dx,dz,speed,lift){
 const l=Math.hypot(dx,dz)||1;ball.owner=null;M.last=p;p.cd=.45;p.anim={k:'kick',t:.3};sfxKick();
 ball.x=p.x+dx/l;ball.z=p.z+dz/l;ball.vx=dx/l*speed;ball.vz=dz/l*speed;ball.vy=lift;
}
function pass(p){
 let best,bs=-1e9;
 for(const q of M.players)if(q.s==p.s&&q!=p){
  const d=dist(p,q),al=((q.x-p.x)*p.fx+(q.z-p.z)*p.fz)/d;
  const free=Math.min(...M.players.filter(o=>o.s!=p.s).map(o=>dist(o,q)));
  const sc=al*30+Math.min(free,10)*2-Math.abs(d-16);if(sc>bs){bs=sc;best=q}
 }
 kick(p,best.x-p.x,best.z-p.z,clamp(dist(p,best)*.8+9,14,34),0);receive(p,best);
}
function receive(p,q){q.run=2.5;if(!p.s){M.ctl=q;M.lock=2.5}}
function through(p){
 const d=p.s?-1:1,free=q=>Math.min(...M.players.filter(o=>o.s!=q.s).map(o=>dist(o,q)));
 const sc=q=>q.x*d+Math.min(free(q),10)*2-Math.abs(dist(p,q)-22)*.6;
 const q=M.players.filter(q=>q.s==p.s&&q!=p&&!q.keeper).sort((a,b)=>sc(b)-sc(a))[0];
 const t={x:clamp(q.x+d*10,-49,49),z:clamp(q.z*.85,-32,32)};
 kick(p,t.x-p.x,t.z-p.z,clamp(dist(p,t)*.8+7,14,36),0);receive(p,q);
}
function shoot(p,pow){M.shots[p.s]++;crowd(.14);
 const gx=p.s?-52:52,err=(100-p.r)/100*8*(p.s?DIFF[opts.diff].err:1)*(Math.random()-.5)+(pow>.9?(Math.random()-.5)*6:0);
 const aim=p.s==0&&Math.abs(input.z)>.3?input.z*3.2:(Math.random()-.5)*5;
 kick(p,gx-p.x,aim+err-p.z,24+pow*18,2+pow*pow*7);
}
function action(a,pow){
 if(!M||M.over||paused)return;if(M.pen){if(a=='shoot'&&!M.pen.taker.s)penKick();return}if(M.wait>0)return;const p=M.ctl;
 if(ball.owner==p){
  if(a=='pass')pass(p);else if(a=='through')through(p);else if(a=='shoot')shoot(p,pow);
  else if(a=='skill'&&p.cd<=0){p.boost=.5;p.cd=1.2;const fx=p.fx;p.x-=p.fz*1.2;p.z+=fx*1.2}
 }else if(a=='pass'){M.ctl=M.players.filter(q=>!q.s&&q!=p&&!q.keeper).sort((a,b)=>dist(a,ball)-dist(b,ball))[0];M.lock=1.5}
 else if((a=='shoot'||a=='skill')&&p.cd<=0){p.boost=.3;p.cd=1;p.anim={k:'slide',t:.45};const o=ball.owner;if(o&&o.s!=p.s&&!o.keeper&&dist(p,o)<2.8){if(Math.random()<.6)give(p);else foul(p,o)}}
}
function move(p,dx,dz,speed,dt){
 const l=Math.hypot(dx,dz);let v=0;
 if(l>.1){v=speed*Math.min(1,l);const k=Math.min(1,dt*10);p.fx+=(dx/l-p.fx)*k;p.fz+=(dz/l-p.fz)*k;
  p.x=clamp(p.x+dx/l*v*dt,-53,53);p.z=clamp(p.z+dz/l*v*dt,-35,35)}
 p.phase+=v*dt*1.6;const sw=Math.sin(p.phase)*Math.min(1,v/6)*.9;
 p.g.limbs.forEach((m,i)=>{m.rotation.x=i%2?-sw:sw;if(m.knee)m.knee.rotation.x=Math.max(0,m.rotation.x)*1.3+Math.abs(sw)*.3});
 p.g.position.set(p.x,0,p.z);p.g.rotation.y=Math.atan2(p.fx,p.fz);animate(p,dt,v);
}
function think(p,chasers,dt){
 const d=p.s?-1:1,o=ball.owner,base=(4.8+p.r*.028)*(p.s?DIFF[opts.diff].spd:1);
 if(o==p){
  const foe=M.players.filter(q=>q.s!=p.s).sort((a,b)=>dist(a,p)-dist(b,p))[0];
  if(p.keeper){if(p.cd<=0)pass(p)}
  else if(dist(p,{x:d*52,z:0})<(p.s?DIFF[opts.diff].range:19)&&p.cd<=0)shoot(p,.3+Math.random()*.5);
  else if(dist(foe,p)<3&&p.cd<=0&&Math.random()<dt*3)pass(p);
  move(p,d*52-p.x,-p.z*.4+(dist(foe,p)<5?(p.z-foe.z)*4:0),base*.95,dt);return;
 }
 let tx,tz,sp=base;
 if(p.keeper){tx=-d*49;tz=clamp(ball.z*.3,-3.4,3.4);
  if(Math.abs(ball.x+d*52)<14&&Math.abs(ball.z)<14){tz=clamp(ball.z+ball.vz*.15,-4,4);if(!o)tx=ball.x;sp=base*1.15}}
 else if(chasers.includes(p)||(p.run>0&&!o)){tx=ball.x+ball.vx*.25;tz=ball.z+ball.vz*.25}
 else{if(o&&o.s==p.s&&p.i>7&&!(p.dash>0)&&Math.random()<dt*.3)p.dash=2.2;p.dash-=dt;const f=(typeof form=='function'?form(p.s):FORM)[p.i];tx=clamp(f[0]*d+ball.x*.65+(o&&o.s==p.s?d*(p.dash>0?24:9):0),-47,47);tz=f[1]*d+ball.z*.25;sp=base*.85}
 const g=p.keeper?3:.5;move(p,(tx-p.x)*g,(tz-p.z)*g,sp,dt);
}
function celebrate(dt){
 const c=M.cele,p=c.p;c.t-=dt;
 M.players.forEach(q=>{if(p&&q.s==c.s&&!q.keeper)move(q,(p.x*.8-q.x)*.2+(q==p?-q.x:0),(q==p?33-q.z:p.z-q.z)*.2,7,dt);else move(q,0,0,0,dt);
  if(q.s==c.s)q.g.limbs.slice(2).forEach(a=>a.rotation.x=-2.8)});
 if(c.t<=0){M.cele=null;ball.x=ball.z=0;ball.y=.45;kickoff(1-c.s);whistle()}
}
function update(dt){
 if(M.over)return;
 if(M.cele){celebrate(dt)}
 else if(M.pen){penalty(dt)}
 else if(M.so){soNext(dt)}
 else if(M.wait>0){M.wait-=dt;M.players.forEach(p=>move(p,0,0,0,dt))}
 else{
  M.t+=dt;M.lock-=dt;M.stam=clamp(M.stam+(input.sprint&&Math.hypot(input.x,input.z)>.1?-.12:.07)*dt,0,1);if(ball.owner)M.poss[ball.owner.s]+=dt;crowd(Math.abs(ball.x)>30?.09:.045);
  const o=ball.owner,aim=o?ball:{x:ball.x+ball.vx*.4,z:ball.z+ball.vz*.4},field=s=>M.players.filter(p=>p.s==s&&!p.keeper).sort((a,b)=>dist(a,aim)-dist(b,aim));
  const mine=field(0),chasers=[...field(1).slice(0,o&&o.s==1?0:2),...(o&&o.s==0?[]:mine.filter(p=>p!=M.ctl).slice(0,input.sprint?3:2))];
  if(o&&!o.s)M.ctl=o;else if(!M.ctl||(!(M.lock>0)&&dist(M.ctl,ball)>dist(mine[0],ball)+4))M.ctl=mine[0];
  for(const p of M.players){
   p.cd-=dt;p.boost-=dt;p.run-=dt;
   if(p==M.ctl){let ix=input.x,iz=input.z;if(p.run>0&&!ball.owner&&Math.hypot(ix,iz)<.2){ix=ball.x-p.x;iz=ball.z-p.z}
    move(p,ix,iz,(input.sprint&&M.stam>.05?10:7)+(p.boost>0?5:0),dt)}
   else think(p,chasers,dt);
  }
  const own=ball.owner;
  if(own){
   ball.x=clamp(own.x+own.fx*.8,-51.8,51.8);ball.z=clamp(own.z+own.fz*.8,-33.8,33.8);ball.y=.45;
   if(!own.keeper&&own.boost<=0)for(const q of M.players)if(q.s!=own.s&&q.cd<=0&&dist(q,own)<1.3&&Math.random()<dt*(.65+(q.r-own.r)*.02)*(q.s?DIFF[opts.diff].tackle:1)*(q.sty?q.sty.f:1)/(own.sty?own.sty.d:1)){if(Math.random()<.1)foul(q,own);else{give(q);own.cd=.8;q.cd=.5}break}
  }else{
   ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;ball.y+=ball.vy*dt;ball.vy-=18*dt;
   if(ball.y<.45){ball.y=.45;ball.vy=Math.abs(ball.vy)>2?-ball.vy*.55:0}
   const f=Math.exp(-(ball.y<.6?.8:.15)*dt);ball.vx*=f;ball.vz*=f;
   for(const p of M.players){
    if(p.cd>0||ball.y>(p.keeper?2.6:1.8)||dist(p,ball)>(p.keeper?2.5:p.run>0?2.4:1.5))continue;
    if(p.keeper&&Math.hypot(ball.vx,ball.vz)>22&&Math.random()>1.3-Math.hypot(ball.vx,ball.vz)/65+(p.r-84)/100+(p.sty?p.sty.k:0)+(p.s?DIFF[opts.diff].keep:0)){p.cd=.5;continue}
    if(p.keeper&&Math.hypot(ball.vx,ball.vz)>12)p.anim={k:'dive',t:.6,side:Math.sign((ball.z-p.z)*p.fx)||1};give(p);p.run=0;if(p.keeper){p.cd=1.2;say('¡Atajada de '+p.name+'!')}break;
   }
  }
  if(Math.abs(ball.x)>52&&Math.abs(ball.z)<3.66&&ball.y<2.44){
   const s=ball.x>0?0:1;goal(s,M.last&&M.last.s==s?M.last:null);
  }else if(Math.abs(ball.x)>52.5||Math.abs(ball.z)>34.5){
   // Saque simplificado: balón para el rival del último que lo tocó (según lado)
   const end=Math.abs(ball.x)>52.5,side=end?(ball.x>0?1:0):(M.last?1-M.last.s:0);
   ball.x=end?Math.sign(ball.x)*46:clamp(ball.x,-51,51);ball.z=clamp(ball.z,-33,33);
   const q=M.players.filter(p=>p.s==side&&(end?p.keeper:!p.keeper)).sort((a,b)=>dist(a,ball)-dist(b,ball))[0];
   const corner=end&&M.last&&M.last.s==side;
   if(corner&&typeof startCorner=='function'){startCorner(1-side,Math.sign(ball.z||1));}
   else{q.x=ball.x;q.z=ball.z;give(q);q.cd=.8;M.wait=.8;say(end?'Saque de meta':'Saque de banda');}
  }
  if(ball.owner)M.last=ball.owner;
  if(M.t>=M.dur){M.over=true;say('Final');whistle(3);crowd(0);setTimeout(()=>{if(M&&M.over)summary()},1800)}
 }
 ballMesh.position.set(ball.x,ball.y,ball.z);ballMesh.rotation.z-=ball.vx*dt*2+.01;
 if(M.ctl)ring.position.set(M.ctl.x,.05,M.ctl.z);
 if(!M.extra&&!M.so)put('score',`${M.teams[0].n}  ${M.goals[0]} - ${M.goals[1]}  ${M.teams[1].n}   ${Math.floor(Math.min(1,M.t/M.dur)*90)}'`+(M.ctl?'  |  '+M.ctl.name:''));
}
let camX=0,last=0;
function loop(t){
 requestAnimationFrame(loop);const dt=Math.min(.1,(t-last)/1000||0);last=t;
 if(rain.visible)rain.position.y=-((t/40)%20);
 if(M&&!document.hidden&&!paused){for(let left=dt;left>0;left-=.04)update(Math.min(.04,left));radar(M.players,ball);{const w=Math.round(M.stam*50)*2+'%';if(put.stam!==w){put.stam=w;document.querySelector('#stam i').style.width=w}}
  if(input.charge)document.querySelector('#power i').style.width=Math.min(100,(performance.now()-input.charge)/9)+'%'}
 camX+=(clamp(ball.x,-38,38)-camX)*Math.min(1,dt*3);
 const [cy,cz]=M&&M.cele?[9,20]:[[20,40],[13,28],[48,38]][opts.cam];const fx=M&&M.cele&&M.cele.p?M.cele.p.x:camX,fz=M&&M.cele&&M.cele.p?M.cele.p.z:0;cam.position.set(fx,cy,cz+fz*.6);cam.lookAt(fx,0,M&&M.cele?fz:ball.z*(opts.cam==1?.6:.25));R.render(scene,cam);
}
requestAnimationFrame(loop);

// Controles táctiles (multitoque) y teclado
const $=id=>document.getElementById(id),stick=$('stick'),knob=stick.firstChild;
function steer(e){const b=stick.getBoundingClientRect(),h=b.width/2;let x=(e.clientX-b.left-h)/h,z=(e.clientY-b.top-h)/h;const l=Math.max(1,Math.hypot(x,z));input.x=x/l;input.z=z/l;knob.style.transform=`translate(${input.x*h*.7}px,${input.z*h*.7}px)`}
const release=()=>{input.x=input.z=0;knob.style.transform=''};
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)};
stick.onpointerup=stick.onpointercancel=release;
function press(a){if(a=='sprint')input.sprint=true;else if(a=='shoot')input.charge=performance.now();else action(a)}
function lift(a){if(a=='sprint')input.sprint=false;else if(a=='shoot'&&input.charge){action('shoot',Math.min(1,(performance.now()-input.charge)/900));input.charge=0;document.querySelector('#power i').style.width=0}}
for(const id of['through','pass','shoot','skill','sprint']){const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(id)};b.onpointerup=b.onpointercancel=()=>lift(id)}
const KEYS={i:'through',j:'pass',k:'shoot',l:'skill',Shift:'sprint'},held={};
function keys(){input.x=(held.d||0)-(held.a||0);input.z=(held.s||0)-(held.w||0)}
onkeydown=e=>{if(e.repeat)return;if(KEYS[e.key])press(KEYS[e.key]);else{held[e.key]=1;keys()}};
onkeyup=e=>{if(KEYS[e.key])lift(KEYS[e.key]);else{held[e.key]=0;keys()}};
