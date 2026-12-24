(() => {
 const assets = new URL('.', document.currentScript.src);
 const key = 'silent-pool-journal-v1';
 const titles = ['Read Between the Lines.', 'Follow the Light.', 'Do Not Trespass.',
  'Every Pattern Holds a Memory.', 'Every Memory Leaves a Trace.', 'Belonging Is a Choice.'];
 let state = { unlocked: [], read: [] };
 try {
  const saved = JSON.parse(sessionStorage.getItem(key));
  if (Array.isArray(saved?.unlocked) && Array.isArray(saved?.read)) state = saved;
 } catch {}
 const buttons = new Set();
 let dialog, page, closeButton, previous, next, rules, onClose, revealTimer;
 let spread = 0;
 const pending = () => state.unlocked.filter(number => !state.read.includes(number));
 function refresh() {
  const unread = pending().length > 0;
  for (const button of buttons) {
   button.classList.toggle('has-update', unread);
   button.setAttribute('aria-label', unread ? 'Journal, new rule available' : 'Journal');
  }
 }
 function save() {
  try { sessionStorage.setItem(key, JSON.stringify(state)); } catch {}
  refresh();
 }
 function image(file, alt) {
  const element = new Image();
  element.src = new URL(file, assets).href;
  element.alt = alt;
  return element;
 }
 function button(label, className) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.setAttribute('aria-label', label);
  return element;
 }
 function render() {
  clearTimeout(revealTimer);
  const available = state.unlocked.filter(number => (number > 3 ? 1 : 0) === spread).sort((a,b) => a-b);
  const unread = pending();
  const appearing = available.filter(number => unread.includes(number));
  rules.replaceChildren(...available.map(number => {
   const card = image('rule-' + number + '.png', 'Rule 0' + number + ': ' + titles[number-1]);
   card.className = 'journal-card journal-card-' + number;
   if (appearing.includes(number)) {
    card.classList.add('journal-appearing');
    card.style.animationDelay = appearing.indexOf(number) * 200 + 'ms';
   }
   return card;
  }));
  previous.hidden = spread === 0;
  next.hidden = spread === 1 || !state.unlocked.some(number => number > 3);
  if (appearing.length) {
   revealTimer = setTimeout(() => {
    state.read = [...new Set([...state.read, ...appearing])];
    save();
   }, 650 + (appearing.length - 1) * 200);
  }
 }
 function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'shared-journal';
  dialog.setAttribute('aria-label', 'Journal');
  page = document.createElement('div');
  page.className = 'journal-page';
  rules = document.createElement('div');
  closeButton = button('Close journal', 'journal-close');
  closeButton.textContent = 'Back';
  closeButton.onclick = () => dialog.close();
  previous = button('Previous page', 'journal-prev');
  previous.append(image('prev.png', ''));
  previous.onclick = () => { spread = 0; render(); closeButton.focus(); };
  next = button('Next page', 'journal-next');
  next.append(image('next.png', ''));
  next.onclick = () => { spread = 1; render(); closeButton.focus(); };
  page.append(image('blank.png', ''), rules, previous, next, closeButton);
  dialog.append(page);
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.addEventListener('close', () => {
   clearTimeout(revealTimer);
   const callback = onClose;
   onClose = null;
   callback?.();
  });
  document.body.append(dialog);
 }
 let notice, completeNotice;
 function clearNotice() {
  if (!notice) return;
  notice.remove();
  notice = null;
  window.removeEventListener('click', dismissByClick, true);
  window.removeEventListener('keydown', dismissByKey, true);
  const complete = completeNotice;
  completeNotice = null;
  complete?.();
 }
 function dismissNotice() {
  if (notice?.dataset.rule !== '1' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
   clearNotice();
   return;
  }
  const card = notice;
  if (card.dataset.leaving) return;
  card.dataset.leaving = 'true';
  const fade = card.animate([{opacity: getComputedStyle(card).opacity}, {opacity: 0}], {
   duration: 450, easing: 'ease-in-out', fill: 'forwards'
  });
  fade.finished.then(() => { if (notice === card) clearNotice(); }, () => {});
 }
 function dismissByClick(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  dismissNotice();
 }
 function dismissByKey(event) {
  event.preventDefault();
  event.stopImmediatePropagation();

 }
 function playRuleSound() {
  let volume = .5;
  try {
   const mix = JSON.parse(localStorage.getItem('silent-pool-settings'));
   if (mix) volume *= (mix.master ?? 100) * (mix.effects ?? 100) / 10000;
  } catch {}
  const sound = new Audio(new URL('../station/story/audio/rule.mp3', assets).href);
  sound.volume = Math.max(0, Math.min(volume, 1));
  void sound.play().catch(() => {});
 }
 function present(number) {
  clearNotice();
  const card = document.createElement('aside');
  card.className = 'rule-reveal-notice';
  card.dataset.rule = String(number);
  card.setAttribute('role', 'status');
  const content = document.createElement('div');
  const art = new Image();
  art.alt = titles[number - 1];
  art.onload = () => art.classList.add('rule-reveal-ready');
  art.onerror = () => art.remove();
  const caption = document.createElement('p');
  const title = document.createElement('strong');
  title.textContent = 'RULE 0' + number + (number === 4 ? ' - Provisional' : '');
  caption.append(title);
  const detail = document.createElement('em');
  detail.textContent = titles[number - 1];
  caption.append(detail);
  content.append(art, caption);
  card.append(content);
  document.body.append(card);
  notice = card;
  art.src = new URL('reveal-' + number + '.png', assets).href;
  window.addEventListener('click', dismissByClick, true);
  window.addEventListener('keydown', dismissByKey, true);
  playRuleSound();
  return new Promise(resolve => { completeNotice = resolve; });
 }

 window.gameJournal = {
  get isOpen() { return Boolean(dialog?.open); },
  reset() { clearNotice(); state = { unlocked: [], read: [] }; save(); },
  get isRuleOpen() { return Boolean(notice); },
  unlock(number) {
   if (state.unlocked.includes(number)) return Promise.resolve();
   state.unlocked.push(number);
   save();
   return present(number);
  },
  bind(element) {
   if(!buttons.has(element)){
    const badge=document.createElement('kbd');
    badge.className='journal-key';
    badge.textContent='J';
    badge.setAttribute('aria-hidden','true');
    element.append(badge);
    element.setAttribute('aria-keyshortcuts','J');
    element.title='Journal (J)';
    buttons.add(element);
   }
   refresh();
  },
  addTool(open) {
   const element = button('Journal', 'shared-journal-tool');
   element.hidden = true;
   element.append(image('icon.png', ''));
   element.onclick = open;
   window.addEventListener('keydown',event=>{
    if(event.code!=='KeyJ'||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
       element.hidden||notice||dialog?.open||document.querySelector('dialog[open]')||
       event.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
    event.preventDefault();
    event.stopPropagation();
    element.click();
   },true);
   document.body.append(element);
   this.bind(element);
   return element;
  },
  open(callback) {
   if (notice) return;
   if (!dialog) build();
   if (dialog.open) return;
   spread = (pending().sort((a,b) => a-b)[0] ?? 1) > 3 ? 1 : 0;
   onClose = callback;
   render();
   dialog.showModal();
   closeButton.focus();
  }
 };
})();

