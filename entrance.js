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
// Set to 'videos/trailer.mp4' when the final cut is published.
const trailer='';
let timer, next=0, navigation, audio;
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
schedule();

// Synthesise a small relay click, filtered snow and a decaying flyback tone.
function switchSound(){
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
enter.addEventListener('click',event=>{
  if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
     event.shiftKey || event.altKey || reduced.matches)return;
  event.preventDefault();
  if(navigation)return;
  navigation=setTimeout(()=>{
    location.assign(enter.href);
    navigation=setTimeout(restore,1500);
  },300);
  clearTimeout(timer);
  document.body.classList.add('switch-off');
  try{switchSound();}catch{} // A silent switch must still open the portfolio.
});
window.addEventListener('pageshow',event=>{if(event.persisted)restore();});
