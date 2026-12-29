// Portero que se queda bajo palos y se estira; botones de defensa; flechas de pase y tiro
const think2=think;think=function(p,chasers,dt){
 if(p.keeper&&ball.owner!=p)return keeperThink(p,dt);
 if(M.press&&p==M.presser){const o=ball.owner||ball;return move(p,o.x-p.x,o.z-p.z,10.5,dt)}
 think2(p,chasers,dt);
};
function keeperThink(k,dt){
 const d=k.s?-1:1,goal=-d*52,o=ball.owner,line=goal+d*1.4;
 let tx=line,tz=clamp(ball.z*.32,-3,3),speed=6;
 // mano a mano: sale solo un poco
 if(o&&o.s!=k.s&&Math.hypot(o.x-goal,o.z)<11)tx=goal+d*3.2;
 const S=k.shot;
 if(S){S.t+=dt;tx=k.x;if(S.t>S.delay){tz=clamp(S.z,-4.2,4.2);speed=10;if(!S.dived&&Math.abs(tz-k.z)>1){S.dived=true;k.anim={k:'dive',t:.6,side:Math.sign((tz-k.z)*(k.fx||d))||1}}}else tz=k.z}
 const x=tx-k.x,z=tz-k.z,l=Math.hypot(x,z),m=Math.min(1,l*2.5);
 k.ux=l>.05?x/l*m:0;k.uz=l>.05?z/l*m:0;move(k,k.ux,k.uz,speed,dt);
 if(!S){k.fx=d;k.fz=clamp((ball.z-k.z)*.03,-.6,.6)}
}
function keepers(dt){
 if(M.pen||M.so||M.wall||M.cele||M.wait>0)return M.players.forEach(p=>p.shot=null);
 for(const k of M.players){if(!k.keeper)continue;
  const d=k.s?-1:1,goal=-d*52,toward=!ball.owner&&ball.vx*d<-12&&Math.abs(ball.x-goal)<38;
  const t=toward?(goal-ball.x)/ball.vx:0,z=ball.z+ball.vz*t;
  if(!k.shot){if(toward&&Math.abs(z)<4.6&&(ball.x-k.x)*d>0)k.shot={t:0,delay:clamp(.2-(k.r-84)*.006,.08,.3),z};else continue}
  const S=k.shot;if(!toward){k.shot=null;continue}
  S.z=ball.z+ball.vz*((k.x-ball.x)/ball.vx);k.cd=Math.max(k.cd,.12);
  if((ball.x+ball.vx*dt-k.x)*d<=0){ // el balón llega al portero
   const gap=Math.abs(S.z-k.z),speed=Math.hypot(ball.vx,ball.vz);
   let save=.97-Math.max(0,speed-30)*.011-(Math.abs(z)>2.5?.2:0)-(gap>1.4?.15:0)+(k.r-84)/100+(k.s?DIFF[opts.diff].keep:0)+(k.sty?k.sty.k:0);
   k.shot=null;k.cd=.5;
   if(gap<2.5&&ball.y<2.8&&Math.random()<save){
    say('¡Atajada de '+k.name+'!');crowd(.25);sfxKick();
    if(speed<34||Math.random()<.65){give(k);k.cd=1.2}
    else{ball.vx*=-.3;ball.vz=(Math.sign(S.z-k.z)||1)*(7+Math.random()*5);ball.vy=4;ball.curve=0;ball.bend=null}
   }
  }
 }
}
// entrada de pie
function tackle(p){
 if(p.cd>0||p.fallen>0||p.keeper)return;
 const o=ball.owner;p.cd=.7;p.boost=.2;p.anim={k:'kick',t:.3};
 if(!o||o.s==p.s||o.keeper||o.evade>0||dist(p,o)>2.6)return;
 const chance=.68*(p.sty?p.sty.f:1)/(o.sty?o.sty.d:1),behind=(o.x-p.x)*o.fx+(o.z-p.z)*o.fz>0&&dist(p,o)>1.2;
 if(Math.random()<chance){give(p);o.cd=.8;sfxKick();talk('¡Buen robo de '+p.name+'!',true)}
 else if(behind&&Math.random()<.25)foul(p,o);
}
const action8=action;action=function(a,arg){
 if(a!='tackle')return action8(a,arg);
 if(M&&free()&&M.ctl&&ball.owner!=M.ctl)tackle(M.ctl);
};
// Defensa: Quitar (toque = entrada, deslizar o mantener = barrida), Presión y Cambiar
swipe('shoot',{d:'Colocado',u:'Vaselina',r:'Cañonazo',l:'Tres dedos'},()=>{M.aiming='shoot';if(!M.pen&&owns())input.charge=performance.now();else if(M.pen)input.charge=performance.now()},(dir,ms)=>{
 M.aiming=null;
 if(input.charge){const pow=Math.min(1,(performance.now()-input.charge)/900);input.charge=0;document.querySelector('#power i').style.width=0;
  return action(M.pen?'shoot':{d:'curl',u:'chip',r:'power',l:'tresshot'}[dir]||'shoot',pow)}
 action(dir||ms>300?'slide':'tackle')});
