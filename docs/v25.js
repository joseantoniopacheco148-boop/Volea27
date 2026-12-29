// Alineación, formaciones y táctica; córners jugables; cabezazos
const FORMS={'4-3-3':FORM,
'4-4-2':[[-49,0],[-32,-22],[-35,-8],[-35,8],[-32,22],[-10,-22],[-15,-7],[-15,7],[-10,22],[9,-8],[9,8]],
'4-2-3-1':[[-49,0],[-32,-22],[-35,-8],[-35,8],[-32,22],[-20,-8],[-20,8],[-3,-20],[-6,0],[-3,20],[11,0]],
'3-5-2':[[-49,0],[-35,-14],[-37,0],[-35,14],[-14,-24],[-17,-9],[-21,0],[-17,9],[-14,24],[9,-8],[9,8]]};
const TACS=['Defensiva','Equilibrada','Ofensiva'];
for(const [k,v] of [['form','4-3-3'],['tac',1],['lineupAsk',1],['xi',{}]])if(opts[k]==null)opts[k]=v;
function form(s){return M&&M.forms?M.forms[s]:FORM}
const build=(name,tac)=>FORMS[name].map(([x,z],i)=>[i?x+(tac-1)*7:x,z]);
function squadOf(t){
 const all=[...t.p.map((n,i)=>({n,r:t.pr?t.pr[i]:rate(t,n)})),...[1,2,3,4,5].map(i=>({n:'Canterano '+i,r:t.r-8+i}))];
 const saved=(opts.xi[t.n]||[]).map(n=>all.find(p=>p.n==n)).filter(Boolean);
 return[...saved,...all.filter(p=>!saved.includes(p))];
}
const lined=t=>{const s=squadOf(t).slice(0,11);return{...t,p:s.map(p=>p.n),pr:s.map(p=>p.r),form:opts.form}};
function lineup(t,go,sel){
 const s=squadOf(t),names=Object.keys(FORMS),next=()=>{saveOpts();lineup(t,go)};
 const media=Math.round(s.slice(0,11).reduce((a,p)=>a+p.r,0)/11);
 screen(`${t.n} · Media ${media}`,'<p>Toca dos jugadores para intercambiarlos.</p>',[['▶ Jugar',go],
  [`Formación: ${opts.form}`,()=>{opts.form=names[(names.indexOf(opts.form)+1)%names.length];next()}],
  [`Táctica: ${TACS[opts.tac]}`,()=>{opts.tac=(opts.tac+1)%3;next()}],['Menú',home]]);
 const field=document.createElement('div'),bench=document.createElement('div');field.id='pitch';bench.id='bench';
 s.forEach((p,i)=>{const b=document.createElement('button');b.innerHTML=`${typeof face=='function'?face(p.n):''}<b>${p.r}</b> ${p.n} ${typeof styleIcon=='function'?styleIcon(p.n):''}`;if(sel===i)b.className='sel';
  if(i<11){const[x,z]=FORMS[opts.form][i];b.style.left=(50+z*1.85)+'%';b.style.top=(89-(x+49)*1.3)+'%'}
  b.onclick=()=>{if(sel==null)return lineup(t,go,i);const n=s.map(q=>q.n);[n[sel],n[i]]=[n[i],n[sel]];opts.xi[t.n]=n;next()};
  (i<11?field:bench).appendChild(b)});
 menu.appendChild(field);menu.appendChild(bench);
}
const play1=play;play=function(a,b,done){
 if(!opts.lineupAsk||nextSmall||a.ut)return play1(a,b,done);
 lineup(a,()=>play1(lined(a),b,done));
};
const start9=startMatch;startMatch=function(a,b,done){
 start9(a,b,done);M.corner=null;M.hw=0;target.visible=false;
 if(!small){M.forms=[a.form?build(a.form,opts.tac):FORM,build(Object.keys(FORMS)[Math.random()*4|0],1)];kickoff(0)}
};

