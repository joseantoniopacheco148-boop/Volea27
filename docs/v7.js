// Narrador, pases altos y más ajustes
for(const [k,v] of [['voz',1],['btn',1],['radar',1]])if(opts[k]==null)opts[k]=v;
let lastTalk=0;
function talk(text,urgent){
 if(!opts.voz||(!urgent&&Date.now()-lastTalk<3500))return;lastTalk=Date.now();
 if(typeof Voz!='undefined')Voz.hablar(text,!!urgent);
 else if(typeof speechSynthesis!='undefined'){if(urgent)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='es-ES';u.rate=1.15;speechSynthesis.speak(u)}
}
const any=a=>a[Math.random()*a.length|0];
const say0=say;say=function(t){say0(t);const x=t.replace(/[🟨🟥↑↓]/gu,'').trim();
 if(t.includes('GOOOL'))talk(any(['¡Goooool! ¡Golazo de ','¡Gol, gol, gol! ¡Qué definición de ','¡La manda a guardar '])+x.replace('¡GOOOL! ','')+'!',true);
 else talk(t.startsWith('🟨')?'Tarjeta amarilla para '+x:t.startsWith('🟥')?'¡Expulsado! Roja para '+x:x,true)};
const shoot0=shoot;shoot=function(p,pow){talk(any(['¡Dispara ','¡Remata ','¡Prueba suerte '])+p.name+'!');shoot0(p,pow)};
const receive0=receive;receive=function(p,q){receive0(p,q);talk(any(['Balón para ','La recibe ','Busca a '])+q.name)};
function lob(p,q,t){
 const d=Math.hypot(t.x-p.x,t.z-p.z),T=clamp(d/22,.7,1.7);
 kick(p,t.x-p.x,t.z-p.z,d/T*1.08,9*T);receive(p,q);q.run=T+1.2;
}
const action0=action;action=function(a,pow){
 if(a!='lob'&&a!='deep')return action0(a,pow);
 const p=M&&M.ctl;if(!p||M.over||M.pen||M.wait>0||paused||ball.owner!=p)return;
 const d=p.s?-1:1,mates=M.players.filter(q=>q.s==p.s&&q!=p&&!q.keeper);
 const score=q=>a=='deep'?q.x*d-Math.abs(dist(p,q)-28)*.5:((q.x-p.x)*p.fx+(q.z-p.z)*p.fz)/dist(p,q)*30-Math.abs(dist(p,q)-25);
 const q=mates.sort((m,n)=>score(n)-score(m))[0];
 lob(p,q,a=='deep'?{x:clamp(q.x+d*11,-48,48),z:clamp(q.z*.85,-31,31)}:{x:q.x,z:q.z});
};
for(const [id,label] of [['lob','Alto'],['deep','Hueco alto']]){const b=document.createElement('button');b.id=id;b.textContent=label;$('btns').append(b);
 b.onpointerdown=()=>action(id)}
Object.assign(KEYS,{u:'lob',o:'deep'});

function applyUI(){for(const [id,side] of [['btns','right'],['stick','left']]){const e=$(id);e.style.transform=`scale(${opts.btn})`;e.style.transformOrigin=side+' bottom'}
 $('radar').style.display=opts.radar?'':'none'}
function pauseMenu(){paused=true;input.x=input.z=0;input.sprint=false;input.charge=0;crowd(0);
 screen('Pausa',`<p>${M.goals[0]} - ${M.goals[1]}</p>`,[['Reanudar',resume],['Ajustes',settings],['Abandonar partido',()=>{M.players.forEach(p=>scene.remove(p.g));M=null;home()}]])}
$('quit').onclick=pauseMenu;
settings=function(){
 const row=(label,key,vals,names)=>[`${label}: ${names[vals.indexOf(opts[key])]}`,()=>{opts[key]=vals[(vals.indexOf(opts[key])+1)%vals.length];saveOpts();applyUI();applyGfx();settings()}];
 const yn=['Sí','No'];
 screen('Ajustes','<p>Toca para cambiar. Duración y clima se aplican en el próximo partido.</p>',[
  row('Dificultad','diff',[0,1,2,3],DIFF.map(d=>d.n)),row('Duración','min',[2,3,5,8],['2 min','3 min','5 min','8 min']),
  row('Cámara','cam',[0,1,2],['TV','Cercana','Aérea']),row('Clima','sky',[0,1,2,3,4],['Noche','Día','Lluvia','Nieve','Tormenta']),
  row('Gráficos','gfx',[2,0,1],['Fluido','Altos','Bajos']),row('Narrador','voz',[1,0],yn),row('Sonido','snd',[1,0],yn),
  row('Botones','btn',[.85,1,1.15],['Pequeños','Normales','Grandes']),row('Alineación antes del partido','lineupAsk',[1,0],yn),row('Mostrar FPS','fps',[0,1],['No','Sí']),row('Radar','radar',[1,0],yn),
  ['Volver',()=>M&&paused?pauseMenu():home()]]);
};
applyUI();home();
