const menu=$('menu');
function screen(title,html,buttons){
 menu.hidden=false;$('hud').hidden=true;
 menu.innerHTML=`<h1>${title}</h1>${html}<div></div>`;
 menu.scrollTop=0;
 for(const [label,fn] of buttons){const b=document.createElement('button');b.textContent=label;b.onclick=fn;menu.lastChild.append(b)}
 if(html.startsWith('<table'))menu.insertBefore(menu.lastChild,menu.children[1]);
}
function play(a,b,done){initSound();menu.hidden=true;$('hud').hidden=false;startMatch(a,b,done)}
const resume=()=>{menu.hidden=true;$('hud').hidden=false;paused=false;initSound()};
$('quit').onclick=()=>{paused=true;input.x=input.z=0;input.sprint=false;input.charge=0;crowd(0);screen('Pausa',`<p>${M.goals[0]} - ${M.goals[1]}</p>`,[['Reanudar',resume],['Abandonar partido',()=>{M.players.forEach(p=>scene.remove(p.g));M=null;home()}]])};
function summary(){const t=M.poss[0]+M.poss[1]||1,a=Math.round(M.poss[0]/t*100),done=M.done,g=M.goals;
 screen(`Final ${g[0]} - ${g[1]}`,`<p>Posesión: ${a}% - ${100-a}%</p><p>Tiros: ${M.shots[0]} - ${M.shots[1]}</p><p>Faltas: ${M.fouls[0]} - ${M.fouls[1]}. Tarjetas: ${M.cards[0]} - ${M.cards[1]}</p><p>Dificultad: ${DIFF[opts.diff].n}</p>`,[['Continuar',()=>done(g)]])}
function settings(){
 const row=(label,key,vals,names)=>[`${label}: ${names[vals.indexOf(opts[key])]}`,()=>{opts[key]=vals[(vals.indexOf(opts[key])+1)%vals.length];saveOpts();settings()}];
 screen('Ajustes','<p>Toca una opción para cambiarla</p>',[
  row('Dificultad','diff',[0,1,2,3],DIFF.map(d=>d.n)),row('Duración','min',[2,3,5,8],['2 min','3 min','5 min','8 min']),
  row('Cámara','cam',[0,1,2],['TV','Cercana','Aérea']),row('Clima','sky',[0,1,2],['Noche','Día','Lluvia']),row('Gráficos','gfx',[0,1],['Altos','Bajos']),row('Sonido','snd',[1,0],['Sí','No']),['Volver',home]]);
}
const load=()=>{try{return JSON.parse(localStorage.getItem('torneo2'))}catch(e){return null}};
const save=c=>{try{localStorage.setItem('torneo2',JSON.stringify(c))}catch(e){}};
const shuffle=a=>[...a].sort(()=>Math.random()-.5);
const clubs=()=>Object.values(LEAGUES).flat();
let pick=(title,list,fn)=>screen(title,'<p>Elige tu equipo</p>',[...list.map(t=>[`${t.n}  ${t.r}`,()=>fn(t)]),['Volver',home]]);

function home(){
 const c=load();
 screen('VOLEA 27','',[
  [`Ajustes (dificultad: ${DIFF[opts.diff].n})`,settings],
  ['Partido rápido',()=>pick('Partido rápido',[...clubs(),...NATIONS],t=>{const pool=NATIONS.includes(t)?NATIONS:clubs();const r=shuffle(pool.filter(x=>x!==t))[0];
    const go=()=>play(t,r,g=>screen(`${g[0]} - ${g[1]}`,`<p>${t.n} contra ${r.n}</p>`,[['Revancha',go],['Menú',home]]));go()})],
  ['Ligas',()=>screen('Ligas','',[...Object.keys(LEAGUES).map(n=>[n,()=>pick(n,LEAGUES[n],t=>league(n,t))]),['Volver',home]])],
  ['Copa de Campeones',()=>pick('Copa de Campeones',shuffle(clubs()).slice(0,8),t=>cup('Copa de Campeones',t,clubs()))],
  ['Copa Mundial',()=>mundial()],
  ...(c?[['Continuar: '+c.name,()=>show(c)]]:[])
 ]);
}
function league(name,me){
 let ids=[me,...shuffle(LEAGUES[name].filter(t=>t!==me))];const rounds=[];
 for(let r=0;r<ids.length-1;r++){rounds.push(Array.from({length:ids.length/2},(_,i)=>[ids[i].n,ids[ids.length-1-i].n]));ids.splice(1,0,ids.pop())}
 show({type:'liga',name,me:me.n,round:0,rounds,table:ids.map(t=>({n:t.n,pj:0,pts:0,dg:0}))});
}
function cup(name,me,pool){show({type:'copa',name,me:me.n,alive:shuffle([me,...shuffle(pool.filter(t=>t.n!=me.n)).slice(0,7)]).map(t=>t.n)})}
const team=n=>[...clubs(),...NATIONS].find(t=>t.n==n);
const sim=(a,b)=>[a,b].map((t,i)=>{const o=team(i?a:b);return Math.max(0,Math.floor(Math.random()*3+(team(t).r-o.r)/10+Math.random()))});

function show(c){
 save(c);
 if(c.type=='liga'){
  const tb=[...c.table].sort((a,b)=>b.pts-a.pts||b.dg-a.dg);
  const html='<table><tr><th>Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr>'+tb.map(r=>`<tr><td>${r.n==c.me?'▶ ':''}${r.n}</td><td>${r.pj}</td><td>${r.dg}</td><td>${r.pts}</td></tr>`).join('')+'</table>';
  if(c.round>=c.rounds.length)return screen(tb[0].n==c.me?'¡Campeón!':'Fin de liga',html,[['Menú',()=>{save(null);home()}]]);
  const games=c.rounds[c.round],mine=games.find(g=>g.includes(c.me)),rival=mine.find(n=>n!=c.me);
  screen(`${c.name}, jornada ${c.round+1}`,html,[['Jugar contra '+rival,()=>play(team(c.me),team(rival),score=>{
   for(const g of games){const [a,b]=g,s=g===mine?(a==c.me?score:[score[1],score[0]]):sim(a,b);
    [a,b].forEach((n,i)=>{const r=c.table.find(x=>x.n==n),d=s[i]-s[1-i];r.pj++;r.dg+=d;r.pts+=d>0?3:d?0:1})}
   c.round++;show(c);
  })],['Menú',home]]);
 }else{
  if(c.alive.length==1)return screen('¡Campeón!',`<p>${c.me} gana la ${c.name}</p>`,[['Menú',()=>{save(null);home()}]]);
  const i=c.alive.indexOf(c.me),rival=c.alive[i^1],stage={8:'Cuartos',4:'Semifinal',2:'Final'}[c.alive.length];
  screen(`${c.name}: ${stage}`,`<p>${c.me} contra ${rival}</p>`,[['Jugar',()=>play(team(c.me),team(rival),s=>{
   const finish=won=>{
   if(!won){save(null);return screen('Eliminado',`<p>${s[0]} - ${s[1]}${s[0]==s[1]?', perdiste en penales':''}</p>`,[['Menú',home]])}
   const next=[];for(let k=0;k<c.alive.length;k+=2){const a=c.alive[k],b=c.alive[k+1];if(a==c.me||b==c.me)next.push(c.me);else{const r=sim(a,b);next.push(r[0]>=r[1]?a:b)}}
   c.alive=next;show(c);
   };
   if(s[0]==s[1])shootout(team(c.me),team(rival),finish);else finish(s[0]>s[1]);
  })],['Menú',home]]);
 }
}
home();
