// Barridas y regates
const free=()=>M&&!M.over&&!M.pen&&!M.so&&!M.cele&&M.wait<=0&&!paused;
const foes=(p,r)=>M.players.filter(q=>q.s!=p.s&&!q.keeper&&dist(p,q)<r);
function slide(p){
 if(p.slide>0||p.fallen>0||p.cd>0||p.keeper||ball.owner==p)return;
 let x=ball.x-p.x,z=ball.z-p.z;if(Math.hypot(x,z)>6){x=p.fx;z=p.fz}
 const l=Math.hypot(x,z)||1;p.fx=p.sx=x/l;p.fz=p.sz=z/l;p.slide=.55;p.hit=false;p.cd=1.3;p.anim={k:'slide',t:.6};tone('sawtooth',220,70,.3,.12);
}
function touch(p){
 const o=ball.owner;if(p.hit||(o&&(o.s==p.s||o.keeper||o.evade>0)))return;
 if(dist(p,ball)<1.7&&ball.y<1.2){p.hit=true;
  const behind=o&&p.sx*o.fx+p.sz*o.fz>.6;
  if(behind&&Math.random()<.65)return foul(p,o);
  if(o){o.fallen=.8;o.cd=1;talk('¡Qué barrida de '+p.name+'!')}
  ball.owner=null;M.last=p;ball.vx=p.sx*11;ball.vz=p.sz*11;ball.vy=1;p.cd=.6;sfxKick();
 }else if(o&&dist(p,o)<1.1){p.hit=true;foul(p,o)}
}
const NAMES={bici:'Bicicleta',ruleta:'Ruleta',croqueta:'Croqueta',sombrero:'¡Sombrero!'};
function trick(p,k){
 if(p.trick||p.cd>0||p.fallen>0)return;
 p.trick={k,t:0,dur:k=='ruleta'?.6:.5,side:(input.z*p.fx-input.x*p.fz)>0?-1:1};p.evade=.75;p.boost=.85;p.cd=1.1;
 if(k=='sombrero'){kick(p,p.fx,p.fz,9,8.5);p.cd=.55;p.run=1.6;p.trick.dur=.4}
 if(!p.s)say(NAMES[k]+' de '+p.name);
 for(const q of foes(p,3.2))if(Math.random()<.6)q.fallen=.45;
}
function pickTrick(p){
 const l=Math.hypot(input.x,input.z),f=l>.3?(input.x*p.fx+input.z*p.fz)/l:1;
 return input.sprint?'sombrero':l<.3||f>.7?'bici':f<-.5?'ruleta':'croqueta';
}
const move0=move;move=function(p,dx,dz,speed,dt){
 p.evade-=dt;
 if(p.fallen>0){p.fallen-=dt;move0(p,0,0,0,dt);p.g.rotation.x=-1.35;p.g.position.y=.3;return}
 if(p.slide>0){p.slide-=dt;const v=5+p.slide*18;p.x=clamp(p.x+p.sx*v*dt,-53,53);p.z=clamp(p.z+p.sz*v*dt,-35,35);p.fx=p.sx;p.fz=p.sz;move0(p,0,0,0,dt);touch(p);return}
 const t=p.trick;
 if(t&&t.k=='croqueta'){p.x+=-p.fz*t.side*7*dt;p.z+=p.fx*t.side*7*dt}
 move0(p,dx,dz,speed,dt);
 if(!t)return;t.t+=dt;const u=t.t/t.dur,h=p.g.human;
 if(t.k=='ruleta')p.g.rotation.y+=u*Math.PI*2;
 if(t.k=='croqueta')p.g.rotation.z=Math.sin(u*Math.PI)*-.3*t.side;
 if(t.k=='bici'){const s=Math.sin(u*Math.PI*4),legs=h?[h.bone.LeftUpLeg,h.bone.RightUpLeg]:p.g.limbs;legs[0].rotation.z+=Math.max(0,s)*.8;legs[1].rotation.z-=Math.max(0,-s)*.8;p.g.position.y=Math.abs(s)*.12}
 if(u>=1)p.trick=null;
};
const action1=action;action=function(a,pow){
 const p=M&&M.ctl;
 if(p&&free()){
  if(ball.owner==p){if(a=='skill')return trick(p,pickTrick(p));if(a=='slide')return}
  else if(a=='shoot'||a=='skill'||a=='slide')return slide(p);
 }
 if(a!='slide')action1(a,pow);
};
const update1=update;update=function(dt){
 update1(dt);if(!M||!free())return;
 const o=ball.owner;
 if(o&&!o.keeper){
  const t=o.trick;
  if(t&&t.k=='bici'){const a=t.t*25;ballMesh.position.set(o.x+o.fx*.9-o.fz*Math.sin(a)*.5,.45,o.z+o.fz*.9+o.fx*Math.sin(a)*.5)}
  if(o!=M.ctl&&o.cd<=0&&foes(o,3).length&&Math.random()<dt*1.5)trick(o,['bici','croqueta','ruleta'][Math.random()*3|0]);
  for(const q of foes(o,3.4))if(q!=M.ctl&&dist(q,o)>1.8&&q.cd<=0&&Math.random()<dt*.35*(q.s?DIFF[opts.diff].tackle:.6))slide(q);
 }
};
{const b=document.createElement('button');b.id='slide';b.textContent='Barrida';$('btns').append(b);b.onpointerdown=()=>action('slide');KEYS.h='slide'}
