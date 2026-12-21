'use strict';
const entries = window.REELS.filter(r => r.src);
const feature = entries.find(r => r.featured) || entries[0];
const remaining = entries.filter(r => r !== feature);
const make = (name, cls, text) => {const e=document.createElement(name); if(cls)e.className=cls; if(text)e.textContent=text; return e;};
function reel(r){
  const portrait=r.ratio==='9:16';
  const article=make('article','reel'+(portrait?' portrait':'')+(r.wide?' wide':'')); article.id=r.id;
  const screen=make('div',portrait?'screen vertical':'screen');
  if(r.aspect)screen.style.aspectRatio=r.aspect;
  const video=make('video');
  video.playsInline=true;
  video.preload='none';
  video.setAttribute('aria-label',r.title+' video');
  if(r.poster)video.poster=r.poster;
  const start=make('button','start-film');
  start.type='button';
  start.setAttribute('aria-label','Play '+r.title);
  const sound=make('button','film-sound');
  sound.type='button';
  sound.hidden=true;
  sound.setAttribute('aria-label','Sound for '+r.title);
  let lastVolume=1;
  function syncSound(){
    if(video.volume>0)lastVolume=video.volume;
    const audible=!video.muted && video.volume>0;
    sound.textContent=audible?'SOUND ON':'SOUND OFF';
    sound.setAttribute('aria-pressed',String(audible));
    sound.title=audible?'Mute':'Unmute';
  }
  sound.addEventListener('click',()=>{
    const enable=video.muted || video.volume===0;
    if(enable && video.volume===0)video.volume=lastVolume;
    video.muted=!enable;
    syncSound();
  });
  video.addEventListener('volumechange',syncSound);
  video.addEventListener('ended',()=>{sound.hidden=true;});
  const error=make('div','error');
  error.setAttribute('role','alert');
  const message=make('span');
  const retry=make('button','','Retry');
  retry.type='button';
  const direct=make('a','','Open video');
  direct.href=r.src;
  error.append(message,retry,direct);
  let attempt=0;
  function failed(){
    sound.hidden=true;
    const code=video.error?.code;
    message.textContent=({
      2:'The connection was interrupted.',
      3:'The browser could not decode this video.',
      4:'The video is unavailable or unsupported.'
    })[code] || 'Playback could not start.';
    screen.classList.add('failed');
    video.controls=false;
    start.hidden=true;
  }
  function play(){
    const current=++attempt;
    screen.classList.remove('failed');
    start.hidden=true;
    video.controls=true;
    // Keep source assignment and play inside the same tap for iOS.
    video.src=r.src;
    video.play().catch(e=>{
      if(current===attempt && e.name!=='AbortError')failed();
    });
  }
  start.addEventListener('click',play);
  retry.addEventListener('click',play);
  video.addEventListener('error',failed);
  video.addEventListener('playing',()=>{
    screen.classList.remove('failed');
    syncSound();
    sound.hidden=false;
  });
  video.addEventListener('play',()=>{document.querySelectorAll('video').forEach(v=>{if(v!==video)v.pause();});});
  screen.append(video,start,sound,error);
  const caption=make('div','caption'); const title=make('div'); title.append(make('h3','',r.title),make('p','',r.category),make('p','credit','Created by '+(r.creator || window.REEL_CREATOR)));
  const meta=make('div','meta',[r.ratio,r.duration].filter(Boolean).join(' / ')); caption.append(title,meta); article.append(caption,screen); return article;
}
const featureSection=document.querySelector('#featured-section');
const collection=document.querySelector('#collection');
const grid=document.querySelector('#grid');
const empty=document.querySelector('#empty-category');
const count=document.querySelector('#count');
const filters=[...document.querySelectorAll('.filter')];
const cards=new Map(entries.map(r=>[r.id,reel(r)]));
if(feature)document.querySelector('#featured').append(cards.get(feature.id));
remaining.forEach(r=>grid.append(cards.get(r.id)));
function filterWork(group){
  const matches=r=>group==='all'||r.group===group;
  const showFeature=Boolean(group==='all'&&feature&&matches(feature));
  if(feature){
    const featureCard=cards.get(feature.id);
    if(group==='commercials'&&matches(feature)){
      const next=entries.slice(entries.indexOf(feature)+1).find(r=>r.group===group);
      grid.insertBefore(featureCard,next?cards.get(next.id):null);
    }else{
      document.querySelector('#featured').append(featureCard);
    }
  }
  featureSection.hidden=!showFeature;
  let visible=0;
  entries.forEach(r=>{
    const card=cards.get(r.id),show=matches(r);
    card.hidden=!show;
    if(!show)card.querySelector('video').pause();
    if(show && !(showFeature && r===feature))visible++;
  });
  const selected=filters.find(b=>b.dataset.filter===group);
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b===selected)));
  collection.hidden=showFeature&&!visible;
  collection.classList.toggle('without-feature',!showFeature);
  document.querySelector('#collection-heading').textContent=group==='all'?'Selected work':selected.textContent;
  empty.hidden=showFeature||visible>0;
  grid.classList.toggle('single',visible===1);
  count.textContent=visible+' '+(visible===1?'film':'films');
  if(group!=='all' && !document.body.classList.contains('motion-paused')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(const element of [featureSection,collection]){if(!element.hidden)element.animate([{opacity:.55},{opacity:1}],{duration:220,easing:'ease-out'});}
  }
}
filters.forEach(b=>b.addEventListener('click',()=>filterWork(b.dataset.filter)));
filterWork('all');
const toggle=document.querySelector('#theme');
let light=false; try{light=localStorage.getItem('portfolio-theme')==='light';}catch{}
function setTheme(){document.body.classList.toggle('light',light);toggle.textContent=light?'Dark mode':'Light mode';toggle.setAttribute('aria-pressed',String(light));}
setTheme();toggle.addEventListener('click',()=>{light=!light;setTheme();try{localStorage.setItem('portfolio-theme',light?'light':'dark');}catch{}});
const motion=document.querySelector('#motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
function setMotion(){document.body.classList.toggle('motion-paused',paused);motion.textContent=paused?'Resume motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused));motion.hidden=reduced.matches;}
setMotion();motion.addEventListener('click',()=>{paused=!paused;setMotion();});
reduced.addEventListener('change',()=>{paused=reduced.matches;setMotion();});
