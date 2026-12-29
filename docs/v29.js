// Estilos de jugador, Mundial con grupos y goleadores
NATIONS.push(...T(`
México,#00704a,81,Malagón|Gallardo|Johan Vásquez|Montes|Jorge Sánchez|Edson Álvarez|Gilberto Mora|Pineda|Quiñones|Raúl Jiménez|Alvarado
Colombia,#fcd116,84,Camilo Vargas|Mojica|Lucumí|Davinson Sánchez|Daniel Muñoz|Lerma|Richard Ríos|James|Luis Díaz|Luis Suárez|Jhon Arias
Uruguay,#5aa9e6,83,Muslera|Olivera|Giménez|Araújo|Varela|Ugarte|Valverde|De la Cruz|Maxi Araújo|Darwin Núñez|Pellistri
Países Bajos,#ff7a00,85,Verbruggen|Van de Ven|Van Dijk|Van Hecke|Dumfries|De Jong|Gravenberch|Reijnders|Gakpo|Depay|Malen
Bélgica,#c8102e,83,Courtois|De Cuyper|Theate|Mechele|Castagne|Onana|Tielemans|De Bruyne|Doku|Lukaku|Trossard
Croacia,#e8112d,82,Livaković|Gvardiol|Ćaleta-Car|Šutalo|Stanišić|Modrić|Kovačić|Pašalić|Perišić|Budimir|Kramarić
Estados Unidos,#f4f4f8,79,Freese|Antonee Robinson|Ream|Richards|Freeman|Adams|Tillman|McKennie|Pulisic|Balogun|Weah
Japón,#1b2a8a,82,Zion Suzuki|Nakamura|Itakura|Taniguchi|Sugawara|Kamada|Sano|Doan|Mitoma|Ueda|Kubo`));
const STARS={};'Mbappé:vt,Vinícius:vd,Haaland:tv,Lamine Yamal:dv,Messi:dpt,Cristiano Ronaldo:tt,Kane:tp,Pedri:pd,Rodri:pf,Bellingham:td,De Bruyne:pp,Modrić:pp,Dembélé:vd,Raphinha:vt,Julián Álvarez:tv,Lautaro:t,Nico Williams:vd,Kvaratskhelia:d,Salah:vt,Saka:vd,Musiala:dd,Wirtz:dp,Luis Díaz:vd,Hakimi:vf,Davies:vv,Van Dijk:ff,Saliba:fv,Marquinhos:f,Rúben Dias:ff,Cubarsí:fp,Courtois:kk,Alisson:k,Oblak:k,Maignan:k,Dibu Martínez:kk,Donnarumma:k,James:pp,Olise:pd,Isak:tv,Gyökeres:t,Lukaku:t,Mitoma:vd,Pulisic:vd'.split(',').forEach(x=>{const[n,s]=x.split(':');STARS[n]=s});
const ICON={v:'⚡',t:'🎯',d:'🪄',p:'🧠',f:'🛡',k:'🧤'};
function styleOf(name,i){
 const s=STARS[name]||(i==0?'':i<5?'f':i<8?'p':i==9?'t':'v'),n=c=>(s.split(c).length-1)*(STARS[name]?1:.4);
 return{v:1+n('v')*.07,t:1+n('t')*.1,d:1+n('d')*.35,p:1+n('p')*.1,f:1+n('f')*.25,k:n('k')*.06};
}
const styleIcon=n=>[...new Set(STARS[n]||'')].map(c=>ICON[c]).join('');
const PLAIN=styleOf('',9);
const start11=startMatch;startMatch=function(a,b,done){start11(a,b,done);for(const p of M.players)p.sty=styleOf(p.name,p.i);M.scorers=[]};
const move5=move;move=function(p,dx,dz,speed,dt){move5(p,dx,dz,speed*(p.sty?p.sty.v:1),dt)};
const shoot1=shoot;shoot=function(p,pow){const s=p.sty||PLAIN,r=p.r;p.r=Math.min(99,r+(s.t-1)*60);shoot1(p,Math.min(1,pow*s.t));p.r=r};
const pass1=pass;pass=function(p){pass1(p);const k=(p.sty||PLAIN).p;ball.vx*=k;ball.vz*=k};
const goal0=goal;goal=function(s,sc){if(sc&&!M.train){M.scorers.push(sc.name);opts.top=opts.top||{};opts.top[sc.name]=(opts.top[sc.name]||0)+1;saveOpts()}goal0(s,sc)};
const topHtml=map=>'<table><tr><th>Jugador</th><th>Goles</th></tr>'+Object.entries(map||{}).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([n,g])=>`<tr><td>${n}</td><td>${g}</td></tr>`).join('')+'</table>';
const home3=home;home=function(){home3();const b=document.createElement('button');b.textContent='Goleadores';b.onclick=()=>screen('Goleadores',topHtml(opts.top),[['Volver',home]]);menu.lastChild.append(b)};

