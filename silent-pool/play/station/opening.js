import * as T from 'three';
import {passengers,zones,timetable,puzzle01Code} from './story/config.js';
import {createDialogue} from './story/dialogue.js';
import {createPassengers,createInteraction} from './story/interaction.js';
import {createProps} from './story/props.js';
import {createStationSound} from './story/sound.js';
import {makePassingTrain} from './story/passing-train.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {DRACOLoader} from './vendor/DRACOLoader.js';

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const me=(...lines)=>lines.map(text=>({speaker:'',text}));
const thoughts=['Sorry, what was that?', "I can’t understand what they’re saying...", "Why can’t I understand anyone here?"];

export function createOpening(scene,floor,onNight,redraw,onLights,stationModel,pause,keepView,enterVillage){
 const prompt=document.querySelector('#opening-prompt');
 const curtain=document.querySelector('#opening-curtain');
 const timeCard=document.querySelector('#opening-time');
 const progress=document.querySelector('#opening-progress');
 const dialogue=createDialogue();
 const sound=createStationSound();
 const passingTrain=makePassingTrain(scene,floor);
 const props=createProps(sound);
 const pick=createInteraction();
 const people=createPassengers(scene,floor,structuredClone(passengers));
 function replacePassengerModel(npc,model){
  const bounds=new T.Box3().setFromObject(model);
  const height=bounds.max.y-bounds.min.y;
  if(!Number.isFinite(height)||height<=0)throw new Error('Empty NPC model');
  const scale=4.8/height;
  const center=bounds.getCenter(new T.Vector3());
  const wrapper=new T.Group();
  wrapper.scale.setScalar(scale);
  wrapper.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  wrapper.add(model);
  npc.group.clear();
  npc.group.add(wrapper);
 }
 const passengerLoader=new GLTFLoader();
 const passengersReady=Promise.all(people.filter(npc=>npc.actor.model).map(async npc=>{
  try{
   const {scene:model}=await passengerLoader.loadAsync(npc.actor.model);
   replacePassengerModel(npc,model);
  }catch(error){
   console.warn('Could not load passenger model',npc.actor.model,error);
  }
 }));
 const boxGeometry=new T.BoxGeometry();
 const visited=new Set(),inspected=new Set(),read=new Set();
 const zonesData=structuredClone(zones);
 const differences=[
  {word:'FOLLOW',current:'Please FOLLOW the instructions.'},
  {word:'THE',current:'In memory of THE departed.'},
  {word:'LIGHT',current:'STAY BEHIND THE LIGHT'}
 ];
 const comparison=document.querySelector('#comparison-sign');
 const secondRule=document.querySelector('#rule-two');
 const firstRule=document.querySelector('#rule-one-unlocked');

 const photoFeedback=document.querySelector('#photo-feedback');
 const photoProgress=document.querySelector('#photo-progress');
 function setPhotoFeedback(text,marked=false){
  photoFeedback.textContent=text;
  photoFeedback.toggleAttribute('data-marked',marked);
 }
 const photoAnswer=document.querySelector('#photo-answer');
 const photoCaptions=['Please read the instructions.','In memory of our departed.','STAY BEHIND THE LINE'];
 const photoButtons=[...document.querySelectorAll('[data-difference]')];
 const bench=stationModel.getObjectByName('椅子');
 const benchPlaque=stationModel.getObjectByName('BenchPlaque');
 if(benchPlaque){
  if(bench)bench.attach(benchPlaque);
  const plaqueBounds=new T.Box3().setFromObject(benchPlaque);
  zonesData[1].position=plaqueBounds.getCenter(new T.Vector3()).toArray();
  zonesData[1].size=plaqueBounds.getSize(new T.Vector3()).addScalar(.16).toArray();
 }
 if(bench){
  const bounds=new T.Box3().setFromObject(bench);
  const center=bounds.getCenter(new T.Vector3());
  const foxGentleman=people.find(npc=>npc.id==='owl');
  foxGentleman.actor.position=[bounds.min.x-1.2,center.z];
  foxGentleman.move();
 }
 let heardNotice=false,resultTimer;
 let bridgeCrossed=false,changingScene=false;
 let phase='arrival',target=null,busy=false,first=true,solved01=false,solved02=false,progressTimer;
 let inspection=null,gamepadDown=false,freeMonologue=false;
 let conversationPoint=null,conversationStart=0,closeup=null,foundLockbox=false;
 let trainStart=null,trainZ=0,villageRevealed=false,lastPlayerZ=13,previewTrain=false,ruleUntil=null,trainViewCaptured=false;
 const trainView=new T.Quaternion();
 const eventAim=new T.Vector3();
 const composition={portraitX:33,portraitHeight:75,dialogueWidth:85,cameraTurn:.34};
 const worldTargets=[];
 const overlay=document.querySelector('#opening-objective');
 function showComparisonHint(){
  document.body.setAttribute('data-photo-puzzle','');
  overlay.hidden=true;
 }
 const query=new URLSearchParams(location.search);
 const previewMode=location.hostname==='127.0.0.1'&&query.has('preview');
 const isDev=location.hostname==='127.0.0.1'&&(query.has('dev')||previewMode);
 function toast(text){
  progress.textContent=text;progress.hidden=false;
  clearTimeout(progressTimer);progressTimer=setTimeout(()=>{progress.hidden=true;},1800);
 }
 function makeProp(position,geometry,material){
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(...position);scene.add(mesh);return mesh;
 }
 const display=document.createElement('canvas');
 display.width=1536;display.height=672;
 const ctx=display.getContext('2d');
 ctx.scale(2,2);
 const tex=new T.CanvasTexture(display);
 tex.colorSpace=T.SRGBColorSpace;
 const board=makeProp([10.75,10.35,1.8],new T.PlaneGeometry(5,2.19),
  new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false,transparent:true,alphaTest:.15}));
 board.rotation.y=-Math.PI/2;
 // Each platform sign has two screen meshes that share the original departure artwork.
 const screenMaterial=new T.MeshBasicMaterial({map:tex,toneMapped:false});
 const screenNames=new Set(['Mesh_0002','Mesh_0003','Mesh_0006','Mesh_0007','Mesh_0.002','Mesh_0.003','Mesh_0.006','Mesh_0.007']);
 stationModel.traverse(mesh=>{
  if(!mesh.isMesh||!screenNames.has(mesh.name))return;
  const geometry=mesh.geometry.clone();
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  const position=geometry.getAttribute('position');
  const uv=new T.Float32BufferAttribute(new Float32Array(position.count*2),2);
  for(let i=0;i<position.count;i++){
   uv.setXY(i,(position.getX(i)-min.x)/(max.x-min.x),(position.getY(i)-min.y)/(max.y-min.y));
  }
  geometry.setAttribute('uv',uv);
  mesh.geometry=geometry;
  mesh.material=screenMaterial;
 });
 let boardArtwork=null;
 const boardReady=new T.ImageLoader().loadAsync('./story/departure-board.png')
  .then(image=>{boardArtwork=image;updateBoard();redraw();})
  .catch(error=>console.warn('Could not load departure board artwork',error));
 function updateBoard(){
  ctx.clearRect(0,0,768,336);
  if(boardArtwork){
   ctx.drawImage(boardArtwork,53,70,1669,745,0,0,768,336);
   tex.needsUpdate=true;
   return;
  }else{
   ctx.fillStyle='#101617';
   ctx.fillRect(0,0,768,336);
   ctx.fillStyle='#e8b973';
   ctx.font='bold 32px monospace';
   ctx.fillText('DEPARTURES',270,65);
  }
  ctx.save();
  ctx.font='bold 44px monospace';
  ctx.fillStyle='#ffab26';
  ctx.shadowColor='#f08800';
  ctx.shadowBlur=7;
  timetable.forEach(([time,status],i)=>{
   const y=145+i*62;
   ctx.fillText(time,92,y);
   ctx.fillText(status,390,y);
  });
  ctx.restore();
  tex.needsUpdate=true;
 }
 const boxMaterial=new T.MeshLambertMaterial({color:0x534638});
 const stash=new T.Group();
 stash.position.set(8.9,6.15,16.6);
 scene.add(stash);
 const hinge=new T.Group();
 hinge.position.set(.725,.50,0);
 stash.add(hinge);
 function boxPart(parent,size,position){
  const part=new T.Mesh(new T.BoxGeometry(...size),boxMaterial);
  part.position.set(...position);
  parent.add(part);
 }
 boxPart(stash,[1.45,.12,.85],[0,-.54,0]);
 for(const side of [-1,1]){
  boxPart(stash,[.12,1.04,.85],[side*.665,-.02,0]);
  boxPart(stash,[1.21,1.04,.12],[0,-.02,side*.365]);
 }
 boxPart(hinge,[1.45,.1,.85],[-.725,0,0]);
 let lidStarted=null;
 const slot=new T.Mesh(new T.BoxGeometry(.06,.15,.4),new T.MeshBasicMaterial({color:0xb59963}));
 slot.position.set(-1.43,0,0);
 hinge.add(slot);
 const add=(mesh,label,action,enabled=()=>true,range=9)=>{
  worldTargets.push({mesh,label,action,enabled,range,point:()=>mesh.position});
 };
 async function examine(mesh,lines){
  busy=true;
  closeup={mesh,started:performance.now()};
  redraw();
  await dialogue.play(me(...lines));
  closeup=null;
  busy=false;
  redraw();
 }
 add(board,'Read timetable',()=>{
  sound.cue('timetable');
  const lines=phase==='empty'?[
   'Why is this departure time missing?',
   'Is there a pattern in the timetable?'
  ]:[timetable.map(row=>row.join('   ')).join('\n')];
  void examine(board,lines);
 });
 add(stash,'Interact',async()=>{
  if(solved01){props.showContents(collectPhoto);return;}
  if(!foundLockbox){
   foundLockbox=true;
   await examine(stash,['A locked box? Where could I find the code?']);
  }
  askLockbox();
 },()=>phase==='empty');
 function askLockbox(){
  props.askCode(answer=>{
   sound.cue('submit');
   clearTimeout(resultTimer);
   if(answer.trim()!==puzzle01Code){
    resultTimer=setTimeout(()=>sound.cue('wrong'),240);
    return false;
   }
   solved01=true;
   busy=true;
   void finishLockbox();
   return true;
  });
 }
 async function finishLockbox(){
   await wait(240);
   sound.cue('unlock');
   await wait(340);
   sound.cue('lid');
   lidStarted=performance.now();
   closeup={mesh:stash,started:lidStarted};
   redraw();
   await wait(520);
   hinge.rotation.z=-1.75;
   closeup=null;
   redraw();
   await gameJournal.unlock(1);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await wait(220);
   firstRule.hidden=true;
   busy=false;
   props.showContents(collectPhoto,{fadeIn:true});
   redraw();
 }
 let collectedPhoto=false;
 async function collectPhoto(){
   sound.cue('photo');
   if(collectedPhoto){props.showPhoto();return;}
   collectedPhoto=true;
   freeMonologue=true;
   props.unlock();


   showComparisonHint();
   redraw();
   await dialogue.play(me(
    'An old photograph... of this station?',
    'Why does the photograph look slightly different?'
   ));
   freeMonologue=false;
   redraw();
 }
 const serviceNotice=stationModel.getObjectByName('平面');
 const noticePosition=serviceNotice
  ? serviceNotice.getWorldPosition(new T.Vector3()).toArray()
  : [10.1,9,8.2];
 const clue=makeProp(noticePosition,new T.PlaneGeometry(1.25,1.7),
  new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));
 clue.rotation.y=-Math.PI/2;
 add(clue,'Read service notice',()=>{
  if(!heardNotice){sound.cue('clue');heardNotice=true;}
  props.showNotice();
  redraw();
 });
 const inspectTargets=zonesData.map(zone=>{
  const mesh=makeProp(zone.position,boxGeometry,new T.MeshBasicMaterial({color:0x6be5cb,wireframe:true}));
  mesh.rotation.set(...zone.rotation);mesh.scale.set(...zone.size);mesh.visible=isDev;
  add(mesh,'Inspect '+zone.label,()=>inspect(zone),()=>collectedPhoto&&!read.has(zone.id),10);
  return mesh;
 });
 const markerLayer=document.querySelector('#clue-markers');

 const markers=zonesData.map((zone,index)=>{
  const button=document.createElement('button');
  button.type='button';
  button.hidden=true;
  button.dataset.clue=['notice','bench','ground'][index];
  button.className='photo-art';
  button.dataset.action='Inspect';
  button.setAttribute('aria-label',['Inspect Notice Board','Inspect Bench Plaque','Inspect Ground Marking'][index]);
  button.textContent='Press E to Inspect';
  button.onclick=()=>{if(!button.hidden&&target?.mesh===inspectTargets[index])interact();};
  markerLayer.append(button);
  return button;
 });
 const plaqueRay=new T.Raycaster();
 const plaqueDirection=new T.Vector3();
 function isAimingAtPlaque(camera,range){
  if(!benchPlaque)return false;
  camera.getWorldDirection(plaqueDirection);
  plaqueRay.set(camera.position,plaqueDirection);
  plaqueRay.far=range;
  const benchTarget=bench||benchPlaque;
  benchTarget.updateWorldMatrix(true,true);
  const [hit]=plaqueRay.intersectObject(benchTarget,true);
  for(let object=hit?.object;object;object=object.parent){
   if(object===benchPlaque)return true;
   if(object===benchTarget)break;
  }
  return false;
 }
 function updateMarkers(camera,enabled){
  let nearest=-1,distance=5.2;
  if(enabled){
   if(!read.has(zonesData[1].id)&&isAimingAtPlaque(camera,distance)){
    nearest=1;
   }else{
    zonesData.forEach((zone,index)=>{
     if(index===1||read.has(zone.id))return;
     const [x,,z]=zone.position;
     const nearby=Math.hypot(camera.position.x-x,camera.position.z-z);
     if(nearby<distance){nearest=index;distance=nearby;}
    });
   }
  }
  markers.forEach((button,index)=>{button.hidden=index!==nearest;});
  return nearest;
 }
 function updatePhotoProgress(){
  photoProgress.dataset.count=read.size;
  photoProgress.textContent='Words Found: '+read.size+'/3';
  photoAnswer.hidden=read.size!==3||solved02;
 }
 const groundZone=zonesData[2];
 const benchPosition=zonesData[1].position;
 const towardBenchX=benchPosition[0]-groundZone.position[0];
 const towardBenchZ=benchPosition[2]-groundZone.position[2];
 const distanceToBench=Math.hypot(towardBenchX,towardBenchZ);
 const letteringShift=2.5;
 groundZone.position[0]+=letteringShift*towardBenchX/distanceToBench;
 groundZone.position[2]+=letteringShift*towardBenchZ/distanceToBench;
 const groundLettering=(()=>{
  const lettering=document.createElement('canvas');
  lettering.width=768;
  lettering.height=128;
  const ink=lettering.getContext('2d');
  ink.fillStyle='#b6a487';
  ink.font='bold 52px Georgia';
  ink.textAlign='left';
  ink.textBaseline='middle';
  const prefix='STAY BEHIND THE ';
  const letteringScale=Math.min(1,720/ink.measureText(differences[2].current).width);
  ink.save();
  ink.translate(24,64);
  ink.scale(letteringScale,1);
  ink.fillText(prefix,0,0);
  ink.fillStyle='#ed5741';
  ink.fillText('LIGHT',ink.measureText(prefix).width,0);
  ink.restore();
  const map=new T.CanvasTexture(lettering);
  map.colorSpace=T.SRGBColorSpace;
  new T.ImageLoader().loadAsync('./story/ground-lettering.png').then(image=>{
   ink.clearRect(0,0,768,128);
   ink.shadowColor='rgba(255,199,101,.62)';
   ink.shadowBlur=12;
   ink.drawImage(image,0,image.height*.35,image.width,image.height*.30,8,26,752,76);
   ink.shadowBlur=0;
   ink.globalCompositeOperation='source-atop';
   ink.fillStyle='rgba(224,39,23,.8)';
   ink.fillRect(575,0,193,128);
   ink.globalCompositeOperation='source-over';
   map.needsUpdate=true;
   redraw();
  }).catch(error=>console.warn('Could not load ground lettering',error));
  return makeProp(groundZone.position,new T.PlaneGeometry(4.5,.75),
   new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1}));
 })();
 let shownClueLabels;
 function updateClueLabels(){
  if(shownClueLabels===collectedPhoto)return;
  shownClueLabels=collectedPhoto;
  groundLettering.visible=collectedPhoto;
  groundLettering.position.set(...groundZone.position);
  const {x,y,z}=groundLettering.position;
  const height=floor(x,z,y+.5);
  if(Number.isFinite(height))groundLettering.position.y=height+.10;
  groundLettering.rotation.set(-Math.PI/2,0,-Math.PI/2);
  inspectTargets[2].position.copy(groundLettering.position);
 }
 function inspect(zone){
  inspected.add(zone.id);
  inspection=zone;
  const index=zonesData.indexOf(zone);
  comparison.dataset.clue=markers[index].dataset.clue;
  comparison.querySelector('strong').textContent=zone.label;
  comparison.querySelector('p').textContent=differences[index].current;
  comparison.hidden=false;
  props.showPhoto(true);
  setPhotoFeedback('');

  overlay.hidden=false;
  redraw();
 }
 function recordDifference(index){
  const zone=zonesData[index];
  if(read.has(zone.id))return;
  if(!inspected.has(zone.id)){
   setPhotoFeedback('Inspect this detail at the station first.');
   return;
  }
  read.add(zone.id);
  updatePhotoProgress();
  photoButtons[index].classList.add('found');
  setPhotoFeedback('');

  sound.cue('clue');

  if(read.size===1&&!dialogue.active){
   freeMonologue=true;
   void dialogue.play(me('Was that sign always like this?')).then(()=>{freeMonologue=false;redraw();});
  }
  if(read.size===3)openPhotoAnswer();
  redraw();
 }
 function openPhotoAnswer(){
  props.askOrder(differences.map(({word})=>word),answers=>{
   if(!answers.every((answer,index)=>answer===differences[index].word))return false;
   props.closePhotoZoom();
   
   solved02=true;

   updatePhotoProgress();
   dialogue.finish();
   inspection=null;
   comparison.hidden=true;
   setPhotoFeedback('');
   document.body.removeAttribute('data-photo-puzzle');
   overlay.hidden=true;
   ruleUntil=Infinity;
   void gameJournal.unlock(2).then(()=>{
    ruleUntil=performance.now();
    redraw();
   });
   redraw();
   return true;
  });
 }
 photoAnswer.onclick=openPhotoAnswer;
 photoButtons.forEach((button,index)=>button.onclick=()=>{
  props.showDetail(index,photoCaptions[index]);
  recordDifference(index);
 });
 function startPassingTrain(){
  if(trainStart!==null||villageRevealed)return;
  trainZ=lastPlayerZ;
  trainStart=performance.now();
  trainViewCaptured=false;
  secondRule.hidden=true;
  props.hidePhoto();
  overlay.hidden=true;
  sound.cue('train');
  redraw();
 }
 function finishPassingTrain(){
  trainStart=null;
  villageRevealed=true;
  void onLights();
  freeMonologue=true;
  const footbridgeGuide=document.createElement('img');
  footbridgeGuide.className='footbridge-guide';
  footbridgeGuide.src='./story/parchment/11_Follow_Footbridge.png';
  footbridgeGuide.alt='Follow the light across the footbridge.';
  overlay.replaceChildren(footbridgeGuide);
  overlay.hidden=false;
  void dialogue.play(me(
   'Was that house there before?',
   'Follow the light...',
   "Perhaps that's where I'm supposed to go."
  )).then(()=>{freeMonologue=false;redraw();});
 }
 function closeInspection(){
  inspection=null;
  comparison.hidden=true;

  redraw();
 }
 async function emptyPlatform(){
  sound.setBackgroundVolume(.19);
  sound.cue('empty');
  curtain.classList.add('black');
  await wait(720);
  timeCard.hidden=false;
  phase='empty';people.forEach(npc=>{npc.group.visible=false;});updateBoard();redraw();
  onLights(false);
  await wait(1450);
  timeCard.hidden=true;curtain.classList.remove('black');
  await wait(650);
  sound.setBackgroundVolume(.52);
  busy=false;
  freeMonologue=true;
  await dialogue.play(me(
   "They've all left...",
   'Where am I supposed to go now?',
   'Maybe I should take another look at the timetable.'
  ));
  freeMonologue=false;
  const timetableObjective=document.createElement('img');
  timetableObjective.className='timetable-objective';
  timetableObjective.src='./story/parchment/timetable-objective.jpg';
  timetableObjective.alt='Investigate the timetable and service notice.';
  overlay.replaceChildren(timetableObjective);
  overlay.hidden=false;
 }
 async function talk(npc){
  busy=true;conversationPoint=npc.point();conversationStart=performance.now();redraw();
  await dialogue.play([{speaker:'Player',text:npc.question},{speaker:npc.name,text:'■ ■ ■',npc:true}],npc.actor);
  conversationPoint=null;redraw();
  if(!visited.has(npc.id)){
   visited.add(npc.id);
   await dialogue.play(me(thoughts[visited.size-1]));
   if(visited.size===3)await emptyPlatform();
  }
  busy=false;redraw();
 }
 for(const npc of people)worldTargets.push({...npc,label:'Talk',range:8,action:()=>void talk(npc),
  enabled:()=>phase==='arrival'&&npc.group.visible});
 async function arrive(){
  if(!first)return;
  first=false;
  if(query.get('start')==='photo'){
   phase='empty';
   people.forEach(npc=>{npc.group.visible=false;});
   solved01=collectedPhoto=true;
   hinge.rotation.z=-1.75;
   updateBoard();
   onNight();
   onLights(false);
   sound.finishArrival();
   props.unlock();
   showComparisonHint();
   overlay.hidden=false;
   redraw();
   return;
  }
  busy=true;
  sound.cue('arrival');
  curtain.classList.add('black');
  await wait(350);
  curtain.classList.remove('black');
  await wait(650);
  await dialogue.play(me('Where am I? Is this the right station?','Maybe I should ask someone.'));
  sound.finishArrival();
  busy=false;redraw();
 }
 function prepareEndingReturn(player){
  const npc=people[0];
  const point=npc.point();
  player.x=point.x-7;
  player.z=point.z+1.5;
  player.y=npc.group.position.y;
  player.yaw=Math.atan2(player.x-point.x,player.z-point.z);
  player.pitch=Math.atan2(point.y-(player.y+4.4),Math.hypot(point.x-player.x,point.z-player.z));
  phase='ending-return';
  busy=true;
 }
 async function playEndingReturn(player){
  const npc=people[0];
  const [startX,startZ]=npc.actor.position;
  const approach=Math.hypot(player.x-startX,player.z-startZ);
  const fraction=1-3.3/approach;
  npc.actor.yaw=Math.atan2(player.x-startX,player.z-startZ);
  await wait(650);
  await new Promise(resolve=>{
   const begin=performance.now();
   function walk(now){
    const step=Math.min(1,(now-begin)/1700);
    npc.actor.position=[
     startX+(player.x-startX)*fraction*step,
     startZ+(player.z-startZ)*fraction*step
    ];
    npc.move();
    redraw();
    if(step<1)requestAnimationFrame(walk);
    else resolve();
   }
   requestAnimationFrame(walk);
  });
  await dialogue.play([
   {speaker:npc.name,text:'Welcome back.',npc:true},
   ...me('You can understand me now...?'),
   {speaker:npc.name,text:'Of course.',npc:true},
   ...me("It's the same place... But something feels different.")
  ]);
  curtain.classList.add('chapter-change','black');
  await wait(700);
  location.replace('../lake/SilentPool-Scene03.html?ending=b');
 }
 function interact(){
  if(trainStart!==null)return;
  if(dialogue.active){sound.cue('click');dialogue.next();return;}
  if(busy||props.active)return;
  if(inspection&&(!target||target.mesh===inspectTargets[zonesData.indexOf(inspection)])){
   void closeInspection();
   return;
  }
  target?.action();
 }
 document.querySelector('#opening-dialogue').onclick=interact;
 document.querySelector('#opening-subtitle').onclick=interact;
 function aim(camera,enabled){
  updateClueLabels();
  if(enabled&&!previewMode&&inspection){
   const [x,,z]=inspection.position;
   if(Math.hypot(camera.position.x-x,camera.position.z-z)>12&&!dialogue.active)void closeInspection();
  }
  if(enabled)lastPlayerZ=camera.position.z;
  const canAim=enabled&&!api.blocked;
  const activeMarker=updateMarkers(camera,canAim&&!dialogue.active&&collectedPhoto&&!inspection&&!solved02);
  target=activeMarker>=0
   ?worldTargets.find(item=>item.mesh===inspectTargets[activeMarker])
   :canAim?pick(camera,worldTargets):null;
  if(activeMarker<0&&target&&inspectTargets.includes(target.mesh))target=null;
  prompt.hidden=!target||Boolean(inspection&&target.mesh===inspectTargets[zonesData.indexOf(inspection)])||dialogue.active||(activeMarker>=0&&target.mesh===inspectTargets[activeMarker]);
  if(target){
   const action=['Talk','Interact'].includes(target.label)?target.label:'Inspect';
   if(prompt.dataset.action!==action){
    prompt.dataset.action=action;
    prompt.textContent='Press E to '+action;
   }
  }
 }
 function checkBridgeExit(player,reset){
  if(changingScene||!player.grounded)return;
  const {x,y,z}=player;
  if(!bridgeCrossed&&x<-39&&y>13&&z>-47&&z<-37){
   bridgeCrossed=true;
   const guide=overlay.querySelector('.footbridge-guide');
   if(guide)guide.src='./story/parchment/12_Follow_Footbridge_Selected.png';
  }
  if(!bridgeCrossed||x<-24||x>-21||y>9.2||z<=-53.85||z>=-50.15)return;
  if(!villageRevealed||!solved01||!solved02){returnToStation(reset);return;}
  changingScene=true;
  sound.pause();
  sound.cue('exit');
  overlay.hidden=prompt.hidden=true;
  curtain.classList.add('black','chapter-change');
  setTimeout(enterVillage,650);
 }
 async function returnToStation(reset){
  if(changingScene)return;
  changingScene=true;
  sound.walking(false);
  curtain.classList.add('black','chapter-change');
  await wait(300);
  reset();
  redraw();
  await wait(100);
  curtain.classList.remove('black','chapter-change');
  changingScene=false;
  toast('You are back at the station.');
 }
 function inspectCamera(camera){
  if(ruleUntil!==null){
   if(performance.now()>=ruleUntil){ruleUntil=null;startPassingTrain();}
   else redraw();
  }
  if(trainStart!==null){
   const seconds=(performance.now()-trainStart)/1000;
   if(!trainViewCaptured){trainView.copy(camera.quaternion);trainViewCaptured=true;}
   passingTrain.update(seconds,trainZ);
   const across=camera.position.x>passingTrain.houseFocus.x?-1:1;
   eventAim.set(camera.position.x+across*36,camera.position.y,trainZ);
   eventAim.lerp(passingTrain.houseFocus,T.MathUtils.smoothstep(seconds,8.85,10.65));
   camera.lookAt(eventAim);
   camera.quaternion.slerp(trainView,1-T.MathUtils.smoothstep(seconds,0,1.4));
   if(seconds>=11.65){
    if(!previewTrain)keepView(camera.rotation);
    finishPassingTrain();
   }
   redraw();
   return;
  }
  if(lidStarted!==null){
   const opening=T.MathUtils.smoothstep(performance.now()-lidStarted,0,480);
   hinge.rotation.z=-1.75*opening;
   if(opening<1)redraw();
   else lidStarted=null;
  }
  if(closeup){
   const {mesh,started}=closeup;
   const original=camera.quaternion.clone();
   const offset=mesh===board?4.6:mesh===clue?2.0:2.5;
   const position=mesh.position.clone().add(new T.Vector3(-offset,0,0));
   const amount=T.MathUtils.smoothstep(performance.now()-started,0,360);
   camera.position.lerp(position,amount);
   camera.lookAt(mesh.position);
   camera.quaternion.slerp(original,1-amount);
   if(amount<1)redraw();
   return;
  }
  if(conversationPoint){
   const original=camera.quaternion.clone();
   camera.lookAt(conversationPoint);
   const entrance=T.MathUtils.smoothstep(performance.now()-conversationStart,0,320);
   camera.quaternion.slerp(original,1-composition.cameraTurn*entrance);
   if(entrance<1)redraw();
   return;
  }
  if(previewTrain){
   camera.lookAt(passingTrain.houseFocus);
   return;
  }
  if(!inspection||!previewMode)return;
  const point=new T.Vector3(...inspection.position);
  const offset=inspection.id.endsWith('Ground')?new T.Vector3(0,4,1.5):new T.Vector3(-4,0,0);
  offset.applyEuler(new T.Euler(...inspection.rotation));
  camera.position.copy(point).add(offset);camera.lookAt(point);
 }
 function pollGamepad(){
  const confirm=Array.from(navigator.getGamepads?.()??[]).some(pad=>pad?.buttons[0]?.pressed);
  if(confirm&&!gamepadDown&&dialogue.active)interact();
  gamepadDown=confirm;
 }
 const api={
  passengersReady:Promise.all([passengersReady,boardReady]),aim,interact,arrive,inspectCamera,pollGamepad,
  prepareEndingReturn,playEndingReturn,
  setSoundMix:sound.setMix,startSound:sound.start,pauseSound:sound.pause,walkingSound:sound.walking,resetSound:()=>sound.cue('reset'),
  cursorClick(){if(dialogue.active||(target&&!busy&&!props.active))interact();},
  togglePhoto(){props.toggle();if(props.photoVisible)sound.cue('photo');},closeInput:props.close,
  hitsNpc(x,y,z){return people.some(npc=>npc.group.visible&&y<npc.group.position.y+4.8*npc.actor.scale&&y+5>npc.group.position.y&&Math.hypot(x-npc.group.position.x,z-npc.group.position.z)<npc.actor.radius*npc.actor.scale+.64);},
  checkBridgeExit,returnToStation,
  get changingScene(){return changingScene;},
  get blocked(){return ruleUntil!==null||api.lookBlocked;},
  get lookBlocked(){return changingScene||trainStart!==null||busy||(dialogue.active&&!freeMonologue)||props.active;},
  get journalAvailable(){return solved01;},
 get secondRuleAvailable(){return solved02;},
 get photoAvailable(){return collectedPhoto;},
 get lockboxActive(){return props.codeActive;},
  get handlesEscape(){return props.active||props.photoExpanded||!!inspection;},
  get needsCursor(){return props.active||props.photoVisible;},
  escape(){if(props.active)props.close();else if(!props.closePhotoZoom()&&inspection)void closeInspection();}
 };
 if(isDev){
  const debug=document.querySelector('#story-debug');
  const editor=debug.querySelector('textarea');
  if(previewMode){
   const menu=debug.querySelector('.preview-scenes');
   const resume=document.querySelector('#preview-return');
   const pauseOverlay=document.querySelector('#overlay');
   debug.querySelector('h2').textContent='车站交互预览';
   for(const child of debug.children){
    if(child!==menu&&child.tagName!=='HEADER')child.hidden=true;
   }
   menu.hidden=false;
   debug.hidden=false;
   let reviewing=false,returnPending=false;
   const showMenu=async()=>{
    if(returnPending)return;
    returnPending=true;
    resume.disabled=true;
    while(busy||dialogue.active){
     dialogue.finish();
     await wait(220);
    }
    trainStart=null;
    ruleUntil=null;
    previewTrain=false;
    villageRevealed=false;
    passingTrain.reset();
    sound.stop('train');
    props.close();
    props.reset();
    closeup=null;
    inspection=null;
    comparison.hidden=true;
    secondRule.hidden=true;
    setPhotoFeedback('');
    inspected.clear();
    read.clear();
    updatePhotoProgress();
    photoButtons.forEach(button=>button.classList.remove('found'));
    overlay.hidden=true;
    reviewing=false;
    debug.hidden=false;
    resume.hidden=true;
    resume.disabled=false;
    returnPending=false;
    debug.querySelector('[data-preview]').focus();
    redraw();
   };
   resume.onclick=showMenu;
   function previewPassenger(npc){
    return dialogue.play([{speaker:'Player',text:npc.question},{speaker:npc.name,text:'■ ■ ■',npc:true}],npc.actor);
   }
   const actions={
    arrival:()=>dialogue.play(me('Where am I? Is this the right station?','Maybe I should ask someone.')),
    npc:()=>previewPassenger(people[0]),
    npc2:()=>previewPassenger(people[1]),
    npc3:()=>previewPassenger(people[2]),
    empty:()=>{busy=true;return emptyPlatform();},
    timetable:()=>worldTargets.find(item=>item.mesh===board).action(),
    notice:()=>worldTargets.find(item=>item.mesh===clue).action(),
    lockbox:askLockbox,
    contents:()=>{hinge.rotation.z=-1.75;props.showContents(collectPhoto);},
    photo:()=>{collectedPhoto=true;props.unlock();},
    lights:()=>onLights(),
    train:()=>{previewTrain=true;startPassingTrain();}
   };
   menu.onclick=event=>{
    const action=event.target.closest('[data-preview]')?.dataset.preview;
    if(!action)return;
    collectedPhoto=false;
    document.body.removeAttribute('data-photo-puzzle');
    solved01=solved02=false;
    hinge.rotation.z=0;
    phase=['arrival','npc','npc2','npc3','empty'].includes(action)?'arrival':'empty';
    people.forEach(npc=>{npc.group.visible=phase==='arrival';});
    updateBoard();
    onLights(false);
    debug.hidden=true;
    pauseOverlay.hidden=true;
    resume.hidden=false;
    reviewing=true;
    actions[action]();
    redraw();
   };
   addEventListener('keydown',event=>{
    if(!reviewing||event.repeat||returnPending)return;
    if(event.code==='Escape'){
     if(props.active)props.close();
     else void showMenu();
    }else if(event.code==='KeyE'&&(dialogue.active||inspection))interact();
    else return;
    event.preventDefault();
    event.stopImmediatePropagation();
    redraw();
   });
  }
  const selected=()=>people[Number(debug.querySelector('[data-actor]').value)];
  debug.querySelector('[data-portrait]').onchange=event=>{
   const file=event.target.files[0];
   if(!file)return;
   const npc=selected();
   if(npc.actor.portrait?.startsWith('blob:'))URL.revokeObjectURL(npc.actor.portrait);
   npc.actor.portrait=URL.createObjectURL(file);
  };
  debug.querySelector('[data-model]').onchange=async event=>{
   const file=event.target.files[0];
   if(!file)return;
   const npc=selected();
   const draco=new DRACOLoader().setDecoderPath('./vendor/draco/');
   try{
    const model=await new GLTFLoader().setDRACOLoader(draco).parseAsync(await file.arrayBuffer(),'');
    replacePassengerModel(npc,model.scene);
    redraw();
   }catch{toast('Could not load this GLB.');}finally{draco.dispose();}
  };
  const snapshot=()=>JSON.stringify({npcs:people.map(({actor:{portrait,...npc}})=>npc),zones:zonesData,composition},null,2);
  function apply(value){
   value.npcs.forEach((item,i)=>{Object.assign(people[i].actor,item);people[i].move();});
   shownClueLabels=undefined;
   value.zones.forEach((item,i)=>{Object.assign(zonesData[i],item);inspectTargets[i].position.set(...item.position);
    inspectTargets[i].rotation.set(...item.rotation);inspectTargets[i].scale.set(...item.size);});
   if(value.composition){
    for(const key of Object.keys(composition)){
     if(Number.isFinite(value.composition[key]))composition[key]=value.composition[key];
    }
    const portrait=document.querySelector('#opening-portrait');
    portrait.style.left=composition.portraitX+'%';
    portrait.style.height=composition.portraitHeight+'vh';
    document.querySelector('#opening-dialogue').style.width=composition.dialogueWidth+'vw';
   }
   redraw();
  }
  const saved=localStorage.getItem('silent-pool-story');
  if(saved){try{apply(JSON.parse(saved));}catch{localStorage.removeItem('silent-pool-story');}}
  editor.value=snapshot();
  debug.querySelector('[data-save]').onclick=()=>{try{
   const value=JSON.parse(editor.value);apply(value);localStorage.setItem('silent-pool-story',snapshot());toast('Configuration saved.');
  }catch{toast('Invalid configuration.');}};
  debug.querySelector('[data-empty]').onclick=async()=>{if(!busy){busy=true;await emptyPlatform();busy=false;}};
  debug.querySelector('[data-lights]').onclick=()=>void onLights();
  debug.querySelector('[data-photo]').onclick=()=>{solved01=collectedPhoto=true;props.unlock();};
  debug.querySelector('[data-reset]').onclick=()=>location.reload();
  debug.querySelector('[data-state]').onclick=()=>toast(`${phase} / ${visited.size} NPC / ${read.size} inspected / ${solved01} / ${solved02}`);
  const close=()=>{debug.hidden=true;if(previewMode)document.querySelector('#overlay').hidden=false;document.querySelector('#play').focus();};
  debug.querySelector('[data-debug-close]').onclick=close;
  addEventListener('keydown',event=>{
   if(event.repeat||(event.code!=='F4'&&(event.code!=='Escape'||debug.hidden)))return;
   event.preventDefault();event.stopImmediatePropagation();
   if(!debug.hidden){close();return;}
   debug.hidden=false;
   if(document.pointerLockElement)document.exitPointerLock();
   pause();
   debug.querySelector('[data-debug-close]').focus();
  });
 }
 updateBoard();
 return api;
}
