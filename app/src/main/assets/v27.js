// Cabezas con mentón, nariz y orejas; marcaje, portero que sale y rivales que combinan
let headGeo=null;
function buildHead(){
 const parts=[new THREE.SphereGeometry(.3,14,12)],p0=parts[0].attributes.position;
 for(let i=0;i<p0.count;i++){const y=p0.getY(i);if(y<0){const k=(y/.3)**2,f=1-.34*k;p0.setXYZ(i,p0.getX(i)*f,y,p0.getZ(i)*f+(p0.getZ(i)>0?.035*k:0))}}
 parts[0].computeVertexNormals();
 const extra=(r,x,y,z,sx,sy,sz)=>{const g=new THREE.SphereGeometry(r,6,5);g.scale(sx,sy,sz);g.translate(x,y,z);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.75,.5);parts.push(g)};
 extra(.045,0,-.035,.295,.8,1.2,1);extra(.065,-.295,0,0,.5,1.2,.9);extra(.065,.295,0,0,.5,1.2,.9);
 const pos=[],nor=[],uv=[];
 for(const g of parts){const n=g.toNonIndexed();pos.push(...n.attributes.position.array);nor.push(...n.attributes.normal.array);uv.push(...n.attributes.uv.array)}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));out.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return out;
}
const make4=makePlayer;makePlayer=function(...args){
 const g=make4(...args);if(!g.human)return g;
 const face=g.human.bone.Head.children.find(c=>c.isMesh&&c.material.map);
 if(face)face.geometry=headGeo||(headGeo=buildHead());return g;
};
const think0=think;think=function(p,chasers,dt){
 const o=ball.owner,d=p.s?-1:1,speed=(4.8+p.r*.028)*(p.s?DIFF[opts.diff].spd:1);
 if(o&&o.s!=p.s&&!chasers.includes(p)){
  // el portero sale a tapar en el mano a mano
  if(p.keeper&&Math.abs(o.x+d*52)<17&&Math.abs(o.z)<13&&!M.players.some(q=>q.s==p.s&&!q.keeper&&dist(q,o)<3.5))return move(p,o.x-p.x,o.z-p.z,speed*1.1,dt);
  // los defensas marcan al atacante de su zona, del lado de su portería
  if(!p.keeper&&p.i<5){
   const z=form(p.s)[p.i][1]*d;let man=null;
   for(const q of M.players)if(q.s!=p.s&&!q.keeper&&q!=o&&q.x*d<4&&Math.abs(q.z-z)<14&&(!man||dist(p,q)<dist(p,man)))man=q;
   if(man)return move(p,(man.x-d*1.8-p.x)*.7,(man.z+(ball.z-man.z)*.15-p.z)*.7,speed*.95,dt);
  }
 }
 // los rivales buscan al compañero desmarcado
 if(o==p&&p.s&&!p.keeper&&p.cd<=0&&Math.random()<dt*.9){
  const open=M.players.some(q=>q.s==p.s&&q!=p&&!q.keeper&&q.x*d>p.x*d+9&&!M.players.some(e=>e.s!=p.s&&dist(e,q)<6));
  if(open)return opts.diff>1?through(p):pass(p);
 }
 think0(p,chasers,dt);
};
