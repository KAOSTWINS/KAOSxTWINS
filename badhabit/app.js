(()=>{'use strict';
const d=window.BAD_HABIT, $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), A='assets/';
const safe={get(k,v){try{return JSON.parse(localStorage.getItem('bh-'+k))??v}catch{return v}},set(k,v){try{localStorage.setItem('bh-'+k,JSON.stringify(v))}catch{}}};
let found=new Set(safe.get('evidence',[]).filter(x=>d.collectibles.some(t=>t[0]===x))), filter='All', shown=12, gallery=[], currentGroup=[], currentIndex=0, lastFocus=null, toastTimer;
const story=d.story, home=d.photos.filter(p=>['sunday_braid','kit_at_breakfast','sandwich_raid','family_barbecue'].includes(p[0])), all=d.photos.concat(story);
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2400)}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function imgFor(item){const i=el('img');i.src=A+item[0]+'.webp';i.alt=item[2];i.loading='lazy';i.decoding='async';return i}
function card(item,group,index){const b=el('button','gallery-card');b.type='button';b.append(imgFor(item));const c=el('div','caption',item[2]);if(item[1]!=='After Dark')c.append(el('small','',item[1]));b.append(c);b.addEventListener('click',()=>openLightbox(group,index,b));return b}
function updateGallery(){gallery=filter==='All'?all:all.filter(p=>p[1]===filter);const g=$('#gallery');g.replaceChildren(...gallery.slice(0,shown).map((p,i)=>card(p,gallery,i)));$('#more-gallery').hidden=shown>=gallery.length}
$$('.filter').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;shown=12;$$('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});updateGallery()});
$('#more-gallery').onclick=()=>{shown+=12;updateGallery()};updateGallery();
function openLightbox(group,index,origin){currentGroup=group;currentIndex=index;lastFocus=origin||document.activeElement;updateLightbox();$('#lightbox').showModal();$('#close-lightbox').focus()}
function updateLightbox(){const p=currentGroup[currentIndex];if(!p)return;$('#lightbox-image').src=A+p[0]+'.webp';$('#lightbox-image').alt=p[2];$('#lightbox-caption').textContent=p[2];$('#lightbox-count').textContent=(currentIndex+1)+' / '+currentGroup.length;$('#prev-photo').disabled=currentGroup.length<2;$('#next-photo').disabled=currentGroup.length<2}
function move(n){if(!currentGroup.length)return;currentIndex=(currentIndex+n+currentGroup.length)%currentGroup.length;updateLightbox()}
$('#prev-photo').onclick=()=>move(-1);$('#next-photo').onclick=()=>move(1);$('#close-lightbox').onclick=()=>$('#lightbox').close();$('#lightbox').addEventListener('close',()=>lastFocus?.focus());$('#lightbox').addEventListener('click',e=>{if(e.target===$('#lightbox'))$('#lightbox').close()});$('#lightbox').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)});let touch=0;$('#lightbox-image').addEventListener('touchstart',e=>touch=e.changedTouches[0].clientX,{passive:true});$('#lightbox-image').addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-touch;if(Math.abs(delta)>40)move(delta<0?1:-1)},{passive:true});
$$('.gallery-link').forEach(b=>b.onclick=()=>openLightbox(b.dataset.gallery==='story'?story:home,Number(b.dataset.index),b));$('#open-story').onclick=()=>openLightbox(story,0,$('#open-story'));
const joint=d.links.joint;if(joint){const a=$('#joint-link');a.href=joint;a.hidden=false;$('#link-note').hidden=true}
const menu=$('#menu');menu.onclick=()=>{const on=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!on));$('#nav').classList.toggle('open',!on)};$$('#nav a').forEach(a=>a.onclick=()=>{menu.setAttribute('aria-expanded','false');$('#nav').classList.remove('open')});$('#quick-evidence').onclick=()=>$('#evidence').scrollIntoView();
let appeals=0;const objections=['Jude: “Your ruler is broken.”','Jude: “Measure him without the hair.”','Kit: “Size matters.”','Jude: “I am filing a formal fucking complaint.”','Kit: “Still six foot five.”'];
$('#recount').onclick=()=>{$('#height-message').textContent=objections[Math.min(appeals++,objections.length-1)];$('#appeal-count').textContent=appeals+' recount'+(appeals===1?'':'s')+' • unchanged.'};$('#reset-height').onclick=()=>{appeals=0;$('#height-message').textContent='The result is conclusive. Sorry, Jude.';$('#appeal-count').textContent=''};
function refreshEvidence(){const n=found.size;$('#mini-count').textContent=n+'/5';$('#evidence-count').textContent=n+' / 5 found';$('#evidence-fill').style.width=(n/5*100)+'%';$('.progress').setAttribute('aria-valuenow',n);const grid=$('#evidence-items');grid.replaceChildren();d.collectibles.forEach(([id,icon,name,clue,section])=>{const c=el('div','evidence-item'+(found.has(id)?' found':''));c.append(el('span','',found.has(id)?icon:'?'),el('b','',name),el('small','',found.has(id)?'Collected':clue));if(!found.has(id)){const a=el('a','','Go to clue');a.href='#'+section;c.append(a)}grid.append(c)});$$('.collect').forEach(b=>{const is=found.has(b.dataset.token);b.classList.toggle('found',is);b.disabled=is;b.setAttribute('aria-pressed',String(is));b.innerText=is?'✓':d.collectibles.find(x=>x[0]===b.dataset.token)[1]});$('#reward').hidden=n!==5;safe.set('evidence',[...found])}
$$('.collect').forEach(b=>b.onclick=()=>{const item=d.collectibles.find(x=>x[0]===b.dataset.token);if(found.has(item[0]))return;found.add(item[0]);refreshEvidence();toast(found.size===5?'All access unlocked!':item[2]+' collected!')});$('#reset-evidence').onclick=()=>{found.clear();refreshEvidence();toast('Evidence reset.')};refreshEvidence();
$$('.phone-tab').forEach(b=>b.onclick=()=>{$$('.phone-tab').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});$$('.phone-screen').forEach(x=>x.hidden=x.id!=='phone-'+b.dataset.phone)});
let drafts=0;function drawDrafts(){const e=$('#draft-list');e.replaceChildren(...d.drafts.slice(0,drafts).map((x,i)=>{const p=el('p','draft',x);if(i===d.drafts.length-1)p.append(el('small','fine',' • 11:17 PM'));return p}));$('#reveal-draft').disabled=drafts===d.drafts.length;$('#reveal-draft').textContent=drafts===d.drafts.length?'All drafts revealed':'Reveal next draft'}$('#reveal-draft').onclick=()=>{drafts=Math.min(drafts+1,d.drafts.length);drawDrafts()};$('#reset-drafts').onclick=()=>{drafts=0;drawDrafts()};drawDrafts();
let vote=safe.get('vote',null);function drawVote(){const e=$('#vote-result');e.replaceChildren();if(vote){e.append(el('p','fine','Your vote: '+vote+' (saved on this device).'),el('div','draft','Roxie: “What did you break, Jude?”'),el('div','draft','Vance is already fetching the toolbox.'));}else e.append(el('p','fine','No vote yet.'))}$$('[data-vote]').forEach(b=>b.onclick=()=>{vote=b.dataset.vote;safe.set('vote',vote);drawVote()});$('#reset-vote').onclick=()=>{vote=null;safe.set('vote',null);drawVote()};drawVote();
const audio=$('#audio'),deck=$('#deck'),status=$('#track-status');
let active=-1;
d.tracks.forEach((t,i)=>{
const row=el('div','track'),label=el('div'),b=el('button','button acid','Play');
b.dataset.play=i;label.append(el('strong','',t.title),el('small','',t.credit));row.append(el('span','track-icon','0'+(i+1)),label,b);$('#track-list').append(row)
});
function sync(){
 const playing=!audio.paused;
 $$('[data-play]').forEach(b=>{
 const i=Number(b.dataset.play),on=playing&&active===i;
 b.setAttribute('aria-label',(on?'Pause ':'Play ')+d.tracks[i].title);
 b.setAttribute('aria-pressed',String(on));
 if(b.querySelector('b'))b.querySelector('b').textContent=on?'Ⅱ':'▶';
 else{b.textContent=on?'Pause':'Play';b.parentNode.classList.toggle('playing',on)}
 });
 if(active>=0)status.textContent=(audio.ended?'Finished • ':playing?'Playing • ':'Paused • ')+d.tracks[active].title;
}
function choose(i){
 if(i===active&&!audio.paused){audio.pause();return}
 const t=d.tracks[i];
 if(i!==active){
 active=i;audio.src=t.src;
 $('#current-song').textContent=$('#song-title').textContent=t.title;
 const cover=A+t.art+'.webp';
 $('#mini-art').src=$('#artwork').src=$('#art-save').href=cover;
 $('#artwork').alt=t.title+' artwork';$('#art-save').download=t.title+'.webp';
 }
 deck.hidden=false;document.body.classList.add('listening');
 audio.play().catch(e=>{if(e.name!=='AbortError')status.textContent='Press play on the audio controls to start.'})
}
$$('[data-play]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.play)));
['play','pause','ended'].forEach(k=>audio.addEventListener(k,sync));
audio.addEventListener('error',()=>status.textContent='Unable to load this track. Please try the other demo.');
$('#skip-song').onclick=()=>choose((active+1)%d.tracks.length);
$('#stop-song').onclick=()=>{audio.pause();audio.currentTime=0;deck.hidden=true;document.body.classList.remove('listening');sync();status.textContent='Pick a track to start listening.'};
sync();
$('#enter-after').onclick=()=>{const container=$('#after-groups');container.replaceChildren();d.after.forEach(group=>{const sec=el('section','after-group');sec.append(el('h3',group.color,group.name));const g=el('div','gallery');group.items.forEach((item,i)=>g.append(card(item,group.items,i)));sec.append(g);container.append(sec)});$('#age-gate').hidden=true;$('#after-gallery').hidden=false;$('#leave-after').focus()};$('#leave-after').onclick=()=>{$('#after-groups').replaceChildren();$('#after-gallery').hidden=true;$('#age-gate').hidden=false;$('#enter-after').focus()};
})();
