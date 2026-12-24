import * as THREE from 'three';

export function fillTracksideSlope(model, floor) {
 const cards=[];
 model.updateMatrixWorld(true);
 model.traverse(object=>{
  if(object.isMesh&&/^Flowers.and.grass.*crossed.vertical.cards/i.test(object.name))cards.push(object);
 });
 if(!cards.length)return;

 let seed=1207;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const placements=cards.map(()=>[]);
 const point=new THREE.Object3D();
 for(let z=-28;z<=24;z+=3.5){
  for(let x=-47;x<=-19;x+=3.5){
   const px=Math.min(-19,x+(random()-.5)*2.4);
   const pz=z+(random()-.5)*2.4;
   const y=floor(px,pz,13);
   if(!Number.isFinite(y)||y<3.8||random()<.12)continue;
   point.position.set(px,y-.12,pz);
   point.rotation.y=random()*Math.PI*2;
   point.scale.setScalar(.48+random()*.52);
   point.updateMatrix();
   placements[Math.floor(random()*cards.length)].push(point.matrix.clone());
  }
 }
 for(const [index,matrices] of placements.entries()){
  if(!matrices.length)continue;
  const source=cards[index];
  const geometry=source.geometry.clone().applyMatrix4(source.matrixWorld);
  geometry.computeBoundingBox();
  const box=geometry.boundingBox;
  geometry.translate(-(box.min.x+box.max.x)/2,-box.min.y,-(box.min.z+box.max.z)/2);
  const plants=new THREE.InstancedMesh(geometry,source.material,matrices.length);
  plants.name='Trackside slope vegetation';
  matrices.forEach((matrix,i)=>plants.setMatrixAt(i,matrix));
  plants.computeBoundingSphere();
  model.parent.add(plants);
 }
}
