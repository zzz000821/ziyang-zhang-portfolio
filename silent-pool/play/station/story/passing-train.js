import * as T from 'three';

export function makePassingTrain(scene,floor){
 const grass=[];
 scene.traverse(mesh=>{
  if(!mesh.isMesh||!(/^Flowers.and.grass.*crossed.vertical.cards/i.test(mesh.name)||mesh.name==='Trackside slope vegetation'))return;
  const original=mesh.material;
  const fadeMaterial=original.clone();
  fadeMaterial.alphaHash=true;
  grass.push({mesh,original,fadeMaterial,baseY:mesh.position.y,visible:mesh.visible});
 });
 function fadeGrass(progress){
  for(const {mesh,original,fadeMaterial,baseY,visible} of grass){
   mesh.visible=visible&&progress<1;
   mesh.position.y=baseY-progress*.85;
   mesh.material=progress>0?fadeMaterial:original;
   fadeMaterial.opacity=original.opacity*(1-progress);
   fadeMaterial.alphaTest=original.alphaTest*(1-progress);
  }
 }
 const geometry=new T.BoxGeometry();
 function material(color){return new T.MeshLambertMaterial({color});}
 const steel=material(0x26302d), trim=material(0x111717);
 const glass=new T.MeshBasicMaterial({color:0x8d7652});
 const train=new T.Group();
 train.visible=false;
 scene.add(train);
 function part(group,mat,size,position,shape=geometry){
  const mesh=new T.Mesh(shape,mat);
  mesh.scale.set(...size);
  mesh.position.set(...position);
  group.add(mesh);
  return mesh;
 }
 const x=-5.2;
 const ground=floor(x,0,5.5);
 train.position.set(x,Number.isFinite(ground)?ground:3.4,0);
 for(let car=0;car<4;car++){
  const z=-car*29;
  part(train,steel,[4.8,8.6,27],[0,4.95,z]);
  part(train,trim,[4.95,.65,27],[0,9.55,z]);
  part(train,trim,[4.3,1.2,26],[0,.64,z]);
  for(const side of [-1,1]){
   for(let window=0;window<6;window++){
    const windowZ=z+(window-2.5)*4;
    part(train,trim,[.13,3.05,3.05],[2.41*side,6.45,windowZ]);
    part(train,glass,[.10,2.55,2.55],[2.49*side,6.45,windowZ]);
   }
  }
 }
 part(train,glass,[2.2,.42,.11],[0,4,13.56]);
 const house=new T.Group();
 house.visible=false;
 const houseX=-95,houseZ=20;
 const houseGround=floor(houseX,houseZ,20);
 house.position.set(houseX,Number.isFinite(houseGround)?houseGround:10.9,houseZ);
 house.scale.setScalar(.95);
 scene.add(house);
 const wall=material(0x443730), roof=material(0x241f21);
 part(house,wall,[10,7.8,13],[0,3.9,0]);
 const roofShape=new T.CylinderGeometry(1,1,1,3);
 const gable=part(house,roof,[7.55,14,4],[0,8.8,0],roofShape);
 gable.rotation.x=Math.PI/2;
 part(house,roof,[1.2,4,1.2],[1.8,9.6,-3.6]);
 const window=new T.MeshBasicMaterial({color:0x000000});
 for(const z of [-3.4,2.8]){
  part(house,window,[.09,2.3,2.1],[5.05,4.25,z]);
  part(house,trim,[.12,.10,2.1],[5.11,4.25,z]);
  part(house,trim,[.12,2.3,.10],[5.11,4.25,z]);
 }
 const glowCanvas=document.createElement('canvas');
 glowCanvas.width=glowCanvas.height=64;
 const glowContext=glowCanvas.getContext('2d');
 const glowGradient=glowContext.createRadialGradient(32,32,0,32,32,32);
 glowGradient.addColorStop(0,'rgba(255,226,162,.77)');
 glowGradient.addColorStop(.27,'rgba(255,166,67,.40)');
 glowGradient.addColorStop(.65,'rgba(255,123,36,.11)');
 glowGradient.addColorStop(1,'rgba(255,123,36,0)');
 glowContext.fillStyle=glowGradient;
 glowContext.fillRect(0,0,64,64);
 const glowMaterial=new T.SpriteMaterial({map:new T.CanvasTexture(glowCanvas),opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 const glow=new T.Sprite(glowMaterial);
 glow.position.set(5.85,4.8,0);
 glow.scale.set(8,8,1);
 house.add(glow);
 const porch=new T.PointLight(0xffba73,0,21,2);
 porch.position.set(5.7,4.8,0);
 house.add(porch);
 const houseFocus=house.localToWorld(new T.Vector3(5,4.5,0));
 return {
  houseFocus,
  update(seconds,playerZ){
   train.visible=seconds>=2.2&&seconds<9.1;
   if(train.visible)train.position.z=playerZ-137+(seconds-2.2)*57;
   fadeGrass(T.MathUtils.smoothstep(seconds,5.1,6.0));
   // The second carriage covers the view across the tracks as the house appears.
   const light=T.MathUtils.smoothstep(seconds,5.1,6.0);
   house.visible=light>0;
   window.color.set(0xffc179).multiplyScalar(light);
   porch.intensity=42*light;
   glowMaterial.opacity=light;
  },
  reset(){train.visible=house.visible=false;porch.intensity=0;fadeGrass(0);}
 };
}
