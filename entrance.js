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
let timer, next=0, navigation, audio;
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

// Synthesise a small relay click, filtered snow and a decaying flyback tone.
function switchSound(tuner){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  audio=new Audio({latencyHint:'interactive'});
  audio.resume().catch(()=>{});
  const t=audio.currentTime;
  function envelope(source,at,peak,duration){
    const gain=audio.createGain();
    gain.gain.value=0;
    gain.gain.setValueAtTime(0,t+at);
    gain.gain.linearRampToValueAtTime(peak,t+at+.003);
    gain.gain.exponentialRampToValueAtTime(.00001,t+at+duration);
    source.connect(gain).connect(audio.destination);
  }
  function tone(start,end,at,level,duration){
    const osc=audio.createOscillator();
    osc.frequency.setValueAtTime(start,t+at);
    osc.frequency.exponentialRampToValueAtTime(end,t+at+duration);
    envelope(osc,at,level,duration);
    osc.start(t+at);
    osc.stop(t+at+duration);
  }
  const noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.24),audio.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const snow=audio.createBufferSource();
  snow.buffer=noise;
  const filter=audio.createBiquadFilter();
  filter.type='bandpass';
  filter.frequency.setValueAtTime(3200,t);
  filter.frequency.exponentialRampToValueAtTime(740,t+.21);
  snow.connect(filter);
  if(tuner){
    // Spring releasing, two teeth of the dial and a heavier latch.
    filter.frequency.setValueAtTime(1750,t);
    filter.frequency.exponentialRampToValueAtTime(920,t+.13);
    for(const [at,pitch,weight] of [[0,1.2,.62],[.048,1,.76],[.111,.79,1]]){
      envelope(filter,at,.21*weight,.029);
      tone(1280*pitch,670*pitch,at,.042*weight,.023);
      tone(342*pitch,197*pitch,at+.002,.106*weight,.062);
      tone(156*pitch,102*pitch,at+.005,.066*weight,.076);
    }
    snow.start(t);
    return;
  }
  envelope(filter,0,.24,.046);
  envelope(filter,.044,.095,.185);
  snow.start(t);
  tone(460,84,0,.105,.087);
  tone(230,96,.026,.05,.056);
  tone(5900,2650,.123,.012,.135);
}
function restore(){
  clearTimeout(navigation);
  navigation=undefined;
  document.body.classList.remove('switch-off');
  if(audio){audio.close().catch(()=>{});audio=null;}
  schedule();
}
function activate(event){
  const link=event.currentTarget;
  const tuner=link!==enter;
  if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
     event.shiftKey || event.altKey || reduced.matches)return;
  event.preventDefault();
  if(navigation)return;
  navigation=setTimeout(()=>{
    location.assign(link.href);
    navigation=setTimeout(restore,1500);
  },tuner?220:300);
  clearTimeout(timer);
  if(!tuner)document.body.classList.add('switch-off');
  try{switchSound(tuner);}catch{} // Keep navigation working even without audio.
}
enter.addEventListener('click',activate);
document.querySelector('.about-entry').addEventListener('click',activate);
window.addEventListener('pageshow',event=>{if(event.persisted){begin();restore();}});
