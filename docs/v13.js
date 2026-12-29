// Pases al pie, movimiento natural y tiros potentes
const kick0=kick;kick=function(p,dx,dz,speed,lift){ball.to=null;kick0(p,dx,dz,speed,lift)};
const receive1=receive;receive=function(p,q){M.rec=q;receive1(p,q)};
const pass0=pass;pass=function(p){M.rec=null;pass0(p);ball.to=M.rec};
const action3=action;action=function(a,pow){
 if(M)M.rec=null;action3(a,pow);
 if(a=='lob'&&M&&M.rec)ball.to=M.rec;
};
shoot=function(p,pow){
 const d=p.s?-1:1,side=!p.s&&Math.abs(input.z)>.3?Math.sign(input.z):(Math.random()<.5?-1:1);
 const tz=side*(2+Math.random())+(100-p.r)/100*(p.s?DIFF[opts.diff].err:1)*7*(Math.random()-.5);
 const dx=d*52.5-p.x,dz=tz-p.z,far=Math.hypot(dx,dz),speed=34+pow*18,T=far/speed*1.04;
 const h=pow>.96&&Math.random()<.35?3.4:.9+pow*1.35;
 M.shots[p.s]++;kick(p,dx,dz,speed,(h-.45+9*T*T)/T);p.anim={k:'kick',t:.45};
 M.shake=.3+pow*.5;crowd(.18);tone('triangle',120,35,.22,.6);talk('¡Cañonazo de '+p.name+'!',true);
};
const render0=R.render.bind(R);R.render=(s,c)=>{if(M&&M.shake>0){c.position.y+=(Math.random()-.5)*M.shake;c.position.x+=(Math.random()-.5)*M.shake}render0(s,c)};
const update4=update;update=function(dt){
 update4(dt);if(!M)return;M.shake-=dt*1.6;
 const q=ball.to;if(!q)return;
 if(ball.owner||M.wait>0||!M.players.includes(q)){ball.to=null;return}
 // el balón corrige su rumbo hacia los pies del receptor
 const x=q.x-ball.x,z=q.z-ball.z,l=Math.hypot(x,z)||1,v=Math.max(13,Math.hypot(ball.vx,ball.vz)),k=Math.min(1,dt*9);
 ball.vx+=(x/l*v-ball.vx)*k;ball.vz+=(z/l*v-ball.vz)*k;
};
// inercia: aceleran, frenan y giran de forma progresiva
const move2=move;move=function(p,dx,dz,speed,dt){
 const l=Math.hypot(dx,dz),s=l>1?1/l:1,k=Math.min(1,dt*(M&&p==M.ctl?11:5.5));
 p.ux=(p.ux||0)+(dx*s-(p.ux||0))*k;p.uz=(p.uz||0)+(dz*s-(p.uz||0))*k;
 const before=Math.atan2(p.fx,p.fz);
 move2(p,p.ux,p.uz,speed*(.94+(p.i%5)*.03),dt);
 if(p.slide>0||p.fallen>0||p.trick||p.anim&&p.anim.k=='dive'&&p.anim.t>0)return;
 let turn=Math.atan2(p.fx,p.fz)-before;turn=Math.atan2(Math.sin(turn),Math.cos(turn));
 p.bank=(p.bank||0)+(clamp(-turn/dt*.05,-.22,.22)-(p.bank||0))*Math.min(1,dt*8);p.g.rotation.z=p.bank;
 const h=p.g.human;if(!h)return;
 // mirar el balón y acompañar el golpeo con el cuerpo
 let look=Math.atan2(ball.x-p.x,ball.z-p.z)-Math.atan2(p.fx,p.fz);look=Math.atan2(Math.sin(look),Math.cos(look));
 h.bone.Head.rotation.y+=clamp(look,-.9,.9)*.8;
 const a=p.anim;if(a&&a.k=='kick'&&a.t>0){const w=Math.sin(Math.min(1,a.t/.45)*Math.PI);h.bone.Spine1.rotation.x+=w*.3;h.bone.Spine1.rotation.y+=w*.4;h.bone.LeftArm.rotation.z+=w*.7;h.bone.RightArm.rotation.z-=w*.4}
};
