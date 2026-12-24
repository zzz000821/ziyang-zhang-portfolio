export function createDialogue(){
 const panel=document.querySelector('#opening-dialogue');
 const portrait=document.querySelector('#opening-portrait');
 const npcText=document.querySelector('#opening-response');
 const speaker=document.querySelector('#opening-speaker');
 const subtitle=document.querySelector('#opening-subtitle');
 const subtitleSpeaker=document.querySelector('#subtitle-speaker');
 const subtitleText=document.querySelector('#subtitle-text');
 let text=npcText;
 let lines=[],index=0,characters=[],timer,done=null;
 function showCharacters(value){
  if(!value.includes('■')){text.textContent=value;return;}
  const blocks=Array.from(value).filter(character=>character==='■').map(()=>{
   const block=new Image();
   block.className='dialogue-block';
   block.src='./ui-icons/square.png';
   block.alt='';
   return block;
  });
  text.setAttribute('aria-label','Unintelligible speech');
  text.replaceChildren(...blocks);
 }
 function display(){
  const line=lines[index];
  const isNpc=line.npc===true;
  panel.classList.toggle('show',isNpc);
  portrait.classList.toggle('show',isNpc&&!!portrait.dataset.actor);
  subtitle.classList.toggle('show',!isNpc);
  if(isNpc)speaker.textContent=line.speaker??'';
  else subtitleSpeaker.textContent=line.speaker||'PLAYER';
  text=isNpc?npcText:subtitleText;
  text.removeAttribute('aria-label');
  text.textContent='';
  characters=Array.from(line.text);
  let count=0;
  clearInterval(timer);
  timer=setInterval(()=>{
   showCharacters(characters.slice(0,++count).join(''));
   if(count>=characters.length){clearInterval(timer);timer=null;}
  },line.text.includes('■')?95:24);
 }
 function next(){
  if(!done)return;
  if(timer!==null){
   clearInterval(timer);
   timer=null;
   showCharacters(characters.join(''));
   return;
  }
  if(++index<lines.length){display();return;}
  finish();
 }
 function finish(){
  if(!done)return;
  clearInterval(timer);
  timer=null;
  const complete=done;
  done=null;
  panel.classList.remove('show');
  subtitle.classList.remove('show');
  portrait.classList.remove('show');
  setTimeout(complete,200);
 }
 function play(script,actor){
  lines=script;
  index=0;
  portrait.dataset.actor=actor?.portrait?'custom':actor?.id??'';
  portrait.style.backgroundImage=actor?.portrait?`url("${actor.portrait}")`:'';
  display();
  return new Promise(resolve=>{done=resolve;});
 }
 return {play,next,finish,get active(){return !!done;}};
}