// Mundial: 4 grupos de 4, pasan 2, cuartos, semifinal y final
const getM=()=>{try{return JSON.parse(localStorage.getItem('mundial'))}catch(e){return null}};
const putM=c=>{try{localStorage.setItem('mundial',JSON.stringify(c))}catch(e){}};
const DAYS=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]],STAGE={8:'Cuartos de final',4:'Semifinal',2:'Final'};
function mundial(){
 const c=getM();
 const fresh=()=>pick('Copa Mundial',NATIONS,mundialStart);
 if(!c)return fresh();
 screen('Copa Mundial','',[['Continuar con '+c.me,()=>mundialHub(c)],['Empezar de nuevo',fresh],['Menú',home]]);
}
function mundialStart(t){
 const names=shuffle(NATIONS.map(n=>n.n));
 const c={me:t.n,day:0,alive:null,scorers:{},groups:[0,1,2,3].map(g=>names.slice(g*4,g*4+4).map(n=>({n,pts:0,dg:0,gf:0})))};
 mundialHub(c);
}
function record(c,name,goals){ // reparte los goles de los partidos simulados
 const t=team(name);for(let i=0;i<goals;i++){const n=t.p[[9,9,9,8,10,7,6][Math.random()*7|0]];c.scorers[n]=(c.scorers[n]||0)+1}}
function mundialHub(c){
 putM(c);
 if(c.alive&&c.alive.length==1){const won=c.alive[0]==c.me;return screen(won?'🏆 ¡Campeón del mundo!':`Campeón: ${c.alive[0]}`,topHtml(c.scorers),[['Menú',()=>{putM(null);home()}]])}
 const gi=c.groups.findIndex(g=>g.some(r=>r.n==c.me));
 let rival,title,html='';
 if(!c.alive){
  const g=c.groups[gi],mine=g.findIndex(r=>r.n==c.me),m=DAYS[c.day].find(x=>x.includes(mine));rival=g[m[0]==mine?m[1]:m[0]].n;
  title=`Grupo ${'ABCD'[gi]} · Partido ${c.day+1}`;
  html='<table><tr><th>Selección</th><th>DG</th><th>Pts</th></tr>'+[...g].sort(order).map(r=>`<tr><td>${r.n==c.me?'▶ ':''}${r.n}</td><td>${r.dg}</td><td>${r.pts}</td></tr>`).join('')+'</table>';
 }else{const i=c.alive.indexOf(c.me);rival=c.alive[i^1];title=STAGE[c.alive.length];html=`<p>${c.me} contra ${rival}</p>`}
 screen(title,html,[[`Jugar contra ${rival}`,()=>mundialPlay(c,rival)],['Goleadores',()=>screen('Bota de oro',topHtml(c.scorers),[['Volver',()=>mundialHub(c)]])],['Menú',home]]);
}
const order=(a,b)=>b.pts-a.pts||b.dg-a.dg||b.gf-a.gf;
function mundialPlay(c,rival){
 play(team(c.me),team(rival),score=>{
  for(const n of M.scorers)c.scorers[n]=(c.scorers[n]||0)+1;
  const other=(a,b)=>{const s=sim(a,b);record(c,a,s[0]);record(c,b,s[1]);return s};
  if(!c.alive){
   for(const g of c.groups)for(const[x,y]of DAYS[c.day]){const a=g[x],b=g[y];
    const s=a.n==c.me?score:b.n==c.me?[score[1],score[0]]:other(a.n,b.n);
    [a,b].forEach((r,i)=>{const d=s[i]-s[1-i];r.gf+=s[i];r.dg+=d;r.pts+=d>0?3:d?0:1})}
   if(++c.day<3)return mundialHub(c);
   const q=c.groups.map(g=>[...g].sort(order).map(r=>r.n));
   c.alive=[q[0][0],q[1][1],q[2][0],q[3][1],q[1][0],q[0][1],q[3][0],q[2][1]];
   if(!c.alive.includes(c.me)){putM(null);return screen('Eliminado en grupos',topHtml(c.scorers),[['Menú',home]])}
   return mundialHub(c);
  }
  const finish=won=>{
   if(!won){putM(null);return screen('Eliminado',`<p>${score[0]} - ${score[1]} contra ${rival}</p>`,[['Menú',home]])}
   const next=[];for(let k=0;k<c.alive.length;k+=2){const a=c.alive[k],b=c.alive[k+1];
    if(a==c.me||b==c.me)next.push(c.me);else{const s=other(a,b);next.push(s[0]>=s[1]?a:b)}}
   c.alive=next;if(next.length==1){opts.coins+=500;saveOpts()}mundialHub(c);
  };
  if(score[0]==score[1])shootout(team(c.me),team(rival),finish);else finish(score[0]>score[1]);
 });
}
home();
