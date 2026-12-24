import * as THREE from 'three';

// Neutral equirectangular light probe with a broad upper hemisphere and a dark ground.
// This texture feeds reflections and diffuse IBL only, never the visible sky.
export function makeNeutralEnvironment() {
 const width=128;
 const height=64;
 const pixels=new Uint8Array(width*height*4);
 for(let y=0;y<height;y++){
  const elevation=Math.sin(Math.PI*((y+.5)/height-.5));
  for(let x=0;x<width;x++){
   const azimuth=Math.PI*2*(x+.5)/width;
   const softLight=Math.max(0,.75*elevation+.66*Math.cos(azimuth)*Math.sqrt(1-elevation*elevation));
   const level=.035+.22*THREE.MathUtils.smoothstep(elevation,-.2,.75)+.25*softLight**3;
   const index=(y*width+x)*4;
   pixels.fill(Math.round(level*255),index,index+3);
   pixels[index+3]=255;
  }
 }
 const probe=new THREE.DataTexture(pixels,width,height);
 probe.mapping=THREE.EquirectangularReflectionMapping;
 probe.colorSpace=THREE.LinearSRGBColorSpace;
 probe.magFilter=probe.minFilter=THREE.LinearFilter;
 probe.needsUpdate=true;
 return probe;
}

function makeControl(section, definition, settings, update) {
 const [key,label,min,max,step]=definition;
 const row=document.createElement('label');
 const input=document.createElement('input');
 const checkbox=min===undefined;
 const color=min==='color';
 input.type=checkbox?'checkbox':color?'color':'range';
 let value;
 if(checkbox){
  input.checked=settings[key];
  row.append(input,label);
 }else if(color){
  input.value=settings[key];
  row.append(label,input);
 }else{
  Object.assign(input,{min,max,step,value:settings[key]});
  input.setAttribute('aria-label',label);
  value=document.createElement('output');
  value.value=input.value;
  row.append(label,value,input);
 }
 input.addEventListener('input',()=>{
  settings[key]=checkbox?input.checked:color?input.value:input.valueAsNumber;
  if(value)value.value=input.value;
  update(key);
 });
 section.append(row);
 return ()=>{
  if(checkbox)input.checked=settings[key];
  else input.value=settings[key];
  if(value)value.value=input.value;
 };
}

export function mountGraphicPanel(defaults, update) {
 const panel=document.querySelector('#environment-panel');
 const settings={...defaults};
 const section=document.createElement('fieldset');
 const legend=document.createElement('legend');
 legend.textContent='NPR Shader';
 section.append(legend);
 const reset=document.createElement('button');
 reset.type='button';
 reset.className='shader-reset';
 reset.textContent='重置 Shader';
 section.append(reset);
 const colors=document.createElement('div');
 colors.className='shader-colors';
 section.append(colors);
 const refresh=[];
 function apply(key){
  if(key==='lower')settings.upper=Math.max(settings.upper,Math.round((settings.lower+.01)*100)/100);
  if(key==='upper')settings.lower=Math.min(settings.lower,Math.round((settings.upper-.01)*100)/100);
  for(const render of refresh)render();
  update(settings);
 }
 for(const definition of [['dark','暗部','color'],['mid','中间调','color'],['light','亮部','color']]){
  refresh.push(makeControl(colors,definition,settings,apply));
 }
 for(const definition of [['lower','暗 → 中',0,.99,.01],['upper','中 → 亮',.01,1,.01],
  ['texture','基础贴图与固有色',0,1,.01],['emission','标牌发光',0,2,.01]]){
  refresh.push(makeControl(section,definition,settings,apply));
 }
 reset.addEventListener('click',()=>{
  Object.assign(settings,defaults);
  apply();
 });
 panel.append(section);
}

export function mountEnvironmentPanel(settings, update) {
 const panel=document.querySelector('#environment-panel');
 const groups=[
  ['可见天空',[['sky','开启天空'],['skyStrength','亮度',0,2,.01],
   ['skySaturation','饱和度',0,2,.01],['skyHue','色调',-180,180,1]]],
  ['环境照明',[['ibl','开启环境照明'],['iblStrength','强度',0,1,.01]]],
  ['空气氛围',[['air','开启空气氛围'],['airStrength','密度',0,2,.01]]],
  ['局部光照',[['local','开启局部灯光'],['localStrength','强度',0,2,.01]]]
 ];
 for(const [title,controls] of groups){
  const section=document.createElement('fieldset');
  const legend=document.createElement('legend');
  legend.textContent=title;
  section.append(legend);
  for(const control of controls)makeControl(section,control,settings,update);
  panel.append(section);
 }
}
