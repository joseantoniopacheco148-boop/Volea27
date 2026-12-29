// Efectos, regates rápidos, clima, 2v2/3v3, vestuario, vibración y afición
var small=null,nextSmall=null;
for(const [k,v] of [['coins',0],['cele',0],['kit',0],['owned',['c0','k0']]])if(opts[k]==null)opts[k]=v;
const CELES=['Brazos arriba','Avioneta','Voltereta','Baile','De rodillas'],KITS=[['Original',null],['Dorado','#e0b020'],['Negro','#111418'],['Neón','#39ff6a'],['Rosa','#ff3fa4']];
const buzz=ms=>{if(typeof navigator!='undefined'&&navigator.vibrate)navigator.vibrate(ms)};

// Regate: botón + palanca, rápido y encadenable
$('skill').style.display='';
$('skill').onpointerdown=()=>{if(owns()&&free())trick(M.ctl,input.sprint?'sombrero':pickTrick(M.ctl))};
const trick0=trick;trick=function(p,k){if(p.cd<.85)p.cd=0;trick0(p,k);if(p.trick&&!p.s){p.trick.dur*=.7;p.cd=.45}};

// Efecto: desliza Tiro hacia un lado
let trailT=0;
const trail=Array.from({length:14},()=>mesh(new THREE.SphereGeometry(.22,6,5),new THREE.MeshBasicMaterial({color:0xffb020,transparent:true,opacity:.55,depthWrite:false})));
trail.forEach(m=>m.visible=false);
const up0=$('shoot').onpointerup;let sx=0;
const dn0=$('shoot').onpointerdown;$('shoot').onpointerdown=e=>{sx=e.clientX;dn0(e)};
$('shoot').onpointerup=$('shoot').onpointercancel=e=>{
 const dx=e.clientX-sx;
 if(Math.abs(dx)>45&&input.charge&&owns()&&free()){const p=M.ctl,pow=Math.min(1,(performance.now()-input.charge)/900);input.charge=0;document.querySelector('#power i').style.width=0;effect(p,pow,Math.sign(dx))}
 up0(e);
};
function effect(p,pow,dir){
 const d=p.s?-1:1,x=d*52.5-p.x,z=(Math.abs(input.z)>.3?Math.sign(input.z)*2.8:0)-p.z,far=Math.hypot(x,z),speed=30+pow*14,T=far/speed*1.05,a=dir*d*13;
 M.shots[p.s]++;kick(p,x,z-a*T*T/2,far/T*1.08,(1+9*T*T)/T);ball.curve=a;trailT=1.4;M.shake=.4;talk('¡La coloca con efecto!',true);
}

// Vestuario desbloqueable
function shop(){
 const item=(id,name,cost,key,val)=>[`${opts[key]==val?'✔ ':''}${name}${opts.owned.includes(id)?'':' · '+cost+' monedas'}`,()=>{
  if(!opts.owned.includes(id)){if(opts.coins<cost)return;opts.coins-=cost;opts.owned.push(id)}opts[key]=val;saveOpts();shop()}];
 screen(`Vestuario · ${opts.coins} monedas`,'<p>Ganas monedas al terminar partidos. Primero celebraciones, después uniformes.</p>',[
  ...CELES.map((n,i)=>item('c'+i,n,i*150,'cele',i)),...KITS.map(([n],i)=>item('k'+i,'Uniforme '+n,i*200,'kit',i)),['Volver',home]]);
}
const summary0=summary;summary=function(){const[f,a]=M.goals;opts.coins+=50+f*20+(f>a?100:0);saveOpts();summary0()};

// Partidos 2v2 y 3v3 (cada equipo con portero)
function mini(list,label){pick(label,LIGA(),t=>{const r=shuffle(LIGA().filter(x=>x!==t))[0],go=()=>{nextSmall=list;play(t,r,g=>screen(`${g[0]} - ${g[1]}`,'',[['Revancha',go],['Menú',home]]))};go()})}
const home1=home;home=function(){home1();for(const[label,fn]of[['2 vs 2',()=>mini([0,6,9],'2 vs 2')],['3 vs 3',()=>mini([0,6,9,10],'3 vs 3')],['Vestuario',shop]]){const b=document.createElement('button');b.textContent=label;b.onclick=fn;menu.lastChild.append(b)}};

// Clima
const start5=startMatch;startMatch=function(a,b,done){
 small=nextSmall;nextSmall=null;
 if(opts.kit)a={...a,c:KITS[opts.kit][1]};
 start5(a,b,done);
 const s=opts.sky;rain.visible=s>1;rain.material.color.set(s==3?0xffffff:0xaaccff);rain.material.size=s==3?.55:.25;
 for(const m of[lowMat,highMat])m.color.set(s==3?0xd5e6f5:0xffffff);
 if(s>2)sun.intensity=s==3?.7:.35;
};

// Afición que salta y vibra (en la tarjeta gráfica, sin coste en el juego)
const crowdU={t:{value:0},hype:{value:0}};
for(const m of fans.children){m.material.onBeforeCompile=sh=>{sh.uniforms.ct=crowdU.t;sh.uniforms.hype=crowdU.hype;
 sh.vertexShader='uniform float ct;uniform float hype;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=hype*abs(sin(ct*9.+instanceMatrix[3][0]*1.7+instanceMatrix[3][2]));')};m.material.needsUpdate=true}

let wasCele=false,flash=0;
const update7=update;update=function(dt){
 update7(dt);if(!M)return;crowdU.t.value+=dt;
 const c=M.cele;crowdU.hype.value=c?.9:Math.abs(ball.x)>35?.25:.05;
 if(c&&!wasCele){M.shake=1.1;buzz(400)}wasCele=!!c;
 for(const p of M.players)if(p.slide>.5){M.shake=Math.max(M.shake||0,.25)}
 if(c&&!M.rep&&c.p&&c.s==0&&opts.cele){const g=c.p.g,k=crowdU.t.value,h=g.human;
  if(opts.cele==1&&h){h.bone.LeftArm.rotation.set(0,0,0);h.bone.RightArm.rotation.set(0,0,0);g.rotation.z=Math.sin(k*4)*.3}
  if(opts.cele==2){const u=(k*.9)%1;g.rotation.x=u*Math.PI*2;g.position.y=Math.sin(u*Math.PI)*2.5}
  if(opts.cele==3){g.rotation.y=k*7;g.position.y=Math.abs(Math.sin(k*10))*.5}
  if(opts.cele==4){g.position.y=-.65;g.rotation.x=-.25}}
 if(opts.sky==4){flash-=dt;if(Math.random()<dt*.15){flash=.15;tone('sawtooth',90,30,1.2,.35)}scene.background.set(flash>0?0x8a93b0:0x1a1f2e)}
 trailT-=dt;if(ball.owner)trailT=0;
 if(trailT>0){for(let i=13;i>0;i--)trail[i].position.copy(trail[i-1].position);trail[0].position.set(ball.x,ball.y,ball.z)}
 trail.forEach((m,i)=>{if(trailT<=0)m.position.set(ball.x,-5,ball.z);m.visible=trailT>0;m.scale.setScalar(1-i/16)});
};
home();
