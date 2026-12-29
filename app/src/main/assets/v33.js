// Pantalla estilo móvil, estilos de juego y modo "Mi Equipo" con cartas y mercado
const PS={ra:['⚡','Rápido','Control','Acelera más con el balón',{v:.07}],ha:['🃏','Habilidoso','Control','Le cuesta más perder el balón al regatear',{d:.4}],dv:['🧱','Desviador','Portero','Saca mejor los tiros',{k:.06}],sr:['🏃','Salida rápida','Portero','Se mueve antes para achicar',{v:.08}],co:['🌀','Colocación','Definición','Tiros con efecto más precisos',{t:.08}],dc:['🎯','Definidor clínico','Definición','Más precisión de cerca',{t:.12}],po:['💥','Disparo potente','Definición','Remata más fuerte',{t:.12}],pe:['🥅','Penales','Definición','Mejor en los penales',{t:.05}],va:['🌙','Vaselina','Definición','Pica mejor el balón',{t:.05}],an:['🦝','Anticipación','Defensa','Mejor entrada de pie',{f:.25}],gu:['🛡','Guardián','Defensa','Gana más duelos fuertes',{f:.25}],tk:['🔺','Tiki Taka','Pase','Pases cortos más rápidos',{p:.1}],pb:['➡','Pase bala','Pase','Pases potentes',{p:.18}],cr:['🌪','Centro rápido','Pase','Centra con veneno',{p:.06}],ac:['🚀','Acelerador','Físico','Explota al correr sin balón',{v:.06}],in:['🔋','Incansable','Físico','No se cansa',{in:1}],cb:['🗼','Cabeceador','Físico','Gana más balones aéreos',{r:5}],dm:['💪','Demoledor','Físico','Fuerte protegiendo y disputando',{f:.15,d:.2}]};
const HAS={};'Mbappé:ra.ac,Vinícius:ra.ha,Haaland:po.cb,Lamine Yamal:ha.co,Messi:ha.co.tk,Cristiano Ronaldo:po.cb.pe,Kane:dc.pe.pb,Pedri:tk.ha,Rodri:pb.gu.in,Bellingham:in.dm,De Bruyne:cr.pb,Modrić:tk.in,Dembélé:ra.ha,Raphinha:ac.co,Julián Álvarez:dc.in,Van Dijk:an.cb,Saliba:an,Cubarsí:an.tk,Hakimi:ra.in,Courtois:dv,Alisson:sr.dv,Oblak:dv,Neuer:sr,Dibu Martínez:pe.dv,Pelé:dc.ha.cb,Maradona:ha.co.dm,Zidane:ha.tk.dm,Ronaldo Nazário:ac.dc.ha,Beckham:cr.co.pb,Roberto Carlos:po.ra,Cafú:in.ac,Buffon:dv,Lahm:an.in'.split(',').forEach(x=>{const[n,s]=x.split(':');HAS[n]=s.split('.')});
const stylesOf=(n,i)=>HAS[n]||[i==0?'dv':i<5?'an':i<8?'tk':i==9?'dc':'ra'];
styleOf=function(n,i){const s={v:1,t:1,d:1,p:1,f:1,k:0,in:0,r:0},w=HAS[n]?1:.4;for(const id of stylesOf(n,i))for(const[k,v]of Object.entries(PS[id][4]))s[k]+=v*w;return s};
const badges=n=>stylesOf(n,5).filter(()=>HAS[n]).map(id=>PS[id][0]).join('');
const start13=startMatch;startMatch=function(a,b,done){start13(a,b,done);for(const p of M.players)p.r+=Math.round(p.sty?p.sty.r:0);M.hudHas=null};
const styleScreen=back=>screen('Estilos de juego','<table><tr><th></th><th>Estilo</th><th>Tipo</th><th>Qué hace</th></tr>'+Object.values(PS).map(s=>`<tr><td>${s[0]}</td><td>${s[1]}</td><td>${s[2]}</td><td>${s[3]}</td></tr>`).join('')+'</table>',[['Volver',back]]);

