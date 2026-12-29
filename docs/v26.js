// Cuerpo humano continuo (sustituye al maniquí), FPS y medidor
if(opts.fps==null)opts.fps=0;
// anillos: [huesoA,huesoB,t,ancho,fondo,color,pesos] en metros
const BODY=[
 {n:16,cap:1,r:[['Hips','Spine',-1.1,.11,.08,'shorts','Hips'],['Hips','Spine',0,.15,.11,'shorts','Hips'],['Spine','Spine1',.1,.14,.096,'shirt','Spine'],['Spine1','Spine2',.2,.14,.1,'shirt','Spine1'],['Spine2','Neck',0,.17,.118,'shirt','Spine2'],['Spine2','Neck',.5,.19,.112,'shirt','Spine2'],['Spine2','Neck',.86,.15,.085,'shirt','Spine2'],['Neck','Head',0,.066,.064,'trim','Neck'],['Neck','Head',1,.052,.056,'skin','Head']]},
 ...['Left','Right'].flatMap(s=>{const U=s+'UpLeg',L=s+'Leg',F=s+'Foot',T=s+'ToeBase',S=s+'Shoulder',A=s+'Arm',E=s+'ForeArm',H=s+'Hand',M=s+'HandMiddle1';return[
  {n:10,cap:1,r:[[U,L,-.04,.09,.095,'shorts','Hips|'+U],[U,L,.3,.088,.093,'shorts',U],[U,L,.6,.074,.08,'shorts',U],[U,L,.64,.064,.07,'skin',U],[U,L,.9,.05,.054,'skin',U],[U,L,1,.052,.056,'skin',U+'|'+L],[L,F,.08,.054,.058,'trim',L],[L,F,.2,.057,.063,'shirt',L],[L,F,.38,.057,.067,'shirt',L],[L,F,.75,.038,.043,'shirt',L],[L,F,1,.037,.042,'shirt',L+'|'+F],[F,T,.5,.05,.048,'boot',F],[F,T,1,.052,.036,'boot',F+'|'+T],[F,T,1.55,.03,.02,'boot',T]]},
  {n:8,cap:1,r:[[S,A,.55,.075,.075,'shirt',S],[A,E,.08,.072,.072,'shirt',A],[A,E,.5,.056,.056,'shirt',A],[A,E,.58,.046,.046,'trim',A],[A,E,.62,.042,.043,'skin',A],[A,E,1,.034,.036,'skin',A+'|'+E],[E,H,.25,.046,.046,'skin',E],[E,H,1,.024,.022,'skin',E+'|'+H],[H,M,.9,.045,.022,'glove',H],[H,M,1.8,.022,.012,'glove',H]]}]})];
