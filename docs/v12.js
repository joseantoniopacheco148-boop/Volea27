// 4 botones con gestos, cambios, repetición de goles y tutorial
for(const id of['skill','lob','deep','slide','curl','chip'])$(id).style.display='none';
function gesture(id,down,up){const b=$(id);let g=null;
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);g={y:e.clientY,x:e.clientX,t:performance.now()};down()};
 b.onpointerup=b.onpointercancel=e=>{if(g)up(performance.now()-g.t,e.clientY-g.y,e.clientX-g.x);g=null}}
const owns=()=>M&&M.ctl&&ball.owner==M.ctl;
gesture('pass',()=>{},ms=>action(owns()&&ms>280?'lob':'pass'));
gesture('through',()=>{},ms=>action(ms>280?'deep':'through'));
gesture('shoot',()=>{if(M&&!M.pen&&!owns())action('slide');else input.charge=performance.now()},(ms,dy)=>{
 if(!input.charge)return;const pow=Math.min(1,ms/900);input.charge=0;document.querySelector('#power i').style.width=0;
 action(M&&!M.pen&&dy<-40?'curl':M&&!M.pen&&dy>40?'chip':'shoot',pow)});
gesture('sprint',()=>input.sprint=true,(ms,dy,dx)=>{input.sprint=false;
 if(Math.hypot(dx,dy)<40||!owns()||!free())return;trick(M.ctl,dy<-40?'sombrero':pickTrick(M.ctl))});

// Cansancio y cambios automáticos (máximo 3 por equipo)
const move1=move;move=function(p,dx,dz,speed,dt){
 const run=M&&free()&&Math.hypot(dx,dz)>.1;if(run)p.tired=Math.min(1,(p.tired||0)+speed*dt/(M.dur*7));
 move1(p,dx,dz,speed*(1-(p.tired||0)*.12),dt)};
function substitute(){
 for(const s of[0,1]){
  if(M.subs[s]>=3)continue;
  const p=M.players.filter(q=>q.s==s&&!q.keeper&&q!=ball.owner&&q!=M.ctl).sort((a,b)=>(b.tired||0)-(a.tired||0))[0];
  if(!p||(p.tired||0)<.45)continue;
  const tm=M.teams[s],num=12+M.subs[s]++,out=p.name;scene.remove(p.g);p.name='Suplente '+num;p.tired=0;p.yellow=false;p.anim=null;
  p.g=makePlayer(s&&M.teams[1].c==M.teams[0].c?'#222222':tm.c,s?'#f4f4f4':'#141c33',p.name,num);
  say('Cambio: entra '+p.name+' por '+out);
 }
}
// Tutorial del primer partido
function tutorial(){
 paused=true;const d=document.createElement('div');d.id='tut';
 d.innerHTML='<h2>Cómo jugar</h2><p><b>Pase</b>: toca. Desliza ↑ alto, ↓ pared, ← → tres dedos.</p><p><b>Hueco</b>: toca. Desliza ↑ alto, ← → tres dedos.</p><p><b>Tiro</b>: mantén. Desliza ↓ colocado, ↑ vaselina, → cañonazo, ← tres dedos. Sin balón: barrida.</p><p><b>Sprint</b>: mantén para correr. Desliza para regatear (↑ sombrero).</p><button>Entendido</button>';
 document.body.appendChild(d);d.querySelector?d.querySelector('button').onclick=()=>{d.remove();paused=false;opts.tut=1;saveOpts()}:0;
}
const start2=startMatch;startMatch=function(a,b,done){start2(a,b,done);M.subs=[0,0];M.frames=[];M.rep=null;if(!opts.tut)tutorial()};

// Repetición de goles
const snap=()=>{
 const a=M.players,f=M.frames.length>=50?M.frames.shift():{d:new Float32Array(3+22*6)},d=f.d;f.ps=a;d[0]=ball.x;d[1]=ball.y;d[2]=ball.z;
 for(let i=0;i<a.length;i++){const p=a[i].g.position,r=a[i].g.rotation,k=3+i*6;d[k]=p.x;d[k+1]=p.y;d[k+2]=p.z;d[k+3]=r.x;d[k+4]=r.y;d[k+5]=r.z}
 return f};
function replayStep(dt){
 const r=M.rep;r.i+=dt*15;const f=r.frames[Math.floor(r.i)];
 if(!f){M.cele.p=r.scorer;M.rep=null;$('msg').textContent='';return}
 const d=f.d,at=r.at||(r.at={});if(!r.shown){r.shown=true;$('msg').textContent='REPETICIÓN'}
 ballMesh.position.set(d[0],d[1],d[2]);at.x=d[0];at.z=d[2];M.cele.p=at;
 for(let i=0;i<f.ps.length;i++){const g=f.ps[i].g,k=3+i*6;g.position.set(d[k],d[k+1],d[k+2]);g.rotation.set(d[k+3],d[k+4],d[k+5]);if(g.human&&g.visible)g.human.mixer.update(dt*.6)}
}
let sinceSub=0;
const update3=update;update=function(dt){
 if(M.rep)return replayStep(dt);
 update3(dt);if(!M||M.over||M.so)return;
 if(!M.cele){M.shown=false;if(!M.pen&&(M.odd=!M.odd)){M.frames.push(snap());if(M.frames.length>50)M.frames.shift()}}
 else if(!M.shown){M.frames.push(snap());if(M.cele.t<2){M.shown=true;M.rep={frames:M.frames.slice(),i:0,scorer:M.cele.p};M.frames=[]}}
 
 sinceSub+=dt;if(M.wait>0&&M.t>M.dur*.55&&sinceSub>8&&!M.pen){sinceSub=0;substitute()}
};
$('msg').onclick=null;