// Córners
const target=mesh(new THREE.RingGeometry(1,1.5,24),new THREE.MeshBasicMaterial({color:0xff3b30,side:THREE.DoubleSide}));target.rotation.x=-Math.PI/2;target.visible=false;
function startCorner(a,side){
 const d=a?-1:1,field=s=>M.players.filter(p=>p.s==s&&!p.keeper);
 const att=field(a).sort((m,n)=>n.r-m.r),taker=att.pop(),def=field(1-a),k=M.players.find(p=>p.s!=a&&p.keeper);
 ball.x=d*51.5;ball.z=side*33.3;taker.x=d*52;taker.z=side*34;taker.fx=-d*.2;taker.fz=-side;give(taker);
 att.slice(0,5).forEach((p,i)=>{p.x=d*(39+(i%3)*3);p.z=(i-2)*3.6;const q=def[i];if(q){q.x=p.x+d*1.3;q.z=p.z+.6;q.fx=-d}p.fx=d;p.fz=0});
 if(k){k.x=d*50.8;k.z=side*1.5}
 M.players.forEach(p=>{p.slide=p.fallen=p.run=0;p.trick=p.anim=null;p.ux=p.uz=0});
 M.corner={s:a,d,side,taker,x:d*42,z:0,t:a?2.5:10};M.wait=1;if(!a)M.ctl=taker;target.visible=true;
 say(a?'¡Córner!':'¡Córner! Palanca: apuntar. Tiro: centro. Pase: corto');
}
function deliver(short,pow){
 const C=M.corner,p=C.taker;M.corner=null;M.wait=0;target.visible=false;
 if(short){pass(p);return}
 const dx=C.x-p.x,dz=C.z-p.z,far=Math.hypot(dx,dz),T=1.45-pow*.4;
 kick(p,dx,dz,far/T*1.07,(1.5+9*T*T)/T);M.hw=T+1;
 const mate=M.players.filter(q=>q.s==p.s&&q!=p&&!q.keeper).sort((m,n)=>Math.hypot(m.x-C.x,m.z-C.z)-Math.hypot(n.x-C.x,n.z-C.z))[0];
 if(mate){mate.run=T+.5;if(!p.s){M.ctl=mate;M.lock=2}}
}
function cornerStep(dt){
 const C=M.corner;C.t-=dt;M.players.forEach(p=>move(p,0,0,0,dt));
 if(!C.s){ // mover la mira según lo que se ve en pantalla
  let fx=C.d*42-C.d*66,fz=-C.side*44;const l=Math.hypot(fx,fz);fx/=l;fz/=l;
  C.x=clamp(C.x+(-fz*input.x-fx*input.z)*16*dt,C.d>0?30:-51,C.d>0?51:-30);C.z=clamp(C.z+(fx*input.x-fz*input.z)*16*dt,-18,18);
 }
 target.position.set(C.x,.08,C.z);ballMesh.position.set(ball.x,ball.y,ball.z);ring.position.set(C.taker.x,.05,C.taker.z);
 if(C.t<=0){if(C.s){C.x=C.d*(40+Math.random()*7);C.z=Math.random()*12-6}deliver(false,Math.random()*.6)}
}
// Cabezazos: balón suelto a la altura de la cabeza
function headers(dt){
 M.hw-=dt;if(ball.owner||M.wait>0||ball.y<1.5||ball.y>3.1||ball.vy>0)return;
 const near=M.players.filter(p=>!p.keeper&&p.cd<=0&&!(p.fallen>0)&&dist(p,ball)<(M.hw>0?2.1:1.3));
 if(!near.length)return;
 const p=near.sort((a,b)=>dist(a,ball)-dist(b,ball)+(b.r-a.r)*.03+(Math.random()-.5))[0],d=p.s?-1:1;
 p.jump=.45;M.hw=0;M.last=p;const px=ball.x,pz=ball.z,py=ball.y;
 if(p.x*d>32){M.shots[p.s]++;kick(p,d*52.5-px,(Math.random()-.5)*9-pz,23,-1);say('¡Cabezazo de '+p.name+'!')}
 else kick(p,d*20,(Math.random()-.5)*30,17,5);
 ball.x=px;ball.z=pz;ball.y=py;p.anim=null;
}
const animate1=animate;animate=function(p,dt,v){animate1(p,dt,v);if(p.jump>0){p.jump-=dt;p.g.position.y=Math.sin(Math.max(0,p.jump)/.45*Math.PI)*.9}};
const update11=update;update=function(dt){
 if(M&&M.corner)return cornerStep(dt);
 if(M&&!M.cele&&!M.rep&&!M.pen&&!M.so&&!M.over&&!M.train)headers(dt);
 update11(dt);
};
const action5=action;action=function(a,pow){
 const C=M&&M.corner;if(!C)return action5(a,pow);
 if(C.s||paused)return;
 if(a=='shoot'||a=='curl'||a=='chip')deliver(false,pow||.3);else if(a=='pass'||a=='lob')deliver(true,0);
};
const render1=R.render.bind(R);R.render=(s,c)=>{const C=M&&M.corner;if(C){c.position.set(C.d*66,17,C.side*44);c.lookAt(C.d*42,0,0)}render1(s,c)};
