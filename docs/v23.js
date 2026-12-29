// Liberar la memoria gráfica de los jugadores que ya no se usan (antes se acumulaba)
const remove0=scene.remove.bind(scene);
scene.remove=function(...list){
 for(const g of list)if(g.limbs){
  if(g.human)g.human.mixer.stopAllAction();
  g.traverse(o=>{if(!o.isMesh)return;if(o.isSkinnedMesh)o.skeleton.dispose();else o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose()});
 }
 return remove0(...list);
};
const start7=startMatch;startMatch=function(a,b,done){for(const k in kits){kits[k].dispose();delete kits[k]}start7(a,b,done)};
