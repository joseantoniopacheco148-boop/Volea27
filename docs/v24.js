// Entrenamiento (tiros libres, penales, regates) y más ambiente
const bgColor=scene.background,skies={};
const SKY=[['#020617','#27407a'],['#3f8fe0','#cfeaff'],['#2b3442','#6d7a8c'],['#7c90ab','#e4eefa']];
const confetti=(()=>{const p=[],c=[],k=new THREE.Color();for(let i=0;i<500;i++){p.push(Math.random()*40-20,Math.random()*22,Math.random()*30-15);k.setHSL(Math.random(),.9,.6);c.push(k.r,k.g,k.b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
 const m=new THREE.Points(g,new THREE.PointsMaterial({size:.45,vertexColors:true}));m.visible=false;scene.add(m);return m})();
// solo en Altos: haces de luz y banderas ondeando
const deluxe=new THREE.Group();scene.add(deluxe);const flags=[];
const beam=new THREE.MeshBasicMaterial({color:0xcfe0ff,transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
for(const x of[-66,66]){const b=mesh(new THREE.ConeGeometry(14,44,20,1,true),beam,x*.72,15,-36,deluxe);b.rotation.z=x<0?.75:-.75}
for(let i=0;i<24;i++){const f=mesh(new THREE.PlaneGeometry(2.6,1.6),new THREE.MeshBasicMaterial({color:i%2?0xd8ff3e:0xff3fa4,side:THREE.DoubleSide}),-52+i*4.5,5+(i%4)*3,-45-(i%4)*4,deluxe);flags.push(f)}
let clock=0;
function ambience(dt){
 clock+=dt;confetti.visible=!!(M&&M.cele);
 if(confetti.visible){confetti.position.set(camX,0,0);const a=confetti.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(3+i%4);if(y<0)y+=22;a.setY(i,y)}a.needsUpdate=true}
 deluxe.visible=opts.gfx==0;if(deluxe.visible)flags.forEach((f,i)=>f.rotation.y=Math.sin(clock*4+i)*.6);
}
const start8=startMatch;startMatch=function(a,b,done){
 scene.background=bgColor;start8(a,b,done);const s=opts.sky;
 if(s<4)scene.background=skies[s]||(skies[s]=tex(4,256,c=>{const g=c.createLinearGradient(0,0,0,256);if(g){g.addColorStop(0,SKY[s][0]);g.addColorStop(.6,SKY[s][1]);c.fillStyle=g}c.fillRect(0,0,4,256)}));
};

function train(kind){
 pick('Entrenamiento',LIGA(),t=>{
  const r=shuffle(LIGA().filter(x=>x!==t))[0];
  if(kind=='penal'){menu.hidden=true;return shootout(t,r,()=>home())}
  initSound();menu.hidden=true;$('hud').hidden=false;startMatch(t,r,()=>home());M.dur=1e9;
  const keep=M.players.filter(p=>p.s==0&&p.i==9||p.s==1&&(kind=='libre'?[0,5,6,7]:[0,2,3,6]).includes(p.i));
  M.players.filter(p=>!keep.includes(p)).forEach(p=>scene.remove(p.g));M.players=keep;
  M.train={kind,goals:0,tries:0};setup();
 });
}
function setup(){
 const T=M.train,me=M.players.find(p=>!p.s),keeper=M.players.find(p=>p.s&&p.keeper),others=M.players.filter(p=>p.s&&!p.keeper);
 M.wait=.6;M.cele=null;M.ctl=me;T.t=0;T.shot=false;T.tries++;ball.curve=0;
 M.players.forEach(p=>{p.slide=p.fallen=0;p.anim=p.trick=null;p.ux=p.uz=0});
 keeper.x=51;keeper.z=0;keeper.fx=-1;keeper.fz=0;
 if(T.kind=='libre'){
  const x=26+Math.random()*9,z=Math.random()*26-13,dx=52-x,dz=-z,l=Math.hypot(dx,dz);
  me.x=x;me.z=z;me.fx=dx/l;me.fz=dz/l;
  others.forEach((p,i)=>{p.x=x+dx/l*9-dz/l*(i-1.8)*.9;p.z=z+dz/l*9+dx/l*(i-1.8)*.9;p.fx=-dx/l;p.fz=-dz/l});
 }else{me.x=4;me.z=0;me.fx=1;me.fz=0;others.forEach((p,i)=>{p.x=18+i*9;p.z=[-7,7,0][i%3];p.fx=-1;p.fz=0})}
 give(me);ball.x=me.x+me.fx*.9;ball.z=me.z+me.fz*.9;ball.y=.45;
 say(T.kind=='libre'?'Tiro libre':'¡Encara y marca!');
}
function freeKick(dt){
 const T=M.train,k=M.players.find(p=>p.s&&p.keeper);M.wait-=dt;
 for(const p of M.players){if(p==k&&T.shot&&ball.x>36)move(p,0,clamp((ball.z-p.z)*2,-1,1),7,dt);else move(p,0,0,0,dt)}
 if(ball.owner){ball.x=ball.owner.x+ball.owner.fx*.9;ball.z=ball.owner.z+ball.owner.fz*.9;ball.y=.45}
 else{
  if(!T.shot){T.shot=true;T.saved=false;T.done=false}
  T.t+=dt;ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;ball.y+=ball.vy*dt;ball.vy-=18*dt;if(ball.curve)ball.vz+=ball.curve*dt;
  if(ball.y<.45){ball.y=.45;ball.vy=Math.abs(ball.vy)*.5;ball.curve=0;ball.vx*=.96;ball.vz*=.96}
  if(!T.done){
   const wall=M.players.find(p=>p.s&&!p.keeper&&dist(p,ball)<.75&&ball.y<2.2);
   if(wall){T.done=true;ball.vx*=-.25;ball.vz*=.4;ball.curve=0;say('¡En la barrera!');sfxKick()}
   else if(dist(k,ball)<2.3&&ball.y<2.6&&!T.saved){T.saved=true;if(Math.random()<(Math.abs(ball.z)>2.3?.35:.85)){T.done=true;ball.vx*=-.3;ball.curve=0;say('¡Atajada de '+k.name+'!')}}
   else if(ball.x>52){T.done=true;if(Math.abs(ball.z)<3.66&&ball.y<2.44){T.goals++;say('¡GOOOL!');crowd(.4);ball.curve=0;ball.vx=ball.vz=0}else say('¡Fuera!')}
  }
  if(T.t>3){setup();return}
 }
}
const update10=update;update=function(dt){
 ambience(dt);const T=M&&M.train;if(!T)return update10(dt);
 if(T.kind=='libre')freeKick(dt);
 else{update10(dt);const me=M.players.find(p=>!p.s);
  if(M.cele&&!T.counted){T.counted=true;if(M.cele.s==0)T.goals++}
  if(T.counted&&!M.cele){T.counted=false;setup()}
  else if(!M.cele&&(ball.owner&&ball.owner!=me||ball.x>52.4||M.wait>0&&!ball.owner))setup()}
 ballMesh.position.set(ball.x,ball.y,ball.z);if(M.ctl)ring.position.set(M.ctl.x,.05,M.ctl.z);
 put('score',`${T.kind=='libre'?'Tiros libres':'Regates'}: ${T.goals} goles en ${T.tries} intentos`);
};
// tiro libre: suave pasa por encima de la barrera, fuerte va más rápido
function freeShot(p,pow){
 const z=Math.abs(input.z)>.2?input.z*3.4:(Math.random()-.5)*6,dx=52.3-p.x,dz=z-p.z,far=Math.hypot(dx,dz),speed=24+pow*14,T=far/speed,h=.9+pow*1.3;
 kick(p,dx,dz,speed,(h-.45+9*T*T)/T);p.anim={k:'kick',t:.45};M.shake=.3;
}
const action4=action;action=function(a,pow){
 if(M&&M.train&&(['pass','through','lob','deep'].includes(a)||M.train.kind=='libre'&&ball.owner!=M.ctl))return;
 if(M&&M.train&&M.train.kind=='libre'&&a=='shoot'){if(M.wait<=0&&!paused)freeShot(M.ctl,pow||0);return}
 action4(a,pow);
};
const home2=home;home=function(){home2();for(const[label,kind]of[['Practicar tiros libres','libre'],['Practicar penales','penal'],['Practicar regates','regate']]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>train(kind);menu.lastChild.append(b)}};
home();