for(const [id,names] of [['pass',null],['through',null]]){
 const b=$(id),down=b.onpointerdown,up=b.onpointerup;
 b.onpointerdown=e=>{down(e);M.aiming=id;if(id=='through'&&!owns()){const o=ball.owner||ball;M.press=true;
  M.presser=M.players.filter(p=>!p.s&&p!=M.ctl&&!p.keeper).sort((x,y)=>dist(x,o)-dist(y,o))[0]}};
 b.onpointerup=b.onpointercancel=e=>{M.aiming=null;if(M.press){M.press=false;hint.textContent='';return}up(e)};
}
// flecha en el césped hacia donde irá el pase o el tiro
const arrow=(()=>{const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.22,.8,0,-.22,.8,0,.22, 0,0,-.22,.8,0,.22,0,0,.22, .78,0,-.75,1,0,0,.78,0,.75],3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffe23e,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;scene.add(m);return m})();
const mark=mesh(new THREE.RingGeometry(1.1,1.45,24),new THREE.MeshBasicMaterial({color:0xffe23e,side:THREE.DoubleSide}));mark.rotation.x=-Math.PI/2;mark.visible=false;
function passTarget(p,through){
 const d=p.s?-1:1;let best,bs=-1e9;
 for(const q of M.players){if(q.s!=p.s||q==p||through&&q.keeper)continue;
  const far=dist(p,q)||1,open=Math.min(10,...M.players.filter(o=>o.s!=p.s).map(o=>dist(o,q)));
  const sc=through?q.x*d+open*2-Math.abs(far-22)*.6:((q.x-p.x)*p.fx+(q.z-p.z)*p.fz)/far*30+open*2-Math.abs(far-16);
  if(sc>bs){bs=sc;best=q}}
 return best&&{q:best,x:through?clamp(best.x+d*10,-49,49):best.x,z:through?clamp(best.z*.85,-32,32):best.z};
}
function arrows(){
 const p=M.ctl,show=p&&ball.owner==p&&free();let t=null,color=0xffe23e;
 if(show){
  if(M.aiming=='shoot'){t={x:p.s?-52:52,z:Math.abs(input.z)>.3?input.z*3.2:0};color=0xff3b30}
  else{const th=M.aiming=='through';t=passTarget(p,th);if(th)color=0x38e8ff}}
 arrow.visible=!!t;mark.visible=!!(t&&t.q);if(!t)return;
 const x=t.x-p.x,z=t.z-p.z;arrow.position.set(p.x,.08,p.z);arrow.rotation.y=-Math.atan2(z,x);arrow.scale.x=Math.max(2,Math.hypot(x,z)-1);
 arrow.material.color.set(color);mark.material.color.set(color);if(t.q)mark.position.set(t.q.x,.07,t.q.z);
}
const update14=update;update=function(dt){
 if(M&&!M.train&&!M.corner&&!M.fk&&!M.rep)keepers(dt);
 update14(dt);if(!M)return;arrows();
 const has=!!owns();if(M.has!==has){M.has=has;
  $('through').style.visibility='';$('pass').textContent=has?'Pase':'Cambiar';$('through').textContent=has?'Hueco':'Presión';$('shoot').textContent=has?'Tiro':'Quitar';$('sprint').textContent=has?'Sprint':'Correr'}
};
