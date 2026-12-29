// Gráficos máximos: sombras nítidas que siguen la jugada, césped detallado y luz de relleno
const fill=new THREE.DirectionalLight(0xbfd4ff,.35);fill.position.set(-40,30,-20);scene.add(fill,sun.target);
const grass=scene.children.find(o=>o.isMesh&&o.geometry.type=='PlaneGeometry'&&o.material.map);
const lowMat=grass.material;
const highMat=new THREE.MeshLambertMaterial({map:tex(2048,1390,c=>{
 c.drawImage(lowMat.map.image,0,0,2048,1390);
 for(let i=0;i<90000;i++){c.fillStyle=['#0d3d1440','#9be07a30','#1f6b2a40'][i%3];c.fillRect(Math.random()*2048,Math.random()*1390,2,3+Math.random()*5)}})});
highMat.map.anisotropy=R.capabilities?R.capabilities.getMaxAnisotropy():8;
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:5,far:140});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;
const gfx0=applyGfx;applyGfx=function(){
 gfx0();const hi=!opts.gfx,size=hi?4096:1024;
 R.setPixelRatio(Math.min(devicePixelRatio,hi?3:1));
 if(sun.shadow.mapSize.x!=size){sun.shadow.mapSize.set(size,size);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 grass.material=hi?highMat:lowMat;fill.visible=hi;
};
const start4=startMatch;startMatch=function(a,b,done){
 start4(a,b,done);scene.fog=opts.gfx?null:new THREE.Fog(scene.background.getHex(),110,260);
};
const update5=update;update=function(dt){
 update5(dt);sun.position.set(camX+18,45,28);sun.target.position.set(camX,0,0);
};
applyGfx();
