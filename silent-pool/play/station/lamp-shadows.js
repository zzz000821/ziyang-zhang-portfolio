import * as THREE from 'three';

export function addStationLightShadows(renderer, scene, model, rig) {
 let source;
 rig.traverse(light=>{
  if(light.isPointLight&&Math.abs(light.position.z+13.13)<.08&&light.position.y>20)source=light;
 });
 if(!source)return;

 const position=source.getWorldPosition(new THREE.Vector3());
 const spot=new THREE.SpotLight(source.color,source.intensity*2.5,38,.45,.60,2);
 spot.name='Platform lamp with shadows';
 spot.position.copy(position);
 spot.target.position.set(position.x-3.0,5.53,position.z);
 spot.castShadow=true;
 spot.shadow.mapSize.set(1024,1024);
 spot.shadow.bias=-.00025;
 spot.shadow.normalBias=.045;
 spot.shadow.camera.near=.35;
 spot.shadow.camera.far=38;
 source.intensity*=.32;
 scene.add(spot,spot.target);
 rig.traverse(light=>{
  if(!light.isPointLight||light===source)return;
  if(light.position.y<20)return;
  const poleSpot=new THREE.SpotLight(light.color,light.intensity*2.0,36,.52,.74,2);
  poleSpot.position.copy(light.getWorldPosition(new THREE.Vector3()));
  poleSpot.target.position.set(poleSpot.position.x-3,5.53,poleSpot.position.z);
  light.intensity*=.6;
  scene.add(poleSpot,poleSpot.target);
 });

 model.updateMatrixWorld(true);
 const coverage=new THREE.Box3(
  new THREE.Vector3(-1,4,position.z-13),new THREE.Vector3(19,position.y,position.z+13)
 );
 const bounds=new THREE.Box3();
 model.traverse(mesh=>{
  if(!mesh.isMesh||/^_?COL_(Boundary|Obstacle)/.test(mesh.name))return;
  bounds.setFromObject(mesh);
  if(!bounds.intersectsBox(coverage))return;
  mesh.receiveShadow=true;
  if(bounds.max.y>6.1&&bounds.max.x-bounds.min.x<25&&bounds.max.z-bounds.min.z<40){
   mesh.castShadow=true;
  }
 });
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 renderer.shadowMap.needsUpdate=true;
}
