// Ajustes, dificultad, sonido y radar
const DIFF=[
 {n:'Fácil',spd:.86,tackle:.55,keep:-.18,err:2,range:16},
 {n:'Normal',spd:1,tackle:1,keep:0,err:1,range:19},
 {n:'Difícil',spd:1.08,tackle:1.5,keep:.08,err:.6,range:21},
 {n:'Leyenda',spd:1.16,tackle:2.1,keep:.15,err:.3,range:23}];
let opts={diff:1,min:3,cam:0,sky:0,snd:1};
try{Object.assign(opts,JSON.parse(localStorage.getItem('opts')))}catch(e){}
const saveOpts=()=>{try{localStorage.setItem('opts',JSON.stringify(opts))}catch(e){}};

let ac=null,crowdGain,noise;
function initSound(){
 if(ac){ac.resume();return}
 if(typeof AudioContext=='undefined')return;
 ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
 const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=500;f.Q.value=.5;
 crowdGain=ac.createGain();crowdGain.gain.value=0;s.connect(f);f.connect(crowdGain);crowdGain.connect(ac.destination);s.start();
}
function tone(type,f0,f1,dur,vol,delay=0){
 if(!ac||!opts.snd)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.onended=()=>g.disconnect();o.start(t);o.stop(t+dur);
}
const sfxKick=()=>tone('sine',170,50,.12,.5);
const whistle=(n=1)=>{for(let i=0;i<n;i++)tone('square',2300,2200,.25,.08,i*.33)};
function crowd(v){if(!crowdGain)return;v=opts.snd?v:0;if(v===crowd.v)return;crowd.v=v;crowdGain.gain.setTargetAtTime(v,ac.currentTime,.3)}
function put(id,v,prop){const e=document.getElementById(id.split(' ')[0]),o=prop?(e.querySelector(id.split(' ')[1])||e):e;if(put[id]===v&&put['e'+id]===o)return;put[id]=v;put['e'+id]=o;if(prop)o.style[prop]=v;else o.textContent=v}

function radar(players,ball){
 const c=document.getElementById('radar').getContext('2d');c.clearRect(0,0,208,136);
 c.fillStyle='#0008';c.fillRect(0,0,208,136);c.fillStyle='#fff6';c.fillRect(103,0,2,136);
 const dot=(o,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(o.x*2+104,o.z*2+68,r,0,7);c.fill()};
 for(const p of players)dot(p,p.s?'#ff4d6d':'#38e8ff',3.5);dot(ball,'#d8ff3e',4);
}