// marcador, táctica y nombre sobre el jugador
const el=(id,tag='div')=>{const e=document.createElement(tag);e.id=id;$('hud').appendChild(e);return e};
const board=el('board'),tag=el('tag'),tactic=el('tactic','button');
const abbr=n=>n.replace(/^(FC|Real) /,'').slice(0,3).toUpperCase();
tactic.onclick=()=>{opts.tac=(opts.tac+1)%3;saveOpts();if(M&&M.forms)M.forms[0]=build(opts.form,opts.tac);say('Táctica '+TACS[opts.tac])};
const update16=update;update=function(dt){
 update16(dt);if(!M)return;
 for(const p of M.players)if(p.sty&&p.sty.in>0)p.tired=0;
 const plain=!M.train&&!M.so,[h,a]=M.teams,sec=Math.floor(M.t/(M.extra||M.dur)*5400);
 const html=plain?`<i style="background:${h.c}"></i>${abbr(h.n)} <b>${M.goals[0]}</b><em>V</em><b>${M.goals[1]}</b> ${abbr(a.n)}<i style="background:${a.c}"></i><time>${String(sec/60|0).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}</time>`:'';
 if(board.html!==html){board.html=board.innerHTML=html;board.hidden=!plain;$('score').hidden=plain}
 const t=`${opts.form} ${['Defensa','Equilibrio','Ataque'][opts.tac]} ▾`;if(tactic.txt!==t)tactic.txt=tactic.textContent=t;
 const has=!!owns();if(M.hudHas!==has){M.hudHas=has;for(const[id,x,y]of[['pass','PASAR','CAMBIAR'],['through','FILTRADO','PRESIÓN'],['shoot','TIRAR','QUITAR'],['sprint','SPRINT Y FINTA','CORRER']])$(id).textContent=has?x:y}
};
const spot=new THREE.Vector3(),render3=R.render.bind(R);R.render=(s,c)=>{render3(s,c);const p=M&&M.ctl;tag.hidden=!p;if(!p)return;
 spot.set(p.x,3.3,p.z).project(c);tag.style.left=(spot.x+1)*innerWidth/2+'px';tag.style.top=(1-spot.y)*innerHeight/2+'px';
 if(tag.who!==p.name){tag.who=p.name;tag.innerHTML=`<u>▼</u>${p.name}<s><i></i></s>`}
 const bar=tag.querySelector('i'),w=Math.round(M.stam*100)+'%';if(bar&&bar.w!==w)bar.w=bar.style.width=w};

