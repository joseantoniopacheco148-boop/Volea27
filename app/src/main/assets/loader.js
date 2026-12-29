// Pantalla de carga: carga los scripts en orden y avisa antes de cada partido
(function(){
const box=document.getElementById('load'),bar=box.querySelector('i'),txt=box.querySelector('p');
const files=['three.min.js','extra.js','data.js','game.js','gfx.js','GLTFLoader.js','SkeletonUtils.js','model.js','human.js','menu.js','v7.js','v9.js','v10.js','v11.js','v12.js','v13.js','v14.js','v15.js','v16.js','voz.js','narr.js','v17.js','v18.js','v22.js','v23.js','v24.js','v25.js','v26.js','v27.js','v28.js','v29.js','v30.js','v31.js','v32.js','v34.js','v33.js'];
function next(i){
 bar.style.width=i/(files.length+1)*100+'%';
 if(i<files.length){const s=document.createElement('script');s.src=files[i];s.onload=()=>next(i+1);s.onerror=()=>txt.textContent='Error al cargar '+files[i];document.body.appendChild(s);return}
 txt.textContent='Preparando jugadores...';const t0=Date.now();
 (function wait(){if(!proto&&Date.now()-t0<8000)return setTimeout(wait,100);
  bar.style.width='100%';setTimeout(()=>box.hidden=true,300);
  const start=play;play=(a,b,done)=>{initSound();txt.textContent=a.n+' vs '+b.n;bar.style.width='0';box.hidden=false;
   setTimeout(()=>bar.style.width='70%',30);setTimeout(()=>{start(a,b,done);bar.style.width='100%';setTimeout(()=>box.hidden=true,400)},700)};
 })();
}
setTimeout(()=>next(0),80);
})();
