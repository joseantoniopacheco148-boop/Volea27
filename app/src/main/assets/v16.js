// Optimización: calidad automática, menos trabajo por cuadro
let level=0,lastGfx=opts.gfx,then=0,sum=0,count=0;
function tune(){
 if(level>0)R.setPixelRatio(Math.min(devicePixelRatio,[2,1.5,1.25,1][level]));
 if(level>1&&sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 if(level>2){sun.castShadow=false;fans.visible=false;points.visible=true;grass.material=lowMat}
}
const gfx1=applyGfx;applyGfx=function(){
 gfx1();if(lastGfx!=opts.gfx){level=0;lastGfx=opts.gfx}
 if(!opts.gfx){R.setPixelRatio(Math.min(devicePixelRatio,2));if(sun.shadow.mapSize.x>2048){sun.shadow.mapSize.set(2048,2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}
 tune();
};
const update6=update;update=function(dt){
 update6(dt);const now=performance.now(),ms=now-then;then=now;
 if(ms>250)return;sum+=ms;count++;
 if(sum>3000){if(count/sum*1000<40&&level<1){level++;tune()}sum=count=0}
};
const radar0=radar;let tick=0;radar=function(p,b){if(tick++%4==0)radar0(p,b)};
// el decorado no se mueve: no recalcular su posición en cada cuadro
for(const o of scene.children)if(o.isMesh&&o!=ballMesh&&o!=ring){o.updateMatrix();o.matrixAutoUpdate=false}
// las piezas pequeñas (cara, nariz, orejas, dorsal) no necesitan proyectar sombra
const make1=makePlayer;makePlayer=function(...args){
 const g=make1(...args);if(g.human)g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)o.castShadow=false});return g;
};
applyGfx();
