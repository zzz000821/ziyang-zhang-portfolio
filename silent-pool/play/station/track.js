import * as THREE from 'three';

const segmentNames=new Set(['COL_Ground_003','COL_Ground_004']);
const segmentSpacing=6.407;
const missingSegments=76;

export function restoreTrackInstances(model) {
 model.updateMatrixWorld(true);
 const sources=[];
 model.traverse(object=>{
  if(object.isMesh&&segmentNames.has(object.name.replace(/^_+/,'')))sources.push(object);
 });
 const offset=new THREE.Matrix4();
 const matrix=new THREE.Matrix4();
 let trackEnd=Infinity;
 for(const source of sources){
  const bounds=new THREE.Box3().setFromObject(source);
  if(bounds.max.z-bounds.min.z>segmentSpacing*2){
   trackEnd=Math.min(trackEnd,bounds.min.z);
   continue;
  }
  trackEnd=Math.min(trackEnd,bounds.min.z-missingSegments*segmentSpacing);
  for(let first=1;first<=missingSegments;first+=8){
   const count=Math.min(8,missingSegments-first+1);
   const track=new THREE.InstancedMesh(source.geometry,source.material,count);
   track.name='Track segment repeats';
   for(let i=0;i<count;i++){
    offset.makeTranslation(0,0,-(first+i)*segmentSpacing);
    matrix.multiplyMatrices(offset,source.matrixWorld);
    track.setMatrixAt(i,matrix);
   }
   track.computeBoundingSphere();
   model.parent.add(track);
  }
 }
 return trackEnd;
}

export function addDistantRailway(scene,trackEnd) {
 if(!Number.isFinite(trackEnd)||trackEnd<=-290)return;
 const nearZ=trackEnd+2;
 const farZ=-321;
 const sections=28;
 const haze=new THREE.Color(0x282d45);
 const scenery=new THREE.Group();
 scenery.name='Distant railway scenery';

 function drawRibbon(left,right,nearColor,fadeStart,roadbed=false){
  const positions=[],colors=[],indices=[];
  const base=new THREE.Color(nearColor);
  for(let i=0;i<=sections;i++){
   const z=THREE.MathUtils.lerp(nearZ,farZ,i/sections);
   const bend=THREE.MathUtils.smoothstep(-z,221,315)*9;
   const fade=THREE.MathUtils.smoothstep(-z,fadeStart,305);
   const color=base.clone().lerp(haze,fade);
   const overlap=roadbed?.06*(1-THREE.MathUtils.smoothstep(-z,197,200)):0;
   positions.push(left.x+bend,left.y-overlap,z,right.x+bend,right.y-overlap,z);
   colors.push(color.r,color.g,color.b,color.r,color.g,color.b);
   if(i<sections){
    const a=i*2;
    indices.push(a,a+1,a+2,a+1,a+3,a+2);
   }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  scenery.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true})));
 }

 const verge=[{x:-22,y:2.15},{x:-18,y:3.39},{x:-.7,y:3.39},{x:2.65,y:2.15}];
 drawRibbon(verge[0],verge[1],0x181722,227,true);
 drawRibbon(verge[1],verge[2],0x1a1b23,227,true);
 drawRibbon(verge[2],verge[3],0x181722,227,true);
 for(const x of [-13.65,-10.65,-7.5,-4.5]){
  drawRibbon({x:x-.10,y:3.86},{x:x+.10,y:3.86},0x343744,215);
 }
 scene.add(scenery);
}
