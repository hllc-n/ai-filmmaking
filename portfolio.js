'use strict';
const entries = window.REELS.filter(r => r.src);
const feature = entries.find(r => r.featured) || entries[0];
const remaining = entries.filter(r => r !== feature);
const make = (name, cls, text) => {const e=document.createElement(name); if(cls)e.className=cls; if(text)e.textContent=text; return e;};
function reel(r){
  const article=make('article','reel'); article.id=r.id;
  const screen=make('div',`screen${r.ratio==='9:16'?' vertical':''}`);
  const video=make('video'); video.controls=true; video.playsInline=true; video.preload='metadata'; video.src=r.src; video.setAttribute('aria-label',`${r.title} video`);
  if(r.poster)video.poster=r.poster;
  const error=make('p','error','This video format may not be supported by this browser.'); video.addEventListener('error',()=>screen.classList.add('failed'));
  video.addEventListener('play',()=>{document.querySelectorAll('video').forEach(v=>{if(v!==video)v.pause();});});
  screen.append(video,error);
  const caption=make('div','caption'); const title=make('div'); title.append(make('h3','',r.title),make('p','',r.category),make('p','credit',`Created by ${r.creator || window.REEL_CREATOR}`)); const meta=make('div','meta',[r.ratio,r.duration].filter(Boolean).join(' · '));
  caption.append(title,meta); article.append(screen,caption); return article;
}
if(feature)document.querySelector('#featured').append(reel(feature)); else document.querySelector('#selected').hidden=true;
remaining.forEach(r=>document.querySelector('#grid').append(reel(r)));
if(!remaining.length)document.querySelector('#collection').hidden=true;
document.querySelector('#count').textContent=`${String(remaining.length).padStart(2,'0')} reels`;
const toggle=document.querySelector('#theme');
let light=false; try{light=localStorage.getItem('portfolio-theme')==='light';}catch{}
function setTheme(){document.body.classList.toggle('light',light);toggle.textContent=light?'Dark mode':'Light mode';toggle.setAttribute('aria-pressed',String(light));}
setTheme();toggle.addEventListener('click',()=>{light=!light;setTheme();try{localStorage.setItem('portfolio-theme',light?'light':'dark');}catch{}});
