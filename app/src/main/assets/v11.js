// Mascotas propias y tiros especiales
function mascot(x,type){
 const g=new THREE.Group();g.position.set(x,0,-35.3);scene.add(g);
 const fur=new THREE.MeshLambertMaterial({color:type?0xf4f4f4:0xf2a33a}),kit=new THREE.MeshLambertMaterial({color:0xffffff});
 const ball3=(r,c,px,py,pz)=>mesh(new THREE.SphereGeometry(r,14,10),c,px,py,pz,g);
 ball3(.8,kit,0,1.1,0).scale.y=1.2;ball3(.75,fur,0,2.45,0);
 for(const s of[-1,1]){ball3(type?.3:.27,type?0x222222:fur,s*.55,3.05,0);ball3(.13,0xffffff,s*.27,2.6,.66);ball3(.07,0x111111,s*.27,2.6,.77);
  ball3(.26,fur,s*.95,1.4,.1);ball3(.3,0x222833,s*.4,.25,.2)}
 ball3(.13,0x222222,0,2.3,.75);if(!type)ball3(.9,0xa85a12,0,2.45,-.3);
 return{g,kit,x};
}
const mascots=[mascot(-24,0),mascot(24,1)];
let mt=0;
const start1=startMatch;startMatch=function(a,b,done){start1(a,b,done);mascots.forEach((m,i)=>m.kit.color.set(i?b.c:a.c))};
const update2=update;update=function(dt){
 update2(dt);if(!M)return;mt+=dt;
 mascots.forEach((m,i)=>{const party=M.cele&&M.cele.s==i;m.g.position.y=Math.abs(Math.sin(mt*(party?9:2.5)+i))*(party?2:.25);m.g.rotation.y=party?mt*8:Math.sin(mt+i)*.4});
 if(ball.owner)ball.curve=0;else if(ball.curve){ball.vz+=ball.curve*dt;if(Math.abs(ball.x)>52)ball.curve=0}
};
function special(p,type){
 const d=p.s?-1:1,side=Math.abs(input.z)>.3?Math.sign(input.z):(p.z>0?-1:1),tz=side*(type=='curl'?2.9:1.2);
 const dx=d*52.5-p.x,dist2=Math.hypot(dx,tz-p.z),err=(100-p.r)/100*3*(Math.random()-.5);
 M.shots[p.s]++;crowd(.15);
 if(type=='curl'){const T=Math.max(.35,dist2/26),a=side*7;kick(p,dx,tz+err-p.z-a*T*T/2,dist2/T*1.08,3+T*2);ball.curve=a;talk('¡'+p.name+' la coloca!',true)}
 else{const T=Math.min(1.5,Math.max(.8,dist2/20));kick(p,dx,tz+err-p.z,dist2/T*1.07,(.8+9*T*T)/T);ball.curve=0;talk('¡Vaselina de '+p.name+'!',true)}
}
const action2=action;action=function(a,pow){
 if(a!='curl'&&a!='chip')return action2(a,pow);
 const p=M&&M.ctl;if(p&&free()&&ball.owner==p)special(p,a);
};
for(const [id,label,key] of [['curl','Colocado','y'],['chip','Vaselina','t']]){const b=document.createElement('button');b.id=id;b.textContent=label;$('btns').append(b);b.onpointerdown=()=>action(id);KEYS[key]=id}
