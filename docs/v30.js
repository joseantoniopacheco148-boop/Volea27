// Gestos estilo FC Mobile y pases a tres dedos, con los mismos botones
const hint=document.createElement('div');hint.id='hint';document.body.appendChild(hint);
const dirOf=(dx,dy)=>Math.hypot(dx,dy)<35?'':Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):dy>0?'d':'u';
function swipe(id,names,down,up){
 const b=$(id);let g=null;
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);g={x:e.clientX,y:e.clientY,t:performance.now()};down()};
 b.onpointermove=e=>{if(g)hint.textContent=owns()?names[dirOf(e.clientX-g.x,e.clientY-g.y)]||'':''};
 b.onpointerup=b.onpointercancel=e=>{if(!g)return;hint.textContent='';up(dirOf(e.clientX-g.x,e.clientY-g.y),performance.now()-g.t,Math.sign(e.clientX-g.x)||1);g=null};
}
swipe('pass',{u:'Alto',d:'Pared',l:'Tres dedos',r:'Tres dedos'},()=>{},(dir,ms,side)=>{
 if(!owns())return action('pass');
 action(dir=='u'?'lob':dir=='d'?'pared':dir?'tres':ms>280?'lob':'pass',side)});
swipe('through',{u:'Hueco alto',l:'Tres dedos',r:'Tres dedos'},()=>{},(dir,ms,side)=>action(dir=='u'?'deep':dir=='l'||dir=='r'?'treshueco':ms>280?'deep':'through',side));
swipe('shoot',{d:'Colocado',u:'Vaselina',r:'Cañonazo',l:'Tres dedos'},()=>{if(M&&!M.pen&&!owns())action('slide');else input.charge=performance.now()},dir=>{
 if(!input.charge)return;const pow=Math.min(1,(performance.now()-input.charge)/900);input.charge=0;document.querySelector('#power i').style.width=0;
 action(M&&M.pen?'shoot':{d:'curl',u:'chip',r:'power',l:'tresshot'}[dir]||'shoot',pow)});

// tres dedos: el balón sale abierto y vuelve con efecto
function threeFingers(p,tx,tz,side,q){
 const x=tx-ball.x,z=tz-ball.z,far=Math.hypot(x,z)||1,ux=x/far,uz=z/far,T=clamp(far/21,.55,1.6);
 const v=far*.8/(1-Math.exp(-.8*T)),a=22/(T*T),nx=-uz*side,nz=ux*side;
 ball.to=null;ball.vx=ux*v+nx*a*T/2;ball.vz=uz*v+nz*a*T/2;ball.vy=2.2;
 ball.bend={x:-nx*a,z:-nz*a,t:T,q};q.run=T+.6;talk('¡A tres dedos!',true);
}
function power(p,pow){
 const d=p.s?-1:1,side=Math.abs(input.z)>.3?Math.sign(input.z):(Math.random()<.5?-1:1);
 const tz=side*2.4+(100-p.r)/100*9*(Math.random()-.5),x=d*52.5-p.x,z=tz-p.z,far=Math.hypot(x,z),speed=44+pow*12,T=far/speed*1.04;
 M.shots[p.s]++;kick(p,x,z,speed,(.9+pow*1.1-.45+9*T*T)/T);p.anim={k:'kick',t:.45};M.shake=1;crowd(.2);tone('triangle',100,30,.3,.8);talk('¡Cañonazo de '+p.name+'!',true);
}
const action7=action;action=function(a,arg){
 if(!M)return;
 if(M.corner||M.fk||M.train&&M.train.kind=='libre'){
  if(a=='power')a='shoot';if(a=='tresshot')a='curl';if(a=='tres'||a=='pared')a='pass';if(a=='treshueco')a='through';return action7(a,arg)}
 if(!['tres','treshueco','pared','power','tresshot'].includes(a))return action7(a,arg);
 const p=M.ctl;if(!p||!free()||ball.owner!=p)return;
 if(a=='power')return power(p,arg||.4);
 if(a=='tresshot'){effect(p,arg||.4,p.z>0?-1:1);return talk('¡A tres dedos!',true)}
 if(M.train)return;
 M.rec=null;
 if(a=='treshueco'){through(p);const q=M.rec,d=p.s?-1:1;if(q)threeFingers(p,clamp(q.x+d*10,-49,49),clamp(q.z*.85,-32,32),arg,q);return}
 pass(p);const q=M.rec;if(!q)return;
 if(a=='pared'){p.go=2.2;say('¡Pared!')}else threeFingers(p,q.x,q.z,arg,q);
};
const move6=move;move=function(p,dx,dz,speed,dt){
 if(p.go>0){p.go-=dt;if(p!=M.ctl){const d=p.s?-1:1;dx=p.x*d<44?d:0;dz=0;speed=10}}
 move6(p,dx,dz,speed,dt)};
const update13=update;update=function(dt){
 const b=ball.bend;
 if(b){if(ball.owner||M.wait>0)ball.bend=null;
  else{ball.vx+=b.x*dt;ball.vz+=b.z*dt;if((b.t-=dt)<.3){ball.to=b.q;ball.bend=null}}}
 update13(dt);
};
const kick1=kick;kick=function(p,dx,dz,speed,lift){ball.bend=null;kick1(p,dx,dz,speed,lift)};
