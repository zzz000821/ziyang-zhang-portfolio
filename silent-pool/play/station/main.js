import {loadStationModel} from './load-station.js?v=3';
import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {DRACOLoader} from './vendor/DRACOLoader.js';
import {createController} from './controller.js';
import {fillTracksideSlope} from './vegetation.js';
import {addDistantRailway,restoreTrackInstances} from './track.js';
import {createOpening} from './opening.js';
import {makeStationAtmosphere} from './atmosphere.js';
import {addStationLightShadows} from './lamp-shadows.js';
import {makeNeutralEnvironment,mountEnvironmentPanel} from './environment.js';

const status=document.querySelector('#status');
const overlay=document.querySelector('#overlay');
const heading=document.querySelector('#heading');
const play=document.querySelector('#play');
const pauseResume=document.querySelector('#pause-resume');


const menuVideo=document.querySelector('#menu-video');
const menuMusic=new Audio(new URL('../audio/silent-pool-master.mp3',import.meta.url));
menuMusic.preload='none';
menuMusic.loop=true;
menuMusic.volume=0;
let menuMusicGain=.72*.49*.48,menuMusicElapsed=0,menuMusicFade=0;
function fadeMenuMusic(now){
 menuMusic.volume=menuMusicGain*THREE.MathUtils.clamp((now-menuMusicElapsed)/2400,0,1);
 menuMusicFade=menuMusic.volume<menuMusicGain?requestAnimationFrame(fadeMenuMusic):0;
}
function startMenuMusic(){
 if(menuVideo.paused||!menuMusic.paused)return;
 void menuMusic.play().catch(()=>{});
}
menuMusic.addEventListener('playing',()=>{
 if(menuVideo.paused){menuMusic.pause();return;}
 cancelAnimationFrame(menuMusicFade);
 menuMusicElapsed=performance.now();
 menuMusicFade=requestAnimationFrame(fadeMenuMusic);
});
menuVideo.addEventListener('play',startMenuMusic);
menuVideo.addEventListener('pause',()=>{
 cancelAnimationFrame(menuMusicFade);
 menuMusicFade=0;
 menuMusic.pause();
 menuMusic.volume=0;
});
document.addEventListener('pointerdown',startMenuMusic);
document.addEventListener('keydown',startMenuMusic);
startMenuMusic();
const cinematic=document.querySelector('#opening-cinematic');
const openingVideo=document.querySelector('#opening-video');
const skipOpening=document.querySelector('#skip-opening');
const quit=document.querySelector('#quit');
const restartMenu=document.querySelector('#restart-menu');
const quitMessage=document.querySelector('#quit-message');
const full=document.querySelector('#full');
const reticle=document.querySelector('#reticle');
const fullscreenRoot=document.documentElement;
const recovery=document.querySelector('#graphics-recovery');
const previewURL=new URL(location.href);
const safeGraphics=previewURL.searchParams.get('quality')!=='high';
const recoveryGraphics=previewURL.searchParams.get('safe')==='2';
recovery.addEventListener('click',()=>{
 previewURL.searchParams.delete('quality');
 previewURL.searchParams.set('safe','2');
 if(location.href===previewURL.href)location.reload();
 else location.assign(previewURL);
});

full.hidden=!fullscreenRoot.requestFullscreen||!document.fullscreenEnabled;
full.addEventListener('click',async()=>{
 try {
  if(document.fullscreenElement)await document.exitFullscreen();
  else await fullscreenRoot.requestFullscreen();
 } catch(error) {
  status.textContent='无法切换全屏。'+error.message;
 }
});
document.addEventListener('fullscreenchange',()=>{
 full.textContent=document.fullscreenElement?'退出全屏':'全屏';
});

 quit.addEventListener('click',()=>{
  menuVideo.pause();
  overlay.setAttribute('data-quit','');
  quitMessage.hidden=restartMenu.hidden=false;
  restartMenu.focus();
 });
 restartMenu.addEventListener('click',()=>{
  if(overlay.hasAttribute('data-paused')){location.reload();return;}
  overlay.removeAttribute('data-quit');
  void menuVideo.play().catch(()=>{});
  quitMessage.hidden=restartMenu.hidden=true;
  play.focus();
 });

