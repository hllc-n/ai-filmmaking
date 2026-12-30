'use strict';
const screenLayer=document.querySelector('.crt');
const enter=document.querySelector('.enter');
const signal=document.querySelector('.signal');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const messages=[
  'There is no original',
  'The image is contagious',
  'You are already inside',
  'The transmission is watching you',
  'Your receiver is functioning correctly'
];
// Replace this silent loop independently of the complete portfolio films.
const trailer='videos/trailer.mp4';
let timer, next=0, navigation, activeSound;
const panel=document.querySelector('#start'),clip=panel.querySelector('video'),listen=document.querySelector('#listen'),page=document.body,mark=document.querySelector('.wordmark');
let raf,timeout;
function place(){panel.style.setProperty('--cy',mark.getBoundingClientRect().top+mark.offsetHeight/2-panel.getBoundingClientRect().top+'px')}
function finish(){
 if(panel.hidden)return;
 cancelAnimationFrame(raf);clearTimeout(timeout);clip.pause();panel.hidden=true;
 clip.onerror=clip.onended=null;clip.removeAttribute('src');clip.load();
 page.classList.remove('opening','settle');page.style.removeProperty('--fade');
 document.querySelectorAll('header,.entrance-content,footer').forEach(el=>el.inert=false);
 window.removeEventListener('resize',place);schedule();
}
function introFrame(t){
 if(t>=3.5&&!page.classList.contains('settle')){
  page.classList.add('settle');schedule();
 }
 page.style.setProperty('--fade',Math.min(1,Math.max(0,t-4)));
 panel.style.visibility=t>=4?'hidden':'visible';
}
function step(){if(!panel.hidden){introFrame(clip.currentTime);raf=requestAnimationFrame(step)}}
function begin(){
 if(reduced.matches || (location.hash && location.hash!=='#top'))return;
 clearTimeout(timer);
 film.pause();
 panel.style.visibility='visible';
 listen.textContent='SOUND ON';
 panel.hidden=false;page.classList.add('opening');
 document.querySelectorAll('header,.entrance-content,footer').forEach(el=>el.inert=true);
 place();window.addEventListener('resize',place);
 clip.muted=true;clip.src='videos/channel83-intro.mp4';
 panel.onclick=finish;
 // Keep the five-second transmission within a bounded loading window.

 listen.onclick=e=>{e.stopPropagation();clip.muted=!clip.muted;listen.textContent=clip.muted?'SOUND ON':'MUTE'};

 reduced.addEventListener('change',finish);window.addEventListener('pagehide',finish);
 clip.onended=clip.onerror=finish;timeout=setTimeout(finish,7000);
 clip.play().then(step).catch(finish);
}

let paused=false;
const film=document.createElement('video');
film.muted=true;
film.defaultMuted=true;
film.playsInline=true;
film.loop=true;
film.disablePictureInPicture=true;
const hold=document.querySelector('.hold');
hold.addEventListener('click',()=>{
  paused=!paused;
  hold.textContent=paused?'Resume signal':'Pause signal';
  schedule();
});
film.addEventListener('playing',()=>{
  film.classList.add('on-air');
  hold.hidden=false;
});
film.addEventListener('error',()=>{
  film.classList.remove('on-air');
  hold.hidden=true;
});
function schedule(){
  if(!panel.hidden && !page.classList.contains('settle'))return;
  clearTimeout(timer);
  delete signal.dataset.message;
  screenLayer.classList.remove('interrupted');
  hold.hidden=reduced.matches || !film.classList.contains('on-air');
  if(document.hidden || reduced.matches || paused || navigation){
    film.pause();
    return;
  }
  if(trailer && !film.error){
    if(!film.parentNode){
      screenLayer.append(film);
      film.src=trailer;
    }
    if(film.paused)film.play().catch(()=>{});
  }
  timer=setTimeout(()=>{
    signal.dataset.message=messages[next];
    next=(next+1)%messages.length;
    screenLayer.classList.add('interrupted');
    timer=setTimeout(schedule,1050);
  },12000+Math.random()*8000);
}
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',schedule);
document.addEventListener('keydown',e=>{if(e.key==='Escape')finish()});
begin();
document.documentElement.classList.remove('starting');
schedule();

// Preload the original relay and tuner effects so they can play directly from a click.
const switchSounds = {
  enter: new Audio('audio/enter.wav'),
  about: new Audio('audio/about.wav')
};
for(const sound of Object.values(switchSounds))sound.preload='auto';
function restore(){
  clearTimeout(navigation);
  navigation=undefined;
  document.body.classList.remove('switch-off');
  if(activeSound){
    activeSound.onended=null;
    activeSound.onerror=null;
    activeSound.pause();
    activeSound=null;
  }
  schedule();
}
function activate(event){
  const link=event.currentTarget;
  const tuner=link!==enter;
  if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
     event.shiftKey || event.altKey)return;
  event.preventDefault();
  if(navigation)return;
  clearTimeout(timer);
  const effect=switchSounds[tuner?'about':'enter'];
  activeSound=effect;
  let left=false;
  function leave(){
    if(left)return;
    left=true;
    clearTimeout(navigation);
    effect.onended=null;
    effect.onerror=null;
    location.assign(link.href);
    navigation=setTimeout(restore,1500);
  }
  // Play within the click's user gesture, and wait for the full effect before leaving.
  // The fallback still navigates if audio is blocked or cannot load.
  navigation=setTimeout(leave,1200);
  if(!tuner && !reduced.matches)document.body.classList.add('switch-off');
  effect.currentTime=0;
  effect.onended=leave;
  effect.onerror=leave;
  effect.play().catch(()=>{
    if(left)return;
    clearTimeout(navigation);
    navigation=setTimeout(leave,tuner?220:300);
  });
}
enter.addEventListener('click',activate);
document.querySelector('.about-entry').addEventListener('click',activate);
window.addEventListener('pageshow',event=>{if(event.persisted){begin();restore();}});
