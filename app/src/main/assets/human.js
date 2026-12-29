// Futbolistas humanos (modelo Xbot + animaciones de captura). Solo con gráficos altos.
let proto=null;const kits={};
new THREE.GLTFLoader().parse(Uint8Array.from(atob(MODEL),c=>c.charCodeAt(0)).buffer,'',g=>proto=g,e=>console.error(e));
// Uniforme pintado vértice a vértice: franjas, cuello, mangas cortas, medias y guantes
const STRIPES={'#a3174a':'#12306e','#d62828':'#f4f4f4','#0b8f3a':'#f4f4f4','#c8102e':null,'#1f5fbf':'#f4f4f4','#75c7f0':'#f4f4f4','#4aa3ff':'#f4f4f4','#3a7bd5':'#f4f4f4','#7fd0ff':'#f4f4f4','#1b2f7a':'#8c1232','#1d8c4e':null};
function paint(mesh,col){
 const src=mesh.geometry,g=new THREE.BufferGeometry();g.setIndex(src.index);for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,pos=g.attributes.position,out=[],sk=mesh.skeleton,names=sk.bones.map(b=>b.name.replace('mixamorig',''));
 const at=n=>{const i=names.indexOf(n);return new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[i].clone().invert())};
 const shin=at('LeftLeg').distanceTo(at('LeftFoot')),arm=at('LeftArm').distanceTo(at('LeftForeArm')),hips=at('LeftUpLeg').distanceTo(at('RightUpLeg')),joints={},v=new THREE.Vector3();
 for(let i=0;i<si.count;i++){let j=si.getX(i),w=sw.getX(i);
  if(sw.getY(i)>w){j=si.getY(i);w=sw.getY(i)} if(sw.getZ(i)>w){j=si.getZ(i);w=sw.getZ(i)}
  const n=names[j];v.fromBufferAttribute(pos,i).applyMatrix4(mesh.bindMatrix);
  const d=v.distanceTo(joints[n]||(joints[n]=at(n)));let c=col.shirt;
  if(/Foot|Toe/.test(n))c=col.boot;
  else if(/UpLeg|Hips/.test(n))c=col.shorts;
  else if(/Leg/.test(n))c=d<shin*.16?col.trim:d<shin*.24?col.skin:col.shirt;
  else if(/Hand/.test(n))c=col.glove||col.skin;
  else if(/ForeArm|Head/.test(n))c=col.skin;
  else if(/Neck/.test(n))c=col.trim;
  else if(/Arm/.test(n))c=d>arm*.8?col.skin:d>arm*.65?col.trim:col.shirt;
  else if(col.stripe&&Math.floor(v.x/(hips*.32)+100.5)%2)c=col.stripe;
  out.push(c.r,c.g,c.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(out,3));return g;
}
function faceMap(skin,hair,h){return tex(512,256,c=>{const R=(x,y,w,H,f)=>{c.fillStyle=f;c.fillRect(x,y,w,H)},E=(x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
 R(0,0,512,256,skin);
 if(h&4)E(128,188,44,34,hair+'88');
 for(const x of[101,155]){E(x,116,17,10,'#00000022');E(x,117,13,7,'#fff');E(x,117,6,6,h&1?'#3a2410':'#2d5f8a');E(x,117,3,3,'#000');E(x+2,115,1.5,1.5,'#fff');R(x-17,98,34,6,hair);R(x-14,108,28,2,'#00000055')}
 E(128,146,9,6,'#00000025');E(128,176,21,7,'#a1524a');R(108,175,40,2,'#5a2620')})}
const simple=makePlayer;
makePlayer=function(shirt,shorts,name,num){
 const g=simple(shirt,shorts,name,num);if(opts.gfx==1||!proto)return g;
 let h=0;for(const ch of name)h=(h*31+ch.charCodeAt(0))>>>0;
 const skin=SKIN[h%5],col={shirt:new THREE.Color(shirt),shorts:new THREE.Color(shorts),skin:new THREE.Color(skin),boot:new THREE.Color(num%2?0xe8ff3a:0x111111),trim:new THREE.Color(shorts)};
 if(STRIPES[shirt])col.stripe=new THREE.Color(STRIPES[shirt]);if(num==1)col.glove=new THREE.Color(0xffffff);
 const m=THREE.SkeletonUtils.clone(proto.scene);m.scale.setScalar(1.45);
 const hair=HAIR[(h>>>3)%5];
 for(const c of g.children)if(c.isMesh&&c.material.map&&c.geometry.type=='SphereGeometry'){c.material=new THREE.MeshLambertMaterial({map:faceMap(skin,hair,h)});c.scale.set(.92,1.1,.95)}
 mesh(new THREE.ConeGeometry(.045,.11,8),skin,0,2.39,.3,g).rotation.x=Math.PI/2;
 for(const x of[-.28,.28])mesh(new THREE.SphereGeometry(.065,8,6),skin,x,2.42,0,g).scale.x=.5;
 const old=[...g.children],bone={};g.add(m);g.updateMatrixWorld(true);
 m.traverse(o=>{if(o.isBone)bone[o.name.replace('mixamorig','')]=o;
  if(o.isSkinnedMesh){const key=[shirt,shorts,skin,o.name,num==1,num%2].join();o.material=new THREE.MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x222222});o.castShadow=true;o.frustumCulled=false}});
 // cabeza, cara y pelo siguen al hueso de la cabeza; el dorsal, al pecho
 for(const c of old){if(c.isMesh&&c.position.y>2.2)bone.Head.attach(c);else if(c.isMesh&&c.geometry.type=='PlaneGeometry'){c.position.z=-.23;g.updateMatrixWorld(true);bone.Spine2.attach(c)}else c.visible=false}
 const mixer=new THREE.AnimationMixer(m),act={};
 for(const n of['idle','walk','run']){act[n]=mixer.clipAction(THREE.AnimationClip.findByName(proto.animations,n));act[n].play();act[n].setEffectiveWeight(n=='idle'?1:0)}
 mixer.update(Math.random());g.scale.y=.95+(h%11)/100;g.human={mixer,act,bone};return g;
};
const procedural=animate;
animate=function(p,dt,v){
 procedural(p,dt,v);const h=p.g.human;if(!h)return;
 const run=clamp((v-3)/3,0,1),walk=clamp(v/2,0,1)*(1-run);
 h.act.idle.setEffectiveWeight(Math.max(0,1-run-walk));h.act.walk.setEffectiveWeight(walk);h.act.run.setEffectiveWeight(run);
 h.act.walk.timeScale=clamp(v/2.5,.6,1.8);h.act.run.timeScale=clamp(v/7,.8,1.4);h.mixer.update(dt);
 const a=p.anim;if(a&&a.t>0&&a.k=='kick'){h.bone.RightUpLeg.rotation.x+=KICK*(a.t>.18?-.7:1.2)}
};
let KICK=-1;
