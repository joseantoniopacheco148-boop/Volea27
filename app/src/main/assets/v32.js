// Ambiente grabado, árbitro y flashes; menús con tarjetas
const clipA=n=>{if(typeof Audio=='undefined')return null;return new Audio('amb/'+n+'.mp3')};
const bed=clipA('ambiente'),fx={gol:clipA('gol'),uy:clipA('uy'),aplauso:clipA('aplauso')};if(bed)bed.loop=true;
const quiet=r=>{if(r&&r.catch)r.catch(()=>{})};
function fan(n,v){const a=fx[n];if(!a||!opts.snd)return;a.currentTime=0;a.volume=v;quiet(a.play())}
crowd=function(v){if(!bed)return;if(!v||!opts.snd){bed.pause();return}bed.volume=Math.min(1,.3+v*2.5);if(bed.paused!==false)quiet(bed.play())};
roar=()=>fan('gol',1);
const say1=say;say=function(t){say1(t);if(/Atajada|Fuera|barrera/.test(t))fan('uy',.8);else if(/Córner|Comienza|Final|Tiempo extra/.test(t))fan('aplauso',.7)};
const screen0=screen;screen=function(...args){crowd(0);screen0(...args)};
// árbitro y jueces de línea
let staff=[];
const flashes=(()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(120);g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.3}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
const start12=startMatch;startMatch=function(a,b,done){
 start12(a,b,done);staff.forEach(s=>scene.remove(s.g));
 staff=[[0,8],[-20,-35.6],[20,35.6]].map(([x,z],i)=>{const g=makePlayer('#ffe600','#101010','Juez'+i,2);g.traverse(o=>{if(o.geometry&&o.geometry.type=='PlaneGeometry')o.visible=false});return{x,z,fx:1,fz:0,phase:0,i:6,r:80,cd:0,g}});
};
const update15=update;update=function(dt){
 update15(dt);if(!M)return;
 staff.forEach((s,i)=>{const tx=i==0?ball.x-7:clamp(ball.x,i==1?-50:0,i==1?0:50),tz=i==0?ball.z+(ball.z>0?-9:9):s.z;
  const x=tx-s.x,z=tz-s.z,far=Math.hypot(x,z),m=far>1.5?Math.min(1,far/6):0;move(s,x/(far||1)*m,z/(far||1)*m,7.5,dt);
  if(!m){const l=Math.hypot(ball.x-s.x,ball.z-s.z)||1;s.fx=(ball.x-s.x)/l;s.fz=(ball.z-s.z)/l}});
 flashes.visible=!!M.cele;
 if(M.cele){const p=flashes.geometry.attributes.position;for(let n=0;n<6;n++){const i=Math.random()*40|0;p.setXYZ(i,Math.random()*110-55,2+Math.random()*12,-41-Math.random()*16)}p.needsUpdate=true}
};
// menús
const TILES=[[/rápido/,'⚽','Juega ya','a'],[/Carrera/,'🏆','Ficha y sé campeón','b'],[/Mundial/,'🌍','16 selecciones','c'],[/Continuar/,'▶️','Sigue donde quedaste','e'],[/Campeones/,'⭐','Eliminatorias','d'],[/Ligas/,'📊','Temporada completa','e'],[/ vs /,'🤝','Partido corto','f'],[/tiros libres/,'🎯','Entrenamiento','g'],[/penales/,'🥅','Entrenamiento','g'],[/regates/,'🪄','Entrenamiento','g'],[/Vestuario/,'👕','Premios','h'],[/Goleadores/,'👟','Tu tabla','h'],[/Ajustes/,'⚙️','Dificultad y más','h']];
const home4=home;home=function(){
 home4();const grid=menu.lastChild;grid.className='tiles';
 [...(grid.children||[])].forEach(b=>{const label=b.textContent.replace(/ \(.*\)/,''),i=TILES.findIndex(t=>t[0].test(label));if(i<0)return;const[,icon,desc,k]=TILES[i];
  b.className='tile t-'+k;b.style.order=i;b.innerHTML=`<i>${icon}</i><b>${label}</b><small>${desc}</small>`});
};
pick=function(title,list,fn){
 screen(title,'<p>Elige tu equipo</p>',[...list.map(t=>[t.n,()=>fn(t)]),['Volver',home]]);
 const grid=menu.lastChild;grid.className='teams';
 [...(grid.children||[])].forEach((b,i)=>{const t=list[i];if(!t)return;b.className='team';
  b.innerHTML=`<i style="background:linear-gradient(115deg,${t.c} 50%,${STRIPES[t.c]||'#141c3a'} 50%)">${t.n.split(' ').map(w=>w[0]).join('').slice(0,3)}</i><b>${t.n}</b><small>${'★'.repeat(clamp(Math.round((t.r-68)/4.5),1,5))} ${t.r}</small>`});
};
home();
