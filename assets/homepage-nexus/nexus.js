/* Homepage facade for the preserved KAOSTWINS radio; no new player backend. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const bar=$('kn-radio'),audio=$('kaos-audio'),mini=$('kaos-mini'),drawer=$('kaos-radio-panel');
if(!bar||!audio||!mini||!drawer)return;
const play=$('kn-play'),seek=$('kn-seek'),queue=$('kn-radio-queue'),volume=$('kn-volume');
const existingPlay=$('kaos-play'),existingVolume=$('kaos-volume');
const wave=bar.querySelector('.kn-wave');
for(let i=0;i<75;i++){const b=document.createElement('i');const h=Math.round(13+70*Math.abs(Math.sin(i*.41)*Math.cos(i*.157))+12*Math.abs(Math.sin(i*1.31)));b.style.setProperty('--h',Math.min(100,h)+'%');b.style.setProperty('--speed',(.35+(i%6)*.085)+'s');b.style.setProperty('--delay',(-i*.039)+'s');wave.appendChild(b)}
function format(n){if(!Number.isFinite(n)||n<0)return '0:00';const s=Math.floor(n);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function selected(){return $('kaos-mini-kicker').textContent.startsWith('NOW SELECTED')}
function open(){return mini.getAttribute('aria-expanded')==='true'}
function closeIfNeeded(wasOpen){if(!wasOpen&&open())$('kaos-hide').click()}
function refresh(){
 const has=selected(),isPlaying=!audio.paused&&!audio.ended,hasTime=has&&Number.isFinite(audio.duration)&&audio.duration>0&&!existingPlay.disabled;
 const title=has?$('kaos-mini-title').textContent:'Raised Wrong';
 let artist=has?$('kaos-mini-artist').textContent:'Zea feat. Ronan';
 let status=$('kaos-radio-status').textContent.trim();
 if(has&&(/unavailable|cannot play|audio pending|playlist selected/i.test(status)))artist=status;
 if(has&&existingPlay.disabled&&status)artist='Open queue · '+artist;
 $('kn-title').textContent=title;$('kn-artist').textContent=artist;
 if(has){const bg=getComputedStyle($('kaos-cover')).backgroundImage;if(bg&&bg!=='none')$('kn-cover').style.backgroundImage=bg}
 play.textContent=isPlaying?'Ⅱ':'▶';play.setAttribute('aria-label',isPlaying?'Pause '+title:(has&&existingPlay.disabled?'Open hosted track':'Play '+title));bar.classList.toggle('is-playing',isPlaying);queue.setAttribute('aria-expanded',String(open()));
 seek.disabled=!hasTime;seek.value=hasTime?Math.round(1000*audio.currentTime/audio.duration):0;
 $('kn-elapsed').textContent=hasTime?format(audio.currentTime):'0:00';$('kn-duration').textContent=hasTime?format(audio.duration):'0:00';
 volume.value=existingVolume.value;
 $('kn-radio-status').textContent=has?status:'Ready · Raised Wrong';
}
function choose(defaultKey){
 const wasOpen=open();
 if(typeof window.kaosSelectSong==='function'){window.kaosSelectSong(defaultKey);closeIfNeeded(wasOpen)}else if(!open())mini.click();
 refresh();
}
play.addEventListener('click',()=>{
 if(!selected()){choose('raisedwrong');return}
 if(existingPlay.disabled){if(!open())mini.click();refresh();return}
 existingPlay.click();
});
$('kn-prev').addEventListener('click',()=>{if(!selected()){choose('unstable');return}const wasOpen=open();$('kaos-previous').click();closeIfNeeded(wasOpen);refresh()});
$('kn-next').addEventListener('click',()=>{if(!selected()){choose('nosignal');return}const wasOpen=open();$('kaos-next').click();closeIfNeeded(wasOpen);refresh()});
queue.addEventListener('click',()=>{mini.click();refresh()});
seek.addEventListener('input',()=>{if(Number.isFinite(audio.duration)&&audio.duration>0){audio.currentTime=Number(seek.value)/1000*audio.duration;refresh()}});
volume.addEventListener('input',()=>{existingVolume.value=volume.value;existingVolume.dispatchEvent(new Event('input',{bubbles:true}));refresh()});
for(const name of ['play','pause','ended','timeupdate','loadedmetadata','durationchange','error','emptied','volumechange'])audio.addEventListener(name,refresh);
const observer=new MutationObserver(refresh);
observer.observe($('kaos-mini-content')||mini,{subtree:true,childList:true,attributes:true,characterData:true});
observer.observe($('kaos-radio-status'),{subtree:true,childList:true,characterData:true});
const hero=document.querySelector('.kn-entrance');
if(hero&&matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
 hero.addEventListener('pointermove',e=>{let r=hero.getBoundingClientRect();hero.style.setProperty('--kn-x',((e.clientX-r.left)/r.width-.5)*-14+'px');hero.style.setProperty('--kn-y',((e.clientY-r.top)/r.height-.5)*-9+'px')},{passive:true});
 hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--kn-x','0px');hero.style.setProperty('--kn-y','0px')},{passive:true});
}
refresh();
})();