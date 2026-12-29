// Tanda de penales para los empates de copa
function shootout(a,b,done){
 menu.hidden=true;$('hud').hidden=false;startMatch(a,b,()=>{});M.wait=0;
 M.so={score:[0,0],n:[0,0],wait:1.5,done};
}
function soNext(dt){
 M.players.forEach(p=>move(p,0,0,0,dt));
 if((M.so.wait-=dt)>0)return;
 const so=M.so;if(so.winner!=null){M.over=true;M.so=null;so.done(so.winner==0);return}
 const s=so.n[0]>so.n[1]?1:0,field=M.players.filter(p=>p.s==s&&!p.keeper);
 startPenalty(field[field.length-1-so.n[s]%field.length]);
}
function soResult(P,scored){
 const so=M.so,s=P.taker.s;so.n[s]++;if(scored)so.score[s]++;
 say(scored?'¡Gol de '+P.taker.name+'!':'¡Fallado! '+P.taker.name);crowd(scored?.4:.2);
 const left=i=>Math.max(0,5-so.n[i]),[x,y]=so.score;
 if(x>y+left(1))so.winner=0;else if(y>x+left(0))so.winner=1;else if(so.n[0]==so.n[1]&&so.n[0]>=5&&x!=y)so.winner=x>y?0:1;
 so.wait=2.2;
}
const update0=update;update=function(dt){update0(dt);if(M&&M.so)put('score',`Penales: ${M.teams[0].n} ${M.so.score[0]} - ${M.so.score[1]} ${M.teams[1].n}`)};
