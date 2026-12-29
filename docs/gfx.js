// Gráficos altos, faltas, tarjetas y penales
if(opts.gfx==null)opts.gfx=0;
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.2;
const points=scene.children.find(o=>o.isPoints);points.visible=false;
const fans=new THREE.Group();scene.add(fans);
(function extras(){
 const pos=points.geometry.attributes.position,col=points.geometry.attributes.color,n=pos.count,o=new THREE.Object3D(),k=new THREE.Color();
 const body=new THREE.InstancedMesh(box(.55,.65,.4),mat(0xffffff),n),head=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.23),mat(0xd9a074),n);
 for(let i=0;i<n;i++){o.position.set(pos.getX(i),pos.getY(i),pos.getZ(i));o.updateMatrix();body.setMatrixAt(i,o.matrix);body.setColorAt(i,k.setRGB(col.getX(i),col.getY(i),col.getZ(i)));o.position.y+=.5;o.updateMatrix();head.setMatrixAt(i,o.matrix)}
 fans.add(body,head);
 mesh(box(152,.5,10),0x1b2338,0,16,-59);for(const s of[-1,1])mesh(box(10,.5,96),0x1b2338,s*76,16,-9);
 const glow=new THREE.SpriteMaterial({map:tex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);if(!g)return;g.addColorStop(0,'#ffffffff');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64)}),blending:THREE.AdditiveBlending,depthWrite:false});
 for(const x of[-66,66])for(const z of[-52,44]){const s=new THREE.Sprite(glow);s.position.set(x,30,z+1);s.scale.set(16,12,1);scene.add(s)}
 const led=tex(1024,32,c=>{c.fillStyle='#06122b';c.fillRect(0,0,1024,32);c.fillStyle='#d8ff3e';c.font='bold 24px sans-serif';for(let x=0;x<1024;x+=256)c.fillText('VOLEA 27',x+30,25)});
 mesh(new THREE.PlaneGeometry(104,1.4),new THREE.MeshBasicMaterial({map:led}),0,.8,-36.4);
 const v=[];for(const s of[-1,1]){const x=s*54;for(let z=-3.6;z<=3.7;z+=.4)v.push(x,0,z,x,2.44,z,x,2.44,z,s*52,2.44,z);for(let y=0;y<=2.45;y+=.35)v.push(x,y,-3.66,x,y,3.66)}
 const net=new THREE.BufferGeometry();net.setAttribute('position',new THREE.Float32BufferAttribute(v,3));scene.add(new THREE.LineSegments(net,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.5})));
 for(const x of[-52,52])for(const z of[-34,34]){mesh(box(.08,1.5,.08),0xffffff,x,.75,z);mesh(box(.6,.4,.05),0xff3b30,x+.3,1.3,z)}
 ballMesh.material=new THREE.MeshPhongMaterial({shininess:60,map:tex(256,128,c=>{c.fillStyle='#fff';c.fillRect(0,0,256,128);c.fillStyle='#111';for(let i=0;i<14;i++){c.beginPath();c.arc((i*55)%256,20+(i%3)*44,11,0,7);c.fill()}})});
 ballMesh.geometry=new THREE.SphereGeometry(.42,20,14);ballMesh.castShadow=true;
})();
function applyGfx(){const hi=!opts.gfx;R.setPixelRatio(Math.min(devicePixelRatio,hi?2:1));R.shadowMap.enabled=hi;sun.castShadow=hi;fans.visible=hi;points.visible=!hi}

function animate(p,dt,v){
 const g=p.g;g.rotation.order='YXZ';g.rotation.x=Math.min(.22,v*.022);g.rotation.z=0;
 const a=p.anim;if(!a||a.t<=0)return;a.t-=dt;
 if(a.k=='kick')g.limbs[1].rotation.x=a.t>.18?.9:-1.5;
 if(a.k=='slide'){g.rotation.x=-1.15;g.position.y=.35;g.limbs[1].rotation.x=-.5}
 if(a.k=='dive'){g.rotation.z=a.side*1.35;g.position.y=.9;g.limbs.slice(2).forEach(m=>m.rotation.x=-3)}
}
function foul(off,vic){
 off.cd=1.5;M.fouls[off.s]++;whistle();let msg='Falta de '+off.name;
 const r=Math.random();
 if(!off.keeper&&r<.3){const red=!(typeof small!='undefined'&&small)&&(r<.02||off.yellow);off.yellow=true;M.cards[off.s]++;msg=(red?'🟥 ':'🟨 ')+off.name;
  if(red){scene.remove(off.g);M.players=M.players.filter(p=>p!=off);if(M.ctl==off)M.ctl=null}}
 const d=vic.s?-1:1;
 if(vic.x*d>36&&Math.abs(vic.z)<20)return startPenalty(vic);
 give(vic);vic.cd=1;M.wait=1.2;if(!vic.s)M.ctl=vic;say(msg);
 for(const p of M.players)if(p.s!=vic.s&&dist(p,vic)<9){p.x=clamp(vic.x+d*9,-49,49)}
}
function startPenalty(vic){
 const d=vic.s?-1:1,keeper=M.players.find(p=>p.s!=vic.s&&p.keeper);
 M.players.forEach((p,i)=>{if(p!=vic&&p!=keeper){p.x=d*(30-i%3*2);p.z=(i%11)*3.6-18}p.anim=null});
 keeper.x=d*51.5;keeper.z=0;keeper.fx=-d;keeper.fz=0;vic.x=d*39.5;vic.z=0;vic.fx=d;vic.fz=0;
 give(vic);ball.x=d*41;ball.z=0;ball.y=.45;M.ctl=vic.s?keeper:vic;M.pen={taker:vic,keeper,t:vic.s?3:8,d};
 say(vic.s?'¡Penal! Palanca ↑↓ para lanzarte':'¡Penal! Apunta ↑↓ y pulsa Tiro');
}
function penKick(){
 const P=M.pen;if(P.go)return;const user=!P.taker.s;
 P.z=user?input.z*3+(Math.random()-.5):[-2.8,0,2.8][Math.random()*3|0];P.go=.55;P.user=user;
 ball.owner=null;M.shots[P.taker.s]++;P.taker.anim={k:'kick',t:.3};sfxKick();
}
function penalty(dt){
 const P=M.pen,k=P.keeper;M.players.forEach(p=>move(p,0,0,0,dt));
 if(!P.go){P.t-=dt;ball.x=P.d*41;ball.z=0;if(P.t<=0)penKick();return}
 if(P.kz==null){P.kz=P.user?[-2.6,0,2.6][Math.random()*3|0]:input.z*2.8;k.anim={k:'dive',t:.9,side:Math.sign(P.kz)||0}}
 const f=Math.min(1,dt/P.go);ball.x+=(P.d*52.6-ball.x)*f;ball.z+=(P.z-ball.z)*f;k.z+=(P.kz-k.z)*Math.min(1,dt*7);
 if((P.go-=dt)>0)return;M.pen=null;
 if(M.so)return soResult(P,Math.abs(P.z-P.kz)>=1.3&&Math.abs(P.z)<=3.66);
 if(Math.abs(P.z-P.kz)<1.3){give(k);k.cd=1.5;say('¡Penal atajado!');crowd(.3)}
 else if(Math.abs(P.z)>3.66){give(k);k.cd=1.5;say('¡Fuera!')}
 else goal(P.taker.s,P.taker);
}
function goal(s,sc){M.goals[s]++;say('¡GOOOL! '+(sc?sc.name:M.teams[s].n));M.cele={p:sc,s,t:3};ball.owner=null;ball.vx=ball.vy=ball.vz=0;whistle();crowd(.45)}
