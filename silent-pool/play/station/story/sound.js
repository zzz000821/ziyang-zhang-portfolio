const compressedTracks=new Set(['train','arrival']);
const volumes={arrival:.65,empty:.65,footsteps:.30,click:.32,digit:.38,dial:.4,rule:.34};
export function createStationSound(){
 const tracks=new Map();
 const levels=new Map();
 let mix={master:1,music:1,effects:1};
 function setLevel(name,volume){
  levels.set(name,volume);
  const audio=tracks.get(name);
  const background=name==='background';
  if(audio)audio.volume=Math.min(1,volume*mix.master*(background?mix.music:1.5*mix.effects));
 }
 let bedVolume=.24;
 function track(name){
  if(!tracks.has(name)){
   const audio=new Audio(new URL('./audio/'+name+(compressedTracks.has(name)?'.mp3':'.mp3'),import.meta.url));
   audio.preload='none';
   tracks.set(name,audio);
   setLevel(name,volumes[name]??.52);
  }
  return tracks.get(name);
 }
 function play(audio){
  if(audio.paused)void audio.play().catch(()=>{});
 }
 function cue(name){
  const audio=track(name);
  audio.currentTime=0;
  play(audio);
 }
 return {
  setMix(preferences){
   mix=preferences;
   for(const [name,level] of levels)setLevel(name,level);
  },
  start(){
   const bed=track('background');
   bed.loop=true;
   setLevel('background',bedVolume);
   play(bed);
   cue('click');
  },
  pause(){
   tracks.get('background')?.pause();
   tracks.get('footsteps')?.pause();
  },
  walking(moving){
   if(!moving){tracks.get('footsteps')?.pause();return;}
   const steps=track('footsteps');
   steps.loop=true;
   play(steps);
  },
  finishArrival(){
   const start=performance.now();
   const initial=bedVolume;
   bedVolume=.52;
   function fade(now){
    const blend=Math.min((now-start)/1400,1);
    setLevel('background',initial+(bedVolume-initial)*blend);
    if(blend<1)requestAnimationFrame(fade);
   }
   requestAnimationFrame(fade);
  },
  setBackgroundVolume(volume){
   bedVolume=volume;
   setLevel('background',volume);
  },
  stop(name){tracks.get(name)?.pause();},
  cue
 };
}
