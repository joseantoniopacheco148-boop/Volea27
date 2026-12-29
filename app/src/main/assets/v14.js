// Modo Carrera: temporada de liga, monedas y fichajes
const POS=['POR','LI','DFC','DFC','LD','MC','MC','MC','EI','DC','ED'];
const LIGA=()=>LEAGUES['LaLiga 26-27'];
const hash=s=>{let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h};
const rate=(t,name)=>t.r-3+hash(name)%8;
const price=r=>Math.max(100,Math.round((r-68)**2*4/10)*10);
const getC=()=>{try{return JSON.parse(localStorage.getItem('carrera'))}catch(e){return null}};
const putC=c=>{try{localStorage.setItem('carrera',JSON.stringify(c))}catch(e){}};
function newSeason(c){
 let ids=shuffle(LIGA().map(t=>t.n));c.rounds=[];c.round=0;c.offers=null;
 for(let r=0;r<ids.length-1;r++){c.rounds.push(Array.from({length:ids.length/2},(_,i)=>[ids[i],ids[ids.length-1-i]]));ids.splice(1,0,ids.pop())}
 c.table=ids.map(n=>({n,pj:0,pts:0,dg:0}));
}
function careerStart(t){const c={me:t.n,season:1,coins:800,squad:t.p.map(n=>({n,r:rate(t,n)}))};newSeason(c);careerHub(c)}
const mean=c=>Math.round(c.squad.reduce((a,p)=>a+p.r,0)/11);
function sideOf(c,name){
 const t=team(name);
 if(name==c.me)return{...t,r:mean(c),p:c.squad.map(p=>p.n),pr:c.squad.map(p=>p.r)};
 const mine=new Set(c.squad.map(p=>p.n)),p=t.p.map((n,i)=>mine.has(n)?'Canterano '+(i+1):n);
 return{...t,p,pr:p.map(n=>rate(t,n))};
}
function playRound(c,sim_){
 const games=c.rounds[c.round],mine=games.find(g=>g.includes(c.me));
 const done=score=>{
  for(const g of games){const[a,b]=g;let s;
   if(g===mine)s=a==c.me?score:[score[1],score[0]];else s=sim(a,b);
   [a,b].forEach((n,i)=>{const r=c.table.find(x=>x.n==n),d=s[i]-s[1-i];r.pj++;r.dg+=d;r.pts+=d>0?3:d?0:1})}
  const[f,a]=score,prize=(f>a?200:f==a?80:30)+f*20;c.coins+=prize;c.round++;c.offers=null;putC(c);
  screen(`${f} - ${a}`,`<p>Ganaste ${prize} monedas. Tienes ${c.coins}.</p>`,[['Continuar',()=>careerHub(c)]]);
 };
 const rival=mine.find(n=>n!=c.me);
 if(!sim_)return play(sideOf(c,c.me),sideOf(c,rival),done);
 const k=(mean(c)-team(rival).r)/10;done([k,-k].map(d=>Math.max(0,Math.floor(Math.random()*3+d+Math.random()))));
}
function careerHub(c){
 putC(c);
 const tb=[...c.table].sort((a,b)=>b.pts-a.pts||b.dg-a.dg),place=tb.findIndex(r=>r.n==c.me)+1;
 const html='<table><tr><th>#</th><th>Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr>'+tb.map((r,i)=>`<tr><td>${i+1}</td><td>${r.n==c.me?'▶ ':''}${r.n}</td><td>${r.pj}</td><td>${r.dg}</td><td>${r.pts}</td></tr>`).join('')+'</table>';
 const title=`Temporada ${c.season} · ${c.coins} monedas · Media ${mean(c)}`;
 if(c.round>=c.rounds.length){const bonus=(21-place)*100;
  return screen(place==1?'¡Campeón!':`Terminaste ${place}º`,html,[[`Nueva temporada (+${bonus})`,()=>{c.coins+=bonus;c.season++;newSeason(c);careerHub(c)}],['Fichajes',()=>market(c)],['Menú',home]])}
 const rival=c.rounds[c.round].find(g=>g.includes(c.me)).find(n=>n!=c.me);
 screen(title,html,[[`Jugar J${c.round+1}: ${rival}`,()=>playRound(c)],['Simular',()=>playRound(c,true)],['Fichajes',()=>market(c)],['Plantilla',()=>squad(c)],['Menú',home]]);
}
function squad(c){screen('Plantilla',c.squad.map((p,i)=>`<p>${POS[i]} · ${p.n} · ${p.r}</p>`).join(''),[['Volver',()=>careerHub(c)]])}
function offers(c){
 if(!c.offers){const mine=new Set(c.squad.map(p=>p.n));
  const all=[...LIGA(),...LEAGUES.Europa].filter(t=>t.n!=c.me).flatMap(t=>t.p.map((n,i)=>({n,i,r:rate(t,n),club:t.n}))).filter(o=>!mine.has(o.n)&&o.r>c.squad[o.i].r);
  c.offers=shuffle(all).slice(0,8);putC(c)}
 return c.offers;
}
const cost=(c,o)=>price(o.r)-Math.round(price(c.squad[o.i].r)/2);
function buy(c,o){
 const k=cost(c,o);if(c.coins<k)return false;
 c.coins-=k;c.squad[o.i]={n:o.n,r:o.r};c.offers=c.offers.filter(x=>x!==o&&!(x.i==o.i&&x.r<=o.r));putC(c);return true;
}
function market(c){
 screen(`Fichajes · ${c.coins} monedas`,'<p>El precio ya descuenta la venta de tu jugador. Las ofertas cambian cada jornada.</p>',[
  ...offers(c).map(o=>[`${POS[o.i]} ${o.n} (${o.r}), por ${c.squad[o.i].n} (${c.squad[o.i].r}): ${cost(c,o)}`,()=>{
   const ok=buy(c,o);screen(ok?'¡Fichado!':'No te alcanza',`<p>${o.n}</p>`,[['Volver',()=>market(c)]])}]),
  ['Volver',()=>careerHub(c)]]);
}
const start3=startMatch;startMatch=function(a,b,done){start3(a,b,done);for(const p of M.players){const t=M.teams[p.s];if(t.pr)p.r=t.pr[p.i]}};
const home0=home;home=function(){
 home0();
 const add=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;menu.lastChild.append(b)};
 const c=getC();
 if(c)add('Continuar Carrera',()=>careerHub(c));
 add(c?'Nueva Carrera':'Modo Carrera',()=>pick('Modo Carrera',LIGA(),careerStart));
};
home();
