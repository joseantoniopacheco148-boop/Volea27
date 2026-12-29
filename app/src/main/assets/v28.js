// Tiros libres directos con barrera y cámara propia
const aim=mesh(new THREE.RingGeometry(.45,.75,20),new THREE.MeshBasicMaterial({color:0xff3b30,side:THREE.DoubleSide,depthTest:false}));
aim.rotation.y=Math.PI/2;aim.visible=false;
function startFreeKick(p){
 const d=p.s?-1:1,dx=d*52-p.x,dz=-p.z,l=Math.hypot(dx,dz)||1,fx=dx/l,fz=dz/l,side=p.z>0?1:-1;
 M.players.forEach(q=>{q.slide=q.fallen=q.run=q.dash=0;q.trick=q.anim=null;q.ux=q.uz=0});
 const def=M.players.filter(q=>q.s!=p.s&&!q.keeper).sort((a,b)=>dist(a,p)-dist(b,p));
 // barrera: cubre el palo del lado de la falta
 const wall=def.slice(0,Math.min(2,def.length));
 wall.forEach((q,i)=>{const off=side*d*i*.8;q.x=p.x+fx*9-fz*off;q.z=p.z+fz*9+fx*off;q.fx=-fx;q.fz=-fz});
 for(const q of def.slice(wall.length))if(dist(q,p)<10){q.x=clamp(q.x+fx*11,-49,49)}
 const k=M.players.find(q=>q.s!=p.s&&q.keeper);if(k){k.x=d*50.8;k.z=-side*1.4;k.fx=-d;k.fz=0}
 p.fx=fx;p.fz=fz;give(p);ball.x=p.x+fx*.9;ball.z=p.z+fz*.9;ball.y=.45;ball.curve=0;
 M.fk={p,d,wall,z:-side*2,h:1.6,t:p.s?2.4:12};M.wait=1;if(!p.s)M.ctl=p;aim.visible=!p.s;
 say(p.s?'¡Tiro libre!':'Tiro libre: palanca apunta, Tiro dispara, Pase corto');
}
function takeFreeKick(pow,curl,short){
 const F=M.fk,p=F.p;M.fk=null;M.wait=0;aim.visible=false;
 if(short)return pass(p);
 const dx=F.d*52-p.x,dz=F.z-p.z,far=Math.hypot(dx,dz),speed=24+pow*14,T=far/speed,c=curl?(F.z>0?1:-1)*F.d*F.d*6:0;
 M.shots[p.s]++;kick(p,dx,dz-c*T*T/2,speed,(F.h-.45+9*T*T)/T);ball.curve=c;p.anim={k:'kick',t:.45};
 F.wall.forEach(q=>{q.jump=.45;q.hold=.7});M.players.forEach(q=>{if(!q.keeper)q.cd=.9});
 const k=M.players.find(q=>q.s!=p.s&&q.keeper);if(k){k.hold=T+.4;k.cd=T+.4}
 M.wall={list:F.wall,t:T+.3,k,d:F.d,z:F.z,wait:.25,pow};M.shake=.3;crowd(.2);talk('¡Dispara '+p.name+'!',true);
}
function freeKickStep(dt){
 const F=M.fk,p=F.p;F.t-=dt;M.players.forEach(q=>move(q,0,0,0,dt));
 if(!p.s){F.z=clamp(F.z+input.x*F.d*6*dt,-4.4,4.4);F.h=clamp(F.h-input.z*2*dt,.5,2.2)}
 aim.position.set(F.d*52,F.h,F.z);ballMesh.position.set(ball.x,ball.y,ball.z);ring.position.set(p.x,.05,p.z);
 if(F.t<=0){if(p.s){F.z=(Math.random()<.5?-1:1)*(1.5+Math.random()*2);F.h=.8+Math.random()*1.5}takeFreeKick(.3+Math.random()*.6)}
}
const foul0=foul;foul=function(off,vic){
 foul0(off,vic);
 if(M.pen||M.so||ball.owner!=vic||vic.keeper)return;
 const d=vic.s?-1:1;if(vic.x*d>18&&vic.x*d<37&&Math.abs(vic.z)<22)startFreeKick(vic);
};
const move4=move;move=function(p,dx,dz,speed,dt){if(p.hold>0){p.hold-=dt;dx=dz=0}move4(p,dx,dz,speed,dt)};
const update12=update;update=function(dt){
 if(M&&M.fk)return freeKickStep(dt);
 const w=M&&M.wall;
 if(w){w.t-=dt;
  const k=w.k;
  if(k&&!w.done){
   if((w.wait-=dt)<0)k.z+=clamp(w.z-k.z,-6.5*dt,6.5*dt);
   if((ball.x+ball.vx*dt-k.x)*w.d>=0){w.done=true;
    const corner=Math.abs(ball.z)>2.2,save=(corner?.6:.95)-(w.pow>.7?.1:0)+(k.s?DIFF[opts.diff].keep:0)+(k.sty?k.sty.k:0);
    if(Math.abs(ball.z-k.z)<1.9&&ball.y<2.7){k.anim={k:'dive',t:.6,side:Math.sign((ball.z-k.z)*k.fx)||1};
     if(Math.random()<save){give(k);k.cd=1.2;say('¡Atajada de '+k.name+'!');crowd(.25)}}}
  }
  if(!ball.owner&&!w.blocked&&ball.y<2.15&&w.list.some(q=>dist(q,ball)<.6)){w.blocked=w.done=true;ball.vx*=-.25;ball.vz*=.4;ball.curve=0;sfxKick();say('¡En la barrera!')}
  else if(w.t<=0||ball.owner)M.wall=null}
 update12(dt);
};
const action6=action;action=function(a,pow){
 if(!M||!M.fk)return action6(a,pow);
 if(M.fk.p.s||paused)return;
 if(a=='shoot'||a=='curl'||a=='chip')takeFreeKick(pow||.2,a=='curl');else if(a=='pass'||a=='lob')takeFreeKick(0,false,true);
};
const render2=R.render.bind(R);R.render=(s,c)=>{const F=M&&M.fk;if(F){const p=F.p;c.position.set(p.x-p.fx*13,6,p.z-p.fz*13);c.lookAt(F.d*52,1,0)}render2(s,c)};
const start10=startMatch;startMatch=function(a,b,done){start10(a,b,done);M.fk=M.wall=null;aim.visible=false};
