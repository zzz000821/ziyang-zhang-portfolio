import * as T from 'three';
export function createPassengers(scene,floor,config){
 const box=new T.BoxGeometry();
 const head=new T.IcosahedronGeometry(.56,0);
 const shade=new T.MeshLambertMaterial({color:0x252830});
 return config.map(actor=>{
  const group=new T.Group();
  const coat=new T.MeshLambertMaterial({color:actor.color});
  for(const [geo,material,x,y,sx,sy,sz] of [
   [box,coat,0,2.95,1.32,1.85,.68],[head,coat,0,4.35,1,1.1,1],
   [box,coat,-.78,2.8,.31,1.55,.43],[box,coat,.78,2.8,.31,1.55,.43],
   [box,shade,-.37,1,.48,2,.52],[box,shade,.37,1,.48,2,.52]
  ]){
   const mesh=new T.Mesh(geo,material);
   mesh.position.set(x,y,0);
   mesh.scale.set(sx,sy,sz);
   group.add(mesh);
  }
  const move=()=>{const [x,z]=actor.position;group.position.set(x,floor(x,z,6),z);group.rotation.y=actor.yaw;group.scale.setScalar(actor.scale);};
  move();
  scene.add(group);
  return {...actor,actor,group,move,point:()=>group.position.clone().add(new T.Vector3(0,3.3*actor.scale,0))};
 });
}
export function createInteraction(){
 const ray=new T.Raycaster();
 const direction=new T.Vector3();
 const delta=new T.Vector3();
 return (camera,targets)=>{
  camera.updateMatrixWorld();
  camera.getWorldDirection(direction);
  ray.set(camera.position,direction);
  let best=null,score=-Infinity;
  for(const item of targets){
   if(item.enabled&&!item.enabled())continue;
   const point=item.point();
   delta.subVectors(point,camera.position);
   const distance=delta.length();
   if(distance>item.range||distance===0)continue;
   const facing=direction.dot(delta.multiplyScalar(1/distance));
   if(item.mesh){
    item.mesh.updateMatrixWorld(true);
    if(!ray.intersectObject(item.mesh).length)continue;
   }else if(facing<.83&&(item.label!=='Talk'||distance>4.5))continue;
   const rank=facing-distance*.025;
   if(rank>score){best=item;score=rank;}
  }
  return best;
 };
}
