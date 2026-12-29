// Rendimiento: modo Fluido (por defecto), menos llamadas de dibujo y resolución automática
tune=function(){};
if(!opts.perf){opts.perf=1;opts.gfx=2;saveOpts()}
// 1) todo el decorado fijo se une en una sola pieza
(function merge(){
 const list=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.material.type=='MeshLambertMaterial'&&!o.material.map&&!o.material.transparent&&o!=ballMesh);
 const pos=[],nor=[],col=[];
 for(const o of list){o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);
  const p=g.attributes.position,n=g.attributes.normal,c=o.material.color;
  for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(c.r,c.g,c.b)}
  scene.remove(o)}
 const g=new THREE.BufferGeometry();for(const [k,v] of [['position',pos],['normal',nor],['color',col]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,3));
 const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.matrixAutoUpdate=false;scene.add(m);
})();
// 2) sombras simples (un solo dibujo para todos) cuando no hay sombras reales
const blobs=new THREE.InstancedMesh(new THREE.CircleGeometry(.75,12).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}),22);
blobs.frustumCulled=false;scene.add(blobs);const dummy=new THREE.Object3D();
// 3) jugadores: sin piezas que no se ven desde la cámara y luz más barata
const make2=makePlayer;makePlayer=function(...args){
 const g=make2(...args);
 g.traverse(o=>{if(!o.isMesh)return;const t=o.geometry.type;
  if(t=='ConeGeometry'||t=='SphereGeometry'&&o.geometry.parameters.radius<.1)o.visible=false;
  if(o.isSkinnedMesh&&opts.gfx)o.material=new THREE.MeshLambertMaterial({vertexColors:true})});
 return g;
};
// 4) no dibujar ni animar a quien está fuera de la pantalla
const animate0=animate;animate=function(p,dt,v){
 p.g.visible=Math.abs(p.x-camX)<50||!!M.cele;if(p.g.visible)animate0(p,dt,v)};
const update9=update;update=function(dt){
 update9(dt);if(!M)return;
 blobs.visible=!!opts.gfx;if(!blobs.visible)return;
 for(let i=0;i<22;i++){const p=M.players[i];if(p)dummy.position.set(p.x,.04,p.z);else dummy.position.set(0,-9,0);dummy.updateMatrix();blobs.setMatrixAt(i,dummy.matrix)}
 blobs.instanceMatrix.needsUpdate=true;
};
// 5) resolución automática según los cuadros por segundo del teléfono
let step=0,frames=0,since=0,prev=0;
const scales=()=>opts.gfx==0?[2,1.5,1.25,1,.85]:[1.25,1,.85,.72,.6];
const setRes=()=>R.setPixelRatio(Math.min(devicePixelRatio,scales()[step]));
const gfx2=applyGfx;applyGfx=function(){gfx2();setRes()};
(function watch(now){
 requestAnimationFrame(watch);const ms=now-prev;prev=now;
 if(!(ms>0&&ms<300)||!M||paused||!menu.hidden){since=frames=0;return}
 since+=ms;frames++;
 if(since>2000){const fps=frames/since*1000;if(fps<45&&step<4){step++;setRes()}since=frames=0}
})(0);
applyGfx();
