export function createProps(sound){
 const paper=document.querySelector('#story-photo');
 const notice=document.querySelector('#service-notice-view');
 notice.querySelector('button').onclick=()=>{notice.hidden=true;};
 const inputPanel=document.querySelector('#story-input');
 const wordSlots=[...inputPanel.querySelectorAll('.word-slot')];
 const wordCards=wordSlots.map(slot=>slot.querySelector('.word-card'));
 let wordOrder=[],wordDrag=null;
 const zoom=paper.querySelector('#photo-zoom');
 const photoTitle=paper.querySelector('#photo-title');
 const photoImage=paper.querySelector('#photo-image');
 const detail=paper.querySelector('#photo-detail');
 const detailText=paper.querySelector('#photo-detail-text');
 function setZoom(expanded){
  paper.toggleAttribute('data-zoom',expanded);
  zoom.setAttribute('aria-pressed',String(expanded));
  photoTitle.setAttribute('aria-pressed',String(expanded));
 }
 function closeDetail(){
  detail.hidden=true;
  photoImage.hidden=false;
 }
 zoom.onclick=photoTitle.onclick=()=>{
  closeDetail();
  setZoom(!paper.hasAttribute('data-zoom'));
 };
 paper.querySelector('#photo-detail-back').onclick=()=>{
  closeDetail();
  zoom.focus();
 };
 function hidePhoto(){
  paper.hidden=true;
  closeDetail();
  setZoom(false);
 }
 const message=inputPanel.querySelector('output');
 function drawWords(){
  wordCards.forEach((card,index)=>{
   const word=wordOrder[index];
   card.dataset.word=word.toLowerCase();
   const glyph=new Image();
   glyph.alt=word;
   glyph.draggable=false;
   glyph.src='./story/word-art/'+card.dataset.word+'.png';
   card.replaceChildren(glyph);
   card.setAttribute('aria-label',wordOrder[index]+', position '+(index+1));
  });
 }
 function moveWord(from,to){
  if(from===to||to<0||to>=wordOrder.length)return;
  const [word]=wordOrder.splice(from,1);
  wordOrder.splice(to,0,word);
  message.textContent='';
  drawWords();
  wordCards[to].focus();
 }
 function clearWordDrag(){
  if(!wordDrag)return;
  const {card,id}=wordDrag;
  wordDrag=null;
  card.classList.remove('dragging');
  card.style.removeProperty('transform');
  if(card.hasPointerCapture(id))card.releasePointerCapture(id);
 }
 wordCards.forEach((card,index)=>{
  card.onpointerdown=event=>{
   if(event.button!==0||!event.isPrimary||wordDrag)return;
   card.setPointerCapture(event.pointerId);
   wordDrag={card,id:event.pointerId,x:event.clientX,y:event.clientY};
   card.classList.add('dragging');
  };
  card.onpointermove=event=>{
   if(wordDrag?.id!==event.pointerId)return;
   card.style.transform='translate('+(event.clientX-wordDrag.x)+'px,'+(event.clientY-wordDrag.y)+'px)';
  };
  card.onpointerup=event=>{
   if(wordDrag?.id!==event.pointerId)return;
   const to=wordSlots.findIndex(slot=>{
    const {left,right,top,bottom}=slot.getBoundingClientRect();
    return event.clientX>=left&&event.clientX<=right&&event.clientY>=top&&event.clientY<=bottom;
   });
   clearWordDrag();
   moveWord(index,to);
  };
  card.onpointercancel=card.onlostpointercapture=event=>{
   if(wordDrag?.id===event.pointerId)clearWordDrag();
  };
  card.onkeydown=event=>{
   if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
   event.preventDefault();
   event.stopPropagation();
   moveWord(index,index+(event.key==='ArrowLeft'?-1:1));
  };
 });
 const contents=document.querySelector('#box-contents');
 const items=contents.querySelector('.box-contents-items');
 const journalButton=items.querySelector('[data-item="journal"]');
 const back=contents.querySelector('.box-contents-back');
 let takePhoto=null;
 function showItems(){
  items.hidden=false;
  journalButton.focus();
 }
 function closeContents(){
  contents.hidden=true;
  takePhoto=null;
 }
 journalButton.onclick=()=>{
  sound.cue('journal-open');
  gameJournal.open(()=>{
   if(!contents.hidden)journalButton.focus();
  });
 };
 contents.querySelector('[data-item="photo"]').onclick=()=>{
  const select=takePhoto;
  closeContents();
  select?.();
 };
 back.onclick=closeContents;
 const lockbox=document.querySelector('#story-lockbox');
 const face=lockbox.querySelector('.lockbox-face');
 const dialGroup=lockbox.querySelector('.lockbox-dials');
 const lockMessage=lockbox.querySelector('.lockbox-message');
 const firstEditableDial=2;
 let unlocked=false,callback=null,verifyCode=null,selected=firstEditableDial,lastDial=-Infinity;
 const digits=[1,8,0,0];
 const dials=[33.85,45.16,56.52,67.82].map((position,index)=>{
  const dial=document.createElement('div');
  dial.className='lockbox-dial';
  dial.style.left=position+'%';
  const digit=document.createElement('span');
  digit.className='lockbox-digit';
  dial.append(digit);
  for(const step of index<firstEditableDial?[]:[1,-1]){
   const button=document.createElement('button');
   button.type='button';
   button.dataset.step=step;
   button.setAttribute('aria-label',(step>0?'Increase':'Decrease')+' digit '+(index+1));
   button.onclick=()=>{selected=index;changeDigit(step);};
   dial.append(button);
  }
  dialGroup.append(dial);
  return {dial,digit};
 });
 function drawDials(){
  dials.forEach(({dial,digit},index)=>{
   const value=digits[index];
   digit.textContent=value===0?'':String(value);
   digit.setAttribute('aria-label','Digit '+(index+1)+': '+value);
   digit.toggleAttribute('data-changed',value!==0);
   dial.toggleAttribute('data-selected',index===selected);
  });
 }
 function changeDigit(step){
  const now=performance.now();
  const quick=now-lastDial<400;
  if(quick)sound.stop('dial');
  sound.cue(quick?'digit':'dial');
  lastDial=now;
  digits[selected]=(digits[selected]+step+10)%10;
  lockMessage.textContent='';
  drawDials();
 }
 function close(){
  clearWordDrag();
  notice.hidden=true;
  inputPanel.hidden=true;
  lockbox.hidden=true;
  if(!contents.hidden)back.click();
  callback=null;
  verifyCode=null;
 }
 function confirmCode(){
  if(verifyCode?.(digits.join('')))close();
  else lockMessage.textContent='Incorrect Code';
 }
 lockbox.querySelector('.lockbox-close').onclick=close;
 lockbox.querySelector('.lockbox-confirm').onclick=confirmCode;
 lockbox.addEventListener('keydown',event=>{
  switch(event.code){
   case 'ArrowLeft':
   case 'ArrowRight':
    selected=firstEditableDial+(selected===firstEditableDial?1:0);
    drawDials();
    break;
   case 'ArrowUp': changeDigit(1);break;
   case 'ArrowDown': changeDigit(-1);break;
   case 'KeyE': if(!event.repeat)confirmCode();break;
   default: return;
  }
  event.preventDefault();
  event.stopPropagation();
 });
 const sizeControl=paper.querySelector('[name=size]');
 const opacityControl=paper.querySelector('[name=opacity]');
 function updatePhotoSize(){
  const min=Number(sizeControl.min),max=Number(sizeControl.max);
  const fraction=(sizeControl.valueAsNumber-min)/(max-min);
  paper.style.setProperty('--photo-size-ratio',fraction);
 }
 function updatePhotoOpacity(){
  paper.style.opacity=opacityControl.value;
  opacityControl.setAttribute('aria-valuetext',Math.round(opacityControl.valueAsNumber*100)+'%');
 }
 sizeControl.oninput=updatePhotoSize;
 opacityControl.oninput=updatePhotoOpacity;
 opacityControl.onchange=updatePhotoOpacity;
 updatePhotoSize();
 updatePhotoOpacity();
 inputPanel.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  if(callback?.(wordOrder)){inputPanel.hidden=true;callback=null;}
  else message.textContent='Try a different order.';
 };
 inputPanel.querySelector('[data-close]').onclick=()=>{inputPanel.hidden=true;callback=null;};
 return {
  unlock(){unlocked=true;showPhoto();},
  showPhoto,
  hidePhoto,
  reset(){unlocked=false;hidePhoto();close();wordOrder=[];},
  toggle(){if(unlocked){if(paper.hidden)showPhoto();else hidePhoto();}},
  showDetail(index,text){
   detail.dataset.clue=index;
   detailText.textContent=text;
   photoImage.hidden=true;
   detail.hidden=false;
   detail.querySelector('button').focus();
  },
  closePhotoZoom(){
   if(!detail.hidden){closeDetail();zoom.focus();return true;}
   if(paper.hasAttribute('data-zoom')){setZoom(false);zoom.focus();return true;}
   return false;
  },
  get photoExpanded(){return !detail.hidden||paper.hasAttribute('data-zoom');},
  showNotice(){
   notice.hidden=false;
   if(document.pointerLockElement)document.exitPointerLock();
   notice.querySelector('button').focus();
  },
  askOrder(words,verify){
   if(!wordOrder.length)wordOrder=[...words.slice(1),words[0]];
   drawWords();
   message.textContent='';
   callback=verify;
   inputPanel.hidden=false;
   if(document.pointerLockElement)document.exitPointerLock();
   wordCards[0].focus();
  },
  askCode(verify){
   digits.fill(0,firstEditableDial);
   lastDial=-Infinity;
   selected=firstEditableDial;
   lockMessage.textContent='';
   verifyCode=verify;
   drawDials();
   lockbox.hidden=false;
   if(document.pointerLockElement)document.exitPointerLock();
   face.focus();
  },
  showContents(select,{fadeIn=false}={}){
   takePhoto=select;
   contents.classList.toggle('box-contents-reveal',fadeIn);
   contents.hidden=false;
   showItems();
   if(document.pointerLockElement)document.exitPointerLock();
  },
  close,
  get active(){return !notice.hidden||!inputPanel.hidden||!lockbox.hidden||!contents.hidden;},
  get codeActive(){return !lockbox.hidden;},
  get photoVisible(){return !paper.hidden;}
 };
 function showPhoto(fullPhoto=false){
  if(fullPhoto)closeDetail();
  paper.hidden=false;
  if(document.pointerLockElement)document.exitPointerLock();
 }
}