try {
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.15,5900);
 camera.rotation.order='YXZ';
 async function decodeStation(buffer,path){
  const workers=safeGraphics?1:2;
  function decode(limit){
   const decoder=new DRACOLoader().setDecoderPath('./vendor/draco/').setWorkerLimit(limit);
   return new GLTFLoader().setDRACOLoader(decoder).parseAsync(buffer,path).finally(()=>decoder.dispose());
  }
  try{
   return await decode(workers);
  }catch(error){
   if(!/abort|draco|memory|wasm/i.test(String(error?.message??error)))throw error;
   status.textContent='正在用单线程重新解码模型…';
   try{
    return await decode(1);
   }catch(cause){
    throw new Error('车站模型解码中断，请关闭其他试玩标签页后重试。',{cause});
   }
  }
 }
 let reportedProgress=-1;
 const [gltf,response,sky,rig]=await Promise.all([
  loadStationModel(decodeStation,event=>{
   const percent=Math.floor(100*event.loaded/event.total);
   if(percent===reportedProgress)return;
   reportedProgress=percent;
   const megabytes=Math.round(event.loaded/1e6);
   const totalMegabytes=Math.round(event.total/1e6);
   status.textContent=percent===100?'正在解码模型与贴图…':`正在读取车站模型 ${percent}% · ${megabytes} / ${totalMegabytes} MB`;
  }),
  fetch('./terrain.bin'),
  new THREE.TextureLoader().loadAsync('./world-sky.png').catch(()=>{throw Error('无法读取世界环境贴图 world-sky.png');}),
  new GLTFLoader().loadAsync('./station-lights.glb').catch(()=>{throw Error('无法读取 Blender 灯光文件 station-lights.glb');})
 ]);
 // The props export uses the station's world coordinates.
 const stationProps=await fetch('./station-props.glb')
  .then(response=>{
   if(!response.ok)throw Error('Could not load station props');
   return response.arrayBuffer();
  })
  .then(buffer=>decodeStation(buffer,new URL('.',import.meta.url).href))
  .catch(error=>console.warn('Could not load station props',error));
 if(stationProps){
  for(const name of ['Mesh_0023','Mesh_0036']){
   gltf.scene.getObjectByName(name)?.removeFromParent();
  }
  const serviceNotice=stationProps.scene.getObjectByName('平面');
  // The poster is 1024 × 1536. Its local X and Z axes span the paper.
  if(serviceNotice){
   const map=serviceNotice.material.map;
   // Crop the white margin baked into the poster image.
   const horizontalInset=.043;
   const verticalInset=.023;
   if(map){
    map.offset.set(horizontalInset,verticalInset);
    map.repeat.set(1-2*horizontalInset,1-2*verticalInset);
   }
   const printAspect=(2/3)*(1-2*horizontalInset)/(1-2*verticalInset);
   serviceNotice.scale.x=serviceNotice.scale.z*printAspect;
  }
  gltf.scene.add(stationProps.scene);
 }
 // Restore the original color atlas shared by the stairs and railing.
 await new THREE.ImageLoader().loadAsync('./story/stair-albedo.jpg').then(image=>{
  gltf.scene.traverse(mesh=>{
   const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
   for(const material of materials){
    if(!material?.map||!['Material_0.064','Material_0.058'].includes(material.name))continue;
    material.map.image=image;
    material.map.needsUpdate=true;
   }
  });
 }).catch(error=>console.warn('Could not restore stair texture',error));
 if(safeGraphics){
  const maxSize=recoveryGraphics?768:1280;
  const sources=new Set();
  gltf.scene.traverse(object=>{
   if(!object.isMesh)return;
   const materials=Array.isArray(object.material)?object.material:[object.material];
   for(const material of materials){
    for(const texture of Object.values(material)){
     const source=texture?.isTexture?texture.source:null;
     if(!source||sources.has(source))continue;
     sources.add(source);
     const bitmap=source.data;
     const ratio=maxSize/Math.max(bitmap?.width??0,bitmap?.height??0);
     if(!(ratio<1))continue;
     const surface=new OffscreenCanvas(Math.round(bitmap.width*ratio),Math.round(bitmap.height*ratio));
     surface.getContext('2d').drawImage(bitmap,0,0,surface.width,surface.height);
     texture.image=surface.transferToImageBitmap();
     texture.needsUpdate=true;
    }
   }
  });
 }
 const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:safeGraphics?'default':'high-performance'});
 const view=document.querySelector('#view');
 function sizeRenderer(){
  const width=Math.max(1,view.clientWidth);
  const height=Math.max(1,view.clientHeight);
  camera.aspect=width/height;
  camera.updateProjectionMatrix();
  const pixelLimit=recoveryGraphics?460000:safeGraphics?820000:2600000;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(pixelLimit/(width*height))));
  renderer.setSize(width,height,false);
 }
 sizeRenderer();
 const canvas=renderer.domElement;
 canvas.tabIndex=0;
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  recovery.hidden=false;
  status.textContent='图形渲染中断，请用兼容画质重试。';
 });
 const gl=renderer.getContext();
 view.append(canvas);
 sky.colorSpace=THREE.SRGBColorSpace;
 sky.mapping=THREE.EquirectangularReflectionMapping;
 const neutralEnvironment=makeNeutralEnvironment();
 const lighting={
  sky:true,skyStrength:1,skySaturation:.72,skyHue:0,
  ibl:true,iblStrength:.18,air:true,airStrength:1,local:true,localStrength:1
 };
 if(!response.ok)throw Error('无法读取碰撞数据');
 let opening;
 const controller=createController(new Int16Array(await response.arrayBuffer()),{
  additionalObstacle:(x,y,z)=>opening?.hitsNpc(x,y,z),
  onReset:()=>opening?.resetSound()
 });
 const {player}=controller;
 const preview=new URLSearchParams(location.search);
 const endingReturn=preview.get('ending')==='b';
 const bridgeStart=preview.get('view')==='bridge';
 const lightingStart=preview.get('view')==='lighting';
 if(bridgeStart){
  Object.assign(player,{x:-10,y:controller.floor(-10,-41,17),z:-41,pitch:-.08});
 }else if(lightingStart){
  Object.assign(player,{x:-16,y:controller.floor(-16,19,6),z:19,yaw:-Math.PI/2,pitch:.045});
 }
 if(preview.has('qa'))globalThis.stationQA={player,renderer:renderer.info};
 scene.add(gltf.scene,rig.scene);
 let pendant;
 // Keep the hanging station-house lamp dominant over the shelter and streetlights.
 rig.scene.traverse(light=>{
  if(!light.isPointLight)return;
  const {x,y,z}=light.position;
  if(y>20){
   if(Math.abs(z+45.29)<.04&&Math.abs(x-11.34)<.05)light.position.z=-49.70;
   light.intensity*=.46;
  }else if(Math.abs(z-20.97)<.25&&Math.abs(x-9.53)<.25){
   if(!pendant||light.intensity>pendant.intensity)pendant=light;
  }else if(x<0){
   light.intensity*=.40;
  }else{
   light.intensity*=z>0?.59:.44;
  }
 });
 let keyLight;
 if(pendant){
  const warmWhite=new THREE.Color(0xffebd4);
  keyLight=new THREE.SpotLight(warmWhite,pendant.intensity*4.1,24,.58,.78,2);
  keyLight.name='Station house pendant key';
  pendant.getWorldPosition(keyLight.position);
  keyLight.position.y-=.28;
  keyLight.target.position.set(keyLight.position.x,5.53,keyLight.position.z);
  scene.add(keyLight,keyLight.target);
  rig.scene.traverse(light=>{
   if(light.isPointLight&&light.position.distanceToSquared(pendant.position)<.04){
    light.color.copy(warmWhite);
    light.intensity*=.13;
    light.distance=12;
   }
  });
 }
 const lampPanel=new THREE.BufferGeometry();
 lampPanel.setAttribute('position',new THREE.Float32BufferAttribute([
  10.53,21.90,-49.92,11.96,21.53,-49.92,
  10.53,21.90,-49.27,11.96,21.53,-49.27
 ],3));
 lampPanel.setIndex([0,1,2,1,3,2]);
 const bridgeLamp=new THREE.Mesh(lampPanel,new THREE.MeshBasicMaterial({
  color:new THREE.Color(.35,.22,.10),side:THREE.DoubleSide
 }));
 bridgeLamp.name='Bridge streetlight luminous panel';
 scene.add(bridgeLamp);
 fillTracksideSlope(gltf.scene,controller.floor);
 gltf.scene.traverse(object=>{
  if(/^COL_(Boundary|Obstacle)/.test(object.name))object.visible=false;
 });
 const trackEnd=restoreTrackInstances(gltf.scene);
 addDistantRailway(scene,trackEnd);
 addStationLightShadows(renderer,scene,gltf.scene,rig.scene);
 const localLights=[];
 scene.traverse(light=>{
  if(light.isSpotLight||light.isPointLight)localLights.push([light,light.intensity]);
 });
 const routeLights=localLights.filter(([light])=>light.position.y>19&&light.position.z>30)
  .sort(([a],[b])=>a.position.z-b.position.z);
 const routePower=new Map();
 let lightSequence=0;
 async function revealRoute(reveal=true){
  const sequence=++lightSequence;
  const stops=[...new Set(routeLights.map(([light])=>Math.round(light.position.z)))];
  for(const [light] of routeLights)routePower.set(light,.04);
  applyLighting();requestDraw();
  if(!reveal)return;
  for(const stop of stops){
   await new Promise(resolve=>setTimeout(resolve,360));
   if(sequence!==lightSequence)return;
   for(const [light] of routeLights){
    if(Math.round(light.position.z)===stop)routePower.set(light,2.15);
   }
   applyLighting();requestDraw();
  }
 }

 const keys=new Set();
 const drawingSize=renderer.getDrawingBufferSize(new THREE.Vector2());
 const depth=new THREE.DepthTexture(drawingSize.x,drawingSize.y,THREE.UnsignedIntType);
 const target=new THREE.WebGLRenderTarget(drawingSize.x,drawingSize.y,{
  type:!safeGraphics&&gl.getExtension('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType,
  samples:safeGraphics?0:Math.min(2,gl.getParameter(gl.MAX_SAMPLES)),
  depthTexture:depth
 });
 const atmosphere=makeStationAtmosphere(depth,keyLight?[keyLight]:[],target.texture.type,safeGraphics);
 atmosphere.resize(drawingSize.x,drawingSize.y);
 const display=new THREE.Scene();
 const displayCamera=new THREE.Camera();
 const rawView=new THREE.ShaderMaterial({
  uniforms:{
   image:{value:target.texture},air:{value:atmosphere.texture},depthMap:{value:depth},
   useAir:{value:true},skySaturation:{value:1},skyHue:{value:0},
   frameSize:{value:drawingSize},exposure:{value:2**.765550971},gamma:{value:1.311}
  },
  vertexShader:'varying vec2 screenUV; void main(){screenUV=uv; gl_Position=vec4(position.xy,0.0,1.0);}',
  fragmentShader:`varying vec2 screenUV;
    uniform sampler2D image;
    uniform sampler2D air;
    uniform sampler2D depthMap;
    uniform bool useAir;
    uniform float skySaturation;
    uniform float skyHue;
    uniform vec2 frameSize;
    uniform float exposure;
    uniform float gamma;
    vec3 brightSource(vec2 uv){
      // Do not replicate bright edge pixels into the bloom as the camera turns.
      if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return vec3(0.);
      if(texture2D(depthMap,uv).r>=1.)return vec3(0.);
      float transmission=useAir?texture2D(air,uv).a:1.;
      vec3 light=texture2D(image,uv).rgb*transmission*exposure;
      float peak=max(max(light.r,light.g),light.b);
      return light*smoothstep(.75,1.3,peak)/(1.+peak);
    }
    void main(){
      vec4 fog=useAir?texture2D(air,screenUV):vec4(0.,0.,0.,1.);
      vec3 base=texture2D(image,screenUV).rgb;
      if(texture2D(depthMap,screenUV).r>=1.){
        const vec3 luma=vec3(.2126,.7152,.0722);
        float brightness=dot(base,luma);
        vec3 gray=vec3(brightness);
        vec3 chroma=base-gray;
        vec3 rotated=chroma*cos(skyHue)+cross(vec3(.5773503),chroma)*sin(skyHue);
        base=max(gray+skySaturation*(rotated-vec3(dot(rotated,luma))),vec3(0.));
      }
      vec3 linearRGB=base*fog.a+fog.rgb;
      vec3 exposed=max(linearRGB*exposure,vec3(0.0));
      vec2 pixel=vec2(1.)/frameSize;
      vec3 glow=brightSource(screenUV)*.12;
      for(int i=0;i<8;i++){
        float angle=float(i)*.785398;
        vec2 offset=vec2(cos(angle),sin(angle))*pixel;
        glow+=brightSource(screenUV+offset*4.)*.035;
        glow+=brightSource(screenUV+offset*12.)*.02;
      }
      exposed+=glow;
      float peak=max(max(exposed.r,exposed.g),exposed.b);
      // Roll off highlights smoothly before the display clips them.
      float excess=max(peak-.55,0.);
      exposed*=1.-(excess*excess)/((.45+excess)*max(peak,.001));
      gl_FragColor=vec4(pow(exposed,vec3(1.0/gamma)),1.0);
    }`,
  depthWrite:false,
  depthTest:false,
  toneMapped:false
 });
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(2,2),rawView);
 screen.frustumCulled=false;
 display.add(screen);
 const controls=['KeyW','KeyA','KeyS','KeyD','Space','KeyR'];
 let jump=false,started=false,running=false,frame=0,timer=0,previous=0,accumulator=0;
 let night=false;
 let edgeTurn=0,lastPointer=null;
 let lastRender=null;
 let lastDrawTime=0;
 let directRendering=recoveryGraphics;
 let checkFirstFrame=!directRendering;
 let cameraY=player.y;
 const environmentPanel=document.querySelector('#environment-panel');
 const environmentOpen=document.querySelector('#environment-open');
 const environmentClose=document.querySelector('#environment-close');
 function applyLighting(){
  scene.background=lighting.sky?sky:null;
  scene.backgroundIntensity=lighting.skyStrength*(night?1:1.65);
  scene.environment=lighting.ibl?neutralEnvironment:null;
  scene.environmentIntensity=lighting.iblStrength*(night?1:1.4);
  for(const [light,intensity] of localLights){
   light.intensity=lighting.local?intensity*lighting.localStrength*(routePower.get(light)??1):0;
  }
  rawView.uniforms.skySaturation.value=lighting.skySaturation;
  rawView.uniforms.skyHue.value=THREE.MathUtils.degToRad(lighting.skyHue);
  rawView.uniforms.useAir.value=!recoveryGraphics&&lighting.air&&lighting.airStrength>0;
 }
 function toggleEnvironment(open){
  if(open&&running){
   if(document.pointerLockElement===canvas)document.exitPointerLock();
   showPaused();
  }
  environmentPanel.hidden=!open;
  overlay.toggleAttribute('data-tuning',open);
  (open?environmentClose:started?document.querySelector('#pause-settings'):environmentOpen).focus({preventScroll:true});
 }
 mountEnvironmentPanel(lighting,()=>{
  applyLighting();
  requestDraw();
 });

 environmentClose.addEventListener('click',()=>toggleEnvironment(false));
 opening=createOpening(scene,controller.floor,()=>{
  night=true;
  applyLighting();
 },requestDraw,revealRoute,gltf.scene,showPaused,rotation=>{
  player.pitch=rotation.x;
  player.yaw=rotation.y;
 },()=>location.replace(new URL("../village/SilentPool-II-Village-v1.22.html?from=station",import.meta.url)));
 function resetAtStation(){
  controller.reset();opening.resetSound();cameraY=player.y;keys.clear();jump=false;accumulator=0;previous=performance.now();
 }
 const settingsPanel=document.querySelector('#game-settings');
 const settingsBack=document.querySelector('#settings-back');
 const preferences={master:72,music:49,effects:80,sensitivity:30};
 const settingsStorageKey='silent-pool-settings';
 try{
  const saved=JSON.parse(localStorage.getItem(settingsStorageKey));
  for(const key of Object.keys(preferences)){
   if(Number.isFinite(saved?.[key]))preferences[key]=THREE.MathUtils.clamp(saved[key],0,100);
  }
 }catch{}
 let mouseSensitivity=1;
 function applyPreferences(){
  menuMusicGain=preferences.master*preferences.music/10000*.48;
  if(!menuMusic.paused&&!menuMusicFade)menuMusic.volume=menuMusicGain;
  opening.setSoundMix({master:preferences.master/100,music:preferences.music/100,effects:preferences.effects/100});
  mouseSensitivity=.4+preferences.sensitivity*.02;
  openingVideo.volume=preferences.master/100;
 }
 for(const key of Object.keys(preferences)){
  const input=document.querySelector('#setting-'+key);
  input.value=preferences[key];
  input.style.setProperty('--fill',input.value+'%');
  input.oninput=()=>{
   preferences[key]=Number(input.value);
   input.style.setProperty('--fill',input.value+'%');
   applyPreferences();
   try{localStorage.setItem(settingsStorageKey,JSON.stringify(preferences));}catch{}
  };
 }
 applyPreferences();
 let settingsTrigger;
 function openSettings(event){
  settingsTrigger=event.currentTarget;
  settingsPanel.hidden=false;
  overlay.setAttribute('data-settings','');
  settingsPanel.querySelector('input').focus({preventScroll:true});
 }
 function closeSettings(){
  settingsPanel.hidden=true;
  overlay.removeAttribute('data-settings');
  settingsTrigger?.focus({preventScroll:true});
 }
 environmentOpen.onclick=openSettings;
 settingsBack.onclick=closeSettings;
 applyLighting();
 function draw(){
  if(gl.isContextLost())return;
  camera.position.set(player.x,cameraY+4.4,player.z);
  camera.rotation.set(player.pitch,player.yaw,0);
  opening.inspectCamera(camera);
  opening.aim(camera,running);
  if(!directRendering){
   renderer.setRenderTarget(target);
   renderer.render(scene,camera);
   if(rawView.uniforms.useAir.value)atmosphere.render(renderer,camera,lighting.airStrength);
   renderer.setRenderTarget(null);
   renderer.render(display,displayCamera);
   if(checkFirstFrame){
    checkFirstFrame=false;
    const pixel=new Uint8Array(4);
    // Some graphics drivers draw the lighting pass entirely black.
    directRendering=![[.2,.25],[.5,.25],[.8,.25],[.25,.65],[.7,.7]].some(([x,y])=>{
     gl.readPixels(Math.floor(drawingSize.x*x),Math.floor(drawingSize.y*y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
     return Math.max(pixel[0],pixel[1],pixel[2])>2;
    });
   }
  }
  if(directRendering){
   renderer.setRenderTarget(null);
   renderer.render(scene,camera);
  }
  if(lastRender)gl.deleteSync(lastRender);
  lastRender=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  gl.flush();
  lastDrawTime=performance.now();
 }
 function showPaused(){
  if(running)opening.pauseSound();
  running=false;
  explorationTools.hidden=true;
  toolsCursor=false;
  edgeTurn=0;
  lastPointer=null;
  clearInterval(timer);
  clearTimeout(frame);
  frame=0;
  keys.clear();
  jump=false;
  opening.aim(camera,false);
  overlay.hidden=false;
  reticle.hidden=true;
  heading.textContent=started?'已暂停':'Silent Pool';
  if(!started)void menuVideo.play().catch(()=>{});
  overlay.toggleAttribute('data-paused',started);
  play.textContent=started?'继续探索':'Step Inside';
  status.textContent='';
  if(environmentPanel.hidden&&!overlay.hasAttribute('data-quit'))(started?pauseResume:play).focus({preventScroll:true});
 }
 function requestDraw(){
  if(!frame&&!gl.isContextLost())frame=setTimeout(()=>{
   frame=0;
   if(lastRender&&performance.now()-lastDrawTime<160&&gl.clientWaitSync(lastRender,0,0)===gl.TIMEOUT_EXPIRED){
    requestDraw();
    return;
   }
   draw();
  },16);
 }
 function simulate(){
  const now=performance.now();
  if(!running)return;
  if(opening.needsCursor&&document.pointerLockElement===canvas)document.exitPointerLock();
  opening.pollGamepad();
  if(opening.blocked||gameJournal.isRuleOpen){opening.walkingSound(false);keys.clear();previous=now;accumulator=0;edgeTurn=0;lastPointer=null;return;}
  const elapsed=Math.min((now-previous)/1000,.12);
  if(edgeTurn&&document.pointerLockElement!==canvas){
   player.yaw=(player.yaw-edgeTurn*elapsed)%(Math.PI*2);
   requestDraw();
  }
  accumulator+=elapsed;
  previous=now;
  if(!keys.size&&!jump&&player.grounded&&Math.abs(cameraY-player.y)<.005){opening.walkingSound(false);accumulator=0;return;}
  const dt=1/100;
  const forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
  const right=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  const speed=10.5/Math.max(1,Math.hypot(forward,right));
  const x=(Math.cos(player.yaw)*right-Math.sin(player.yaw)*forward)*speed*dt;
  const z=(-Math.sin(player.yaw)*right-Math.cos(player.yaw)*forward)*speed*dt;
  if(accumulator<dt)return;
  const startX=player.x,startZ=player.z;
  while(accumulator>=dt){
   controller.tick(dt,x,z,jump);
   opening.checkBridgeExit(player,resetAtStation);
   if(opening.changingScene){requestDraw();return;}
   const heightDelta=player.y-cameraY;
   cameraY+=Math.abs(heightDelta)>3?heightDelta:heightDelta*(1-Math.exp(-22*dt));
   jump=false;
   accumulator-=dt;
  }
  const distance=Math.hypot(player.x-startX,player.z-startZ);
  opening.walkingSound(player.grounded&&distance>.015&&distance<2);
  requestDraw();
 }
 function startExploring(){
  if(running||gl.isContextLost())return;
  started=running=true;
 document.querySelector('#control-guide').hidden=false;
  explorationTools.hidden=false;
  menuVideo.pause();
  status.textContent='';
  overlay.hidden=true;
  reticle.hidden=false;
  canvas.focus({preventScroll:true});
  previous=performance.now();
  accumulator=0;
  timer=setInterval(simulate,10);
  if(!endingReturn)void opening.arrive();
  requestDraw();
 }
 pauseResume.onclick=()=>play.click();
 document.querySelector('#pause-settings').onclick=openSettings;
 document.querySelector('#pause-main-menu').onclick=()=>location.reload();
 function openJournal(trigger){
  gameJournal.open(()=>{
   if(trigger===journalTool)enterGame();
   else trigger.focus();
  });
 }
 const journalButton=document.querySelector('#pause-journal');
 journalButton.onclick=()=>openJournal(journalButton);
 const explorationTools=document.querySelector('#exploration-tools');
 const journalTool=document.querySelector('#journal-tool');
 gameJournal.bind(journalTool);
 let toolsCursor=false;
 journalTool.onclick=()=>{
  if(!running||opening.blocked)return;
  showPaused();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  openJournal(journalTool);
 };
 function enterGame(){
  if(gl.isContextLost()){overlay.hidden=false;return;}
  opening.startSound();
  if(opening.needsCursor){startExploring();return;}
  try{
   Promise.resolve(canvas.requestPointerLock()).catch(startExploring);
  }catch{
   startExploring();
  }
 }
 function finishCinematic(){
  if(cinematic.hidden)return;
  cinematic.hidden=true;
  openingVideo.pause();
  openingVideo.removeAttribute('src');
  openingVideo.load();
  enterGame();
 }
 openingVideo.addEventListener('ended',finishCinematic);
 openingVideo.addEventListener('error',finishCinematic);
 skipOpening.addEventListener('click',finishCinematic);
 play.addEventListener('click',()=>{
  if(started||preview.has('start')||preview.has('view')){enterGame();return;}
  if(!cinematic.hidden)return;
  gameJournal.reset();
  menuVideo.pause();
  overlay.hidden=true;
  cinematic.hidden=false;
  openingVideo.src=openingVideo.dataset.source;
  skipOpening.focus({preventScroll:true});
  void openingVideo.play().catch(finishCinematic);
 });
 document.addEventListener('pointerlockerror',startExploring);
 document.addEventListener('pointerlockchange',()=>{
  lastPointer=null;
  edgeTurn=0;
  if(document.pointerLockElement===canvas){
   if(opening.needsCursor){document.exitPointerLock();return;}
   startExploring();
  }else if(running&&!toolsCursor&&!opening.needsCursor)showPaused();
 });
 canvas.addEventListener('click',()=>{if(running)opening.cursorClick();});
 canvas.addEventListener('mouseleave',()=>{edgeTurn=0;lastPointer=null;});
 document.addEventListener('mousemove',event=>{
  const locked=document.pointerLockElement===canvas;
  if(!running||opening.lookBlocked||(locked&&opening.needsCursor)||(!locked&&event.target!==canvas)){
   edgeTurn=0;
   lastPointer=null;
   return;
  }
  const point={x:event.clientX,y:event.clientY};
  const dx=locked?event.movementX:lastPointer?point.x-lastPointer.x:0;
  const dy=locked?event.movementY:lastPointer?point.y-lastPointer.y:0;
  lastPointer=locked?null:point;
  edgeTurn=0;
  if(!locked){
   const edgeWidth=28;
   const left=THREE.MathUtils.clamp((edgeWidth-event.offsetX)/edgeWidth,0,1);
   const right=THREE.MathUtils.clamp((event.offsetX-canvas.clientWidth+edgeWidth)/edgeWidth,0,1);
   edgeTurn=(right-left)*.58*mouseSensitivity;
  }
  if(!dx&&!dy)return;
  const yawStep=THREE.MathUtils.clamp(dx*.00185*mouseSensitivity,-.12,.12);
  const pitchStep=THREE.MathUtils.clamp(dy*.0016*mouseSensitivity,-.085,.085);
  player.yaw=(player.yaw-yawStep)%(Math.PI*2);
  player.pitch=THREE.MathUtils.clamp(player.pitch-pitchStep,-1.35,1.35);
  requestDraw();
 });
 addEventListener('keydown',event=>{
  if(!cinematic.hidden){
   if(event.code==='Escape'){event.preventDefault();finishCinematic();}
   return;
  }
  if(!settingsPanel.hidden){if(event.code==='Escape'){event.preventDefault();closeSettings();}return;}
  
  if(event.code==='Escape'&&opening.handlesEscape){
   event.preventDefault();opening.escape();requestDraw();return;
  }
  if(event.target instanceof HTMLInputElement&&event.target.type!=='range')return;
  if(event.code==='F2'&&!event.repeat){
   event.preventDefault();
   if(!play.disabled)toggleEnvironment(environmentPanel.hidden);
   return;
  }
  if(event.code==='Escape'&&!environmentPanel.hidden){
   toggleEnvironment(false);
   return;
  }
  if(!running||opening.lockboxActive)return;
  if(endingReturn){
   if(event.code==='KeyE'&&!event.repeat){event.preventDefault();opening.interact();}
   return;
  }
  if(!event.repeat&&event.code==='Tab'&&document.pointerLockElement===canvas){
   event.preventDefault();
   toolsCursor=true;
   document.exitPointerLock();
   journalTool.focus();
   return;
  }
  if(!event.repeat&&event.code==='KeyJ'){event.preventDefault();journalTool.click();return;}
  if(event.code==='KeyF'&&!event.repeat){event.preventDefault();opening.togglePhoto();return;}
  if(event.code==='Escape'){
   if(document.pointerLockElement===canvas)document.exitPointerLock();
   else showPaused();
   return;
  }
  if(event.code==='KeyE'&&!event.repeat&&!event.altKey&&!event.metaKey&&!event.ctrlKey){
   event.preventDefault();
   keys.clear();
   jump=false;
   opening.interact();
   requestDraw();
   return;
  }
  if(opening.blocked)return;
  if(!controls.includes(event.code)||event.altKey||event.metaKey||event.ctrlKey)return;
  event.preventDefault();
  keys.add(event.code);
  if(event.code==='Space'&&!event.repeat)jump=true;
  if(event.code==='KeyR'&&!event.repeat){controller.reset();opening.resetSound();cameraY=player.y;requestDraw();}
 });
 addEventListener('keyup',event=>keys.delete(event.code));
 function clearInput(){
  keys.clear();
  jump=false;
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  else if(running)showPaused();
 }
 addEventListener('blur',clearInput);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput();});
 function syncViewSize(){
  sizeRenderer();
  renderer.getDrawingBufferSize(drawingSize);
  target.setSize(drawingSize.x,drawingSize.y);
  atmosphere.resize(drawingSize.x,drawingSize.y);
  requestDraw();
 }
 addEventListener('resize',syncViewSize);
 new ResizeObserver(syncViewSize).observe(view);
 syncViewSize();
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  showPaused();
  clearInput();
  lastRender=null;
  play.disabled=true;
  environmentOpen.disabled=true;
  status.textContent='图形渲染中断，请用兼容画质重试。';
 });
 canvas.addEventListener('webglcontextrestored',()=>{
  lastRender=null;
  renderer.shadowMap.needsUpdate=true;
  draw();
  recovery.hidden=true;
  play.disabled=false;
  environmentOpen.disabled=false;
  status.textContent='图形上下文已恢复。';
 });
 await opening.passengersReady;
 if(endingReturn&&!gl.isContextLost()){
  opening.prepareEndingReturn(player);
  cameraY=player.y;
  startExploring();
  document.querySelector('#control-guide').hidden=true;
  explorationTools.hidden=true;
  reticle.hidden=true;
  draw();
  document.documentElement.classList.remove('ending-return-loading');
  void opening.playEndingReturn(player);
 }else{
  draw();
  showPaused();
  document.documentElement.classList.remove('ending-return-loading');
 }
 play.disabled=gl.isContextLost();
 environmentOpen.disabled=play.disabled;
 if(play.disabled)status.textContent='图形渲染中断，请用兼容画质重试。';
} catch(error) {
 document.documentElement.classList.remove('ending-return-loading');
 recovery.hidden=false;
 recovery.textContent=recoveryGraphics?'重新加载车站':'以兼容画质重试';
 status.textContent='加载失败。'+(error.message??error.error??String(error));
 console.error(error);
}