// Mi Equipo: cartas, mercado y sobres
const LEG='Pelé:9:97,Maradona:6:96,Zidane:7:95,Ronaldo Nazário:9:95,Messi:10:94,Cristiano Ronaldo:9:93,Buffon:0:92,Beckham:10:91,Roberto Carlos:1:91,Cafú:4:90,Lahm:4:90';
function pool(){const all={};for(const t of[...LIGA(),...LEAGUES.Europa,...NATIONS])t.p.forEach((n,i)=>all[n]={n,i,r:rate(t,n)});for(const x of LEG.split(',')){const[n,i,r]=x.split(':');all[n]={n,i:+i,r:+r}}return Object.values(all)}
const cardPrice=r=>Math.max(200,Math.round((r-70)**2*9/50)*50);
const getU=()=>{try{return JSON.parse(localStorage.getItem('ut'))}catch(e){return null}},putU=u=>{try{localStorage.setItem('ut',JSON.stringify(u))}catch(e){}};
function newU(){const src=LIGA().slice(14);return{squad:POS.map((_,i)=>{const t=src[i%src.length];return{n:t.p[i],i,r:t.r-1+hash(t.p[i])%3}})}}
const card=c=>`<b>${c.r}</b><small>${POS[c.i]}</small>${face(c.n)}<span>${c.n}</span><em>${badges(c.n)}</em>`;
const tier=r=>r>=92?'card icon':r>=85?'card gold':r>=78?'card silver':'card bronze';
const media=u=>Math.round(u.squad.reduce((a,c)=>a+c.r,0)/11);
function place(u,c){const old=u.squad[c.i];u.squad[c.i]=c;putU(u);return old}
function showCards(box,list,pos,click){const d=document.createElement('div');d.id=box;list.forEach((c,i)=>{const b=document.createElement('button');b.className=tier(c.r);b.innerHTML=card(c);if(pos){const[x,z]=pos[i];b.style.left=(50+z*1.85)+'%';b.style.top=(87-(x+49)*1.28)+'%'}if(click)b.onclick=()=>click(c);d.appendChild(b)});menu.appendChild(d)}
function hub(){
 const u=getU()||newU();putU(u);const names=Object.keys(FORMS);
 screen(`Mi Equipo · ${media(u)} · 🪙 ${opts.coins}`,'',[['▶ Jugar',()=>utPlay(u)],['Mercado',()=>shopU(u)],['Abrir sobre (600)',()=>pack(u)],[`Formación: ${opts.form}`,()=>{opts.form=names[(names.indexOf(opts.form)+1)%names.length];saveOpts();hub()}],['Estilos de juego',()=>styleScreen(hub)],['Menú',home]]);
 showCards('pitch',u.squad,FORMS[opts.form]);
}
function utPlay(u){
 const rivals=[...LIGA(),...LEAGUES.Europa].sort((a,b)=>Math.abs(a.r-media(u))-Math.abs(b.r-media(u))).slice(0,6),r=shuffle(rivals)[0];
 play({n:'Mi Equipo',c:'#ccff00',r:media(u),p:u.squad.map(c=>c.n),pr:u.squad.map(c=>c.r),form:opts.form,ut:1},r,g=>screen(`${g[0]} - ${g[1]}`,`<p>Tienes 🪙 ${opts.coins}</p>`,[['Volver a Mi Equipo',hub]]));
}
function shopU(u){
 const have=new Set(u.squad.map(c=>c.n)),all=pool().filter(c=>!have.has(c.n)).sort((a,b)=>b.r-a.r);
 const list=[...all.slice(0,12),...shuffle(all.slice(12)).slice(0,8)];
 screen(`Mercado · 🪙 ${opts.coins}`,'<p>Toca una carta para comprarla. Entra por el jugador de su posición.</p>',[['Volver',hub]]);
 showCards('market',list,null,c=>{const cost=cardPrice(c.r);
  screen(c.n,`<p>Precio: 🪙 ${cost}. Sale ${u.squad[c.i].n} (${u.squad[c.i].r}).</p>`,[[opts.coins>=cost?'Comprar':'No te alcanzan las monedas',()=>{if(opts.coins<cost)return shopU(u);opts.coins-=cost;saveOpts();place(u,c);hub()}],['Volver',()=>shopU(u)]])});
 [...menu.lastChild.children||[]].forEach((b,i)=>{const s=document.createElement('u');s.textContent='🪙 '+cardPrice(list[i].r);b.appendChild(s)});
}
function pack(u){
 if(opts.coins<600)return screen('Sobre',`<p>Te faltan monedas. Juega partidos para ganar más.</p>`,[['Volver',hub]]);
 opts.coins-=600;const all=pool(),top=Math.random()<.08,list=all.filter(c=>top?c.r>=90:c.r<90),c=list[Math.random()*list.length|0];
 const better=c.r>u.squad[c.i].r;if(better)place(u,c);else opts.coins+=150;saveOpts();
 screen('¡Te salió!',`<p>${better?'Entra a tu equipo.':'Ya tienes uno mejor: te devolvemos 🪙 150.'}</p>`,[['Volver',hub]]);showCards('market',[c]);
}
const home5=home;home=function(){home5();const b=document.createElement('button');b.textContent='Mi Equipo';b.onclick=hub;menu.lastChild.appendChild(b);b.className='tile t-b';b.style.order=-1;b.innerHTML='<i>🃏</i><b>Mi Equipo</b><small>Cartas, mercado y sobres</small>'};
home();
