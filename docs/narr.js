// Narrador con voz grabada (Piper es_MX "claude", licencia Apache-2.0)
const queue=[],player=typeof Audio!='undefined'?new Audio():null;let busy=false;
function nextClip(){const f=queue.shift();if(!f){busy=false;return}busy=true;player.src='voz/'+f+'.mp3';const r=player.play();if(r)r.catch(nextClip)}
if(player){player.onended=nextClip;player.onerror=nextClip}
const clip=k=>k+(Math.random()*CLIPS[k]|0);
const nameClip=t=>{let best=-1;VOZ_NAMES.forEach((n,i)=>{const at=t.indexOf(n);if(at>=0&&!/\p{L}/u.test(t[at-1]||'')&&!/\p{L}/u.test(t[at+n.length]||'')&&(best<0||n.length>VOZ_NAMES[best].length))best=i});return best<0?null:'n'+best};
const RULES=[[/Gooo|Gol, gol|a guardar|Gol de/,'gol','after'],[/Penal atajado|Atajada/,'atajada'],[/Penal/,'penal'],[/Fallado|Fuera/,'fuera'],[/amarilla/,'amarilla','after'],[/Expulsado/,'roja','after'],[/Falta/,'falta','after'],[/Córner/,'corner'],[/banda/,'banda'],[/meta/,'meta'],[/Comienza/,'inicio'],[/Final/,'final'],[/Cambio/,'cambio'],[/barrida/,'barrida','after'],[/regate|Bicicleta|Ruleta|Croqueta|Sombrero/,'regate','after'],[/Vaselina/,'vaselina','after'],[/coloca/,'colocado','after'],[/Dispara|Remata|suerte|Cañonazo/,'tiro','before'],[/Balón para|La recibe|Busca a/,'pase','before']];
talk=function(text,urgent){
 if(!player||!opts.voz)return;
 if(!urgent&&(busy||Date.now()-lastTalk<2500))return;
 const rule=RULES.find(r=>r[0].test(text));if(!rule)return;lastTalk=Date.now();
 const [,key,where]=rule,n=where&&nameClip(text),c=clip(key);
 queue.length=0;queue.push(...(n?(where=='after'?[c,n]:key=='pase'?[c,n]:[n,c]):[c]));
 player.pause();nextClip();
};
const talk0=talk;talk=function(t,u){try{talk0(t,u)}catch(e){console.error(e)}};