function buildBody(mesh,col){
 const sk=mesh.skeleton,names=sk.bones.map(b=>b.name.replace('mixamorig','')),at={};
 const P=n=>at[n]||(at[n]=new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[names.indexOf(n)].clone().invert()));
 const unit=P('LeftLeg').distanceTo(P('LeftFoot'))/.42,up=P('Head').clone().sub(P('Hips')).normalize(),right=P('RightArm').clone().sub(P('LeftArm')).normalize();
 const pos=[],nor=[],clr=[],si=[],sw=[],inv=mesh.bindMatrix.clone().invert();
 const put=v=>{const p=v.p.clone().applyMatrix4(inv),n=v.n.clone().transformDirection(inv);pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);const[a,b]=v.w;si.push(a,b??a,0,0);sw.push(b==null?1:.5,b==null?0:.5,0,0)};
 const tri=(a,b,c,k)=>{const f=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)),out=a.n.clone().add(b.n).add(c.n);for(const v of f.dot(out)<0?[a,c,b]:[a,b,c]){put(v);clr.push(k.r,k.g,k.b)}};
 for(const tube of BODY){
  const rings=tube.r.map(([a,b,t,w,d,c,bones])=>{
   const A=P(a),axis=P(b).clone().sub(A),centre=A.clone().addScaledVector(axis,t);axis.normalize();
   const ref=Math.abs(axis.dot(right))>.7?up:right,u=ref.clone().addScaledVector(axis,-ref.dot(axis)).normalize(),v=axis.clone().cross(u);
   const idx=bones.split('|').map(n=>names.indexOf(n));
   return{c,centre,axis,w:idx,v:Array.from({length:tube.n},(_,j)=>{const q=j/tube.n*Math.PI*2,x=Math.cos(q),y=Math.sin(q);
    return{p:centre.clone().addScaledVector(u,x*w*unit).addScaledVector(v,y*d*unit),n:u.clone().multiplyScalar(x/w).addScaledVector(v,y/d).normalize(),w:idx}})};
  });
  for(let i=1;i<rings.length;i++){const a=rings[i-1],b=rings[i];
   for(let j=0;j<tube.n;j++){const k=(j+1)%tube.n,key=tube.n==16&&b.c=='shirt'&&col.stripe&&(j>>1)%2?'stripe':b.c,c=col[key]||col.skin;
    tri(a.v[j],a.v[k],b.v[k],c);tri(a.v[j],b.v[k],b.v[j],c)}}
  for(const [r,s,t] of [[rings[0],-1,rings[1]],[rings[rings.length-1],1,rings[rings.length-2]]]){
   const tip={p:r.centre,n:r.centre.clone().sub(t.centre).normalize(),w:r.w},c=col[r.c]||col.skin;
   for(let j=0;j<tube.n;j++){const a={...r.v[j],n:tip.n},b={...r.v[(j+1)%tube.n],n:tip.n};tri(tip,a,b,c)}}
 }
 const g=new THREE.BufferGeometry();
 for(const[k,v,n]of[['position',pos,3],['normal',nor,3],['color',clr,3],['skinWeight',sw,4]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));return g;
}
const make3=makePlayer;makePlayer=function(shirt,shorts,name,num){
 const g=make3(shirt,shorts,name,num);if(!g.human)return g;
 let h=0;for(const ch of name)h=(h*31+ch.charCodeAt(0))>>>0;
 const old=[];g.traverse(o=>{if(o.isSkinnedMesh)old.push(o)});
 const src=old[0],C=c=>new THREE.Color(c),key=['body',shirt,shorts,h%5,num==1,num%2].join();
 const col={shirt:C(shirt),shorts:C(shorts),trim:C(shorts),skin:C(SKIN[h%5]),boot:C(num%2?0xe8ff3a:0x151515),glove:C(num==1?0xffffff:SKIN[h%5]),stripe:STRIPES[shirt]?C(STRIPES[shirt]):null};
 const body=new THREE.SkinnedMesh(kits[key]||(kits[key]=buildBody(src,col)),new THREE.MeshLambertMaterial({vertexColors:true}));
 body.position.copy(src.position);body.quaternion.copy(src.quaternion);body.scale.copy(src.scale);src.parent.add(body);body.bind(src.skeleton,src.bindMatrix);
 body.castShadow=true;body.frustumCulled=false;for(const o of old)o.parent.remove(o);
 // subir la cabeza para que se vea el cuello
 const head=g.human.bone.Head.children.filter(c=>c.isMesh),face=head.find(c=>c.material.map);
 if(face){const dy=face.position.y*.6;for(const c of head)c.position.y+=dy}
 g.human.act.idle.time=(h%97)/50;g.human.bone.Head.scale.setScalar(.6);return g;
};
const animate2=animate;animate=function(p,dt,v){
 animate2(p,dt,v);const h=p.g.human;if(!h||!p.g.visible)return;
 h.bone.Head.scale.setScalar(.6);
 h.bone.Spine2.rotation.x+=Math.sin(performance.now()/420+p.i)*.025; // respiración
};
// medidor de FPS
const meter=document.createElement('div');meter.id='fps';document.body.appendChild(meter);
let n=0,t0=0;(function count(now){requestAnimationFrame(count);n++;if(now-t0>1000){if(opts.fps)meter.textContent=Math.round(n*1000/(now-t0))+' FPS';n=0;t0=now}meter.hidden=!opts.fps})(0);
