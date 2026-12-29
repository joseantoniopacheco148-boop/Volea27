// ¡GOLAZO! en pantalla, sacudida, rugido del estadio y tiempo extra con cancha más grande
const banner=document.createElement('div');banner.id='golazo';banner.hidden=true;document.body.appendChild(banner);
function roar(){
 if(!ac||!opts.snd)return;const t=ac.currentTime;
 for(const [freq,vol] of [[500,1],[1100,.7],[220,.8]]){
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=.7;
  g.gain.setValueAtTime(.01,t);g.gain.exponentialRampToValueAtTime(vol,t+.35);g.gain.setValueAtTime(vol,t+1.8);g.gain.exponentialRampToValueAtTime(.001,t+4.5);
  s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t);s.stop(t+4.6)}
}
function golazo(name){
 banner.innerHTML=`<b>¡GOLAZO!</b><span>${name}</span>`;banner.hidden=false;clearTimeout(golazo.h);golazo.h=setTimeout(()=>banner.hidden=true,2600);
 const c=R.domElement;if(c.classList){c.classList.remove('quake');void c.offsetWidth;c.classList.add('quake')}
 roar();
}
let scored=false;
const start6=startMatch;startMatch=function(a,b,done){start6(a,b,done);banner.hidden=true;ballMesh.scale.setScalar(1);M.k=1;scored=false};
const move3=move;move=function(p,dx,dz,speed,dt){move3(p,dx,dz,speed*(M&&M.k||1),dt)};
const update8=update;update=function(dt){
 // empate al final: tiempo extra
 if(M&&!M.extra&&!M.over&&!M.so&&!M.pen&&!M.cele&&!M.rep&&M.t+dt>=M.dur&&M.goals[0]==M.goals[1]){
  M.extra=M.dur;M.dur+=opts.min*20;M.wait=2;say('¡Tiempo extra! La cancha se agranda');whistle(2);
 }
 update8(dt);if(!M)return;
 if(M.cele&&!scored)golazo(M.cele.p&&M.cele.p.name?M.cele.p.name:M.teams[M.cele.s].n);
 scored=!!M.cele;
 if(!M.extra)return;
 // jugadores y balón más pequeños y lentos en proporción = campo un 25 % más grande
 M.k+=(.8-M.k)*Math.min(1,dt*.8);
 for(const p of M.players){if(!p.base)p.base=p.g.scale.y;p.g.scale.set(M.k,M.k*p.base,M.k)}
 ballMesh.scale.setScalar(M.k);
 if(!M.so)put('score',`${M.teams[0].n}  ${M.goals[0]} - ${M.goals[1]}  ${M.teams[1].n}   TE ${90+Math.floor(Math.min(1,(M.t-M.extra)/(M.dur-M.extra))*30)}'`);
};
