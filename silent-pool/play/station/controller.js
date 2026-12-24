import {layout} from './collision-data.js';

const RADIUS=.64;
const BODY=5.65;
const STEP_UP=1.02;
const SNAP_DOWN=1.12;
const GRAVITY=42;
const JUMP=14.8;
const PLATFORM_EDGE=-.1;
const PLATFORM_TOP=5.53;
const DRAIN_FLOOR=3.37;
const alongsidePlatform=z=>z>=-55.75&&z<=232.75;
// Keep the player's full width clear of the track bed below the footbridge.
const TRACK_WEST=-16.5-RADIUS;
const TRACK_EAST=PLATFORM_EDGE+RADIUS;
const TRACK_GUARD_TOP=12;
const overTrack=x=>x>TRACK_WEST&&x<TRACK_EAST;

// Rail collision follows the bridge deck and eastern stair flight.
const bridgeRails=[
 [5.66,-39,5.66,-21.5,6.2,21],
 [9.85,-40.2,9.85,-21.5,6.2,21],
 [-39.5,-44.15,5.65,-44.15,14,21],
 [-39.5,-37.95,5.65,-37.95,14,21],
 [-45.9,-53.9,-45.9,-38.05,12.8,18.8],
 [-45.9,-38.05,-39.5,-38.05,12.8,18.8],
 [-43,-54.1,-20,-54.1,8,18],
 [-40.2,-49.8,-23.2,-49.8,8.4,17]
];

function distanceSquared(x,z,ax,az,bx,bz){
 const dx=bx-ax,dz=bz-az;
 const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
 return (x-ax-t*dx)**2+(z-az-t*dz)**2;
}

export function createController(data,{additionalObstacle=()=>false,onReset=()=>{}}={}){
 const player={x:6,y:5.53,z:13,vy:0,yaw:0,pitch:0,grounded:true};
 const spawn={...player};
 const lastSafe={x:spawn.x,y:spawn.y,z:spawn.z};
 const {base,step,width,depth,layers,solids,walls}=layout;
 const structure=[...walls.map(w=>[...w,-100,100]),...bridgeRails];
 function floor(x,z,limit){
  const ix=Math.round((x-base[0])/step),iz=Math.round((z-base[1])/step);
  if(ix<0||iz<0||ix>=width||iz>=depth)return -Infinity;
  const start=(iz*width+ix)*layers;
  let highest=-Infinity;
  for(let i=start;i<start+layers&&data[i]!==-32768;i++){
   const y=data[i]/100;
   if(y<=limit&&y>highest)highest=y;
  }
  // Support the narrow join between the track bed and platform side.
  if(x>=2.1&&x<2.875&&alongsidePlatform(z)&&DRAIN_FLOOR<=limit){
   highest=Math.max(highest,DRAIN_FLOOR);
  }
  // Continuous walking surfaces through the measured stair nosings.
  if(x>=6.1&&x<=9.5&&z>=-37.1&&z<=-20.85){
   const ramp=5.53+(-z-20.85)*10.47/16.25;
   if(ramp<=limit)return ramp;
  }
  // Photogrammetry leaves sub-tread holes in the western flight.
  // A continuous surface through the measured nosings closes them.
  if(x>=-40.7&&x<=-23.4&&z>=-53.85&&z<=-50.15){
   const ramp=14.17-(x+40.7)*5.92/17.3;
   if(ramp<=limit)return ramp;
  }
  return highest;
 }
 function obstructed(x,y,z){
  if(additionalObstacle(x,y,z))return true;
  if(x<-59||x>51||z<-153||z>224)return true;
  if(x>=PLATFORM_EDGE&&x<.2&&alongsidePlatform(z)&&y<PLATFORM_TOP-.13&&y+BODY>DRAIN_FLOOR)return true;
  for(const [ax,az,bx,bz,bottom,top] of structure){
   if(y+BODY>bottom&&y<top&&distanceSquared(x,z,ax,az,bx,bz)<RADIUS**2)return true;
  }
  for(const [minX,minY,minZ,maxX,maxY,maxZ] of solids){
   if(y+.1>=maxY||y+BODY<=minY)continue;
   const dx=x-Math.max(minX,Math.min(maxX,x)),dz=z-Math.max(minZ,Math.min(maxZ,z));
   if(dx*dx+dz*dz<RADIUS**2)return true;
  }
  return false;
 }
 function rememberSafeGround(){
  if(!overTrack(player.x)||player.y>=TRACK_GUARD_TOP){
   Object.assign(lastSafe,{x:player.x,y:player.y,z:player.z});
  }
 }
 function reset(){
  Object.assign(player,spawn);
  rememberSafeGround();
 }
 function tick(dt,moveX,moveZ,jump){
  if(player.grounded)rememberSafeGround();
  if(jump&&player.grounded){
   player.grounded=false;
   player.vy=JUMP;
  }

  if(player.x+moveX<-59||player.x+moveX>51||player.z+moveZ<-153||player.z+moveZ>224){
   reset();
   onReset();
   return;
  }
  function move(x,z){
   if(player.y<TRACK_GUARD_TOP&&(
    (player.x>=TRACK_EAST&&x<TRACK_EAST)||
    (player.x<=TRACK_WEST&&x>TRACK_WEST)
   ))return;
   // Let a player walking into the platform edge climb out of the track bed.
   const approachingPlatform=player.grounded&&x>player.x&&player.x<.2
    &&x>=PLATFORM_EDGE&&alongsidePlatform(z)
    &&player.y>=DRAIN_FLOOR-.15&&player.y<PLATFORM_TOP-.13;
   const landing=approachingPlatform?floor(x,z,PLATFORM_TOP+.15):-Infinity;
   const canClimb=landing>=PLATFORM_TOP-.13;
   const nextFloor=canClimb?landing:floor(x,z,player.y+STEP_UP);
   const y=player.grounded&&nextFloor>player.y-SNAP_DOWN?nextFloor:player.y;
   if(obstructed(x,y,z))return;
   player.x=x;
   player.z=z;
   player.y=y;
  }
  if(moveX)move(player.x+moveX,player.z);
  if(moveZ)move(player.x,player.z+moveZ);

  const supporting=floor(player.x,player.z,player.y+(player.grounded?STEP_UP:.06));
  if(player.grounded&&supporting>=player.y-SNAP_DOWN){
   player.y=supporting;
   return;
  }
  player.grounded=false;
  player.vy-=GRAVITY*dt;
  const nextY=player.y+player.vy*dt;
  if(overTrack(player.x)&&player.vy<0&&nextY<TRACK_GUARD_TOP){
   Object.assign(player,lastSafe,{vy:0,grounded:true});
   return;
  }
  if(player.vy<=0&&supporting>=nextY){
   player.y=supporting;
   player.vy=0;
   player.grounded=true;
  }else if(player.vy>0&&obstructed(player.x,nextY,player.z)){
   player.vy=0;
  }else{
   player.y=nextY;
  }
  if(player.y<-18){reset();onReset();}
 }
 return {player,reset,tick,floor,obstructed};
}

