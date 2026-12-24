const $=s=>document.querySelector(s), config=window.GI_CONFIG||{}, data=window.GI_DATA;
const viewer=$('#viewer'), content=$('#viewer-content');
function showImage(src,caption){content.replaceChildren();const i=new Image();i.src=src;i.alt=caption;i.className='lightbox';const p=document.createElement('p');p.textContent=caption;content.append(i,p);viewer.showModal()}
$('.close').addEventListener('click',()=>viewer.close());viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
function makeShot(item){const b=document.createElement('button');b.className='shot';const img=new Image();img.src=item.src;img.alt=item.alt||item.caption;img.loading='lazy';const t=document.createElement('span');t.textContent=item.caption;b.append(img,t);b.addEventListener('click',()=>showImage(item.src,item.caption));return b}
function openStaff(p){playEffect('file');content.replaceChildren();const div=document.createElement('div');div.className='profile';const i=new Image();i.src=p.photo;i.alt=p.name;const body=document.createElement('div');const h=document.createElement('h2');h.textContent=p.name;const dep=document.createElement('p');dep.className='department';dep.textContent=p.role+' · '+p.age+' years · '+p.height+' cm';const bio=document.createElement('p');bio.textContent=p.bio;const q=document.createElement('blockquote');q.textContent='“'+p.quote+'”';body.append(h,dep,bio,q);if(p.mascot){const m=new Image();m.src=p.mascot;m.className='mascot';m.alt=p.toy;body.append(m)}const toy=document.createElement('p');toy.textContent=p.toy;body.append(toy);div.append(i,body);content.append(div);viewer.showModal()}
const department=$('#department');[...new Set(data.staff.map(p=>p.role))].forEach(r=>department.add(new Option(r,r)));
function renderStaff(){const query=$('#staff-search').value.toLowerCase();const list=data.staff.filter(p=>(!department.value||p.role===department.value)&&[p.name,p.role,p.toy,p.bio].join(' ').toLowerCase().includes(query));$('#staff-grid').replaceChildren(...list.map(p=>{const b=document.createElement('button');b.className='staff';const i=new Image();i.src=p.photo;i.alt=p.name;i.loading='lazy';b.append(i);if(p.mascot){const m=new Image();m.src=p.mascot;m.alt='';m.className='mascot';b.append(m)}const t=document.createElement('div');t.className='staff-text';const h=document.createElement('h3');h.textContent=p.name;const d=document.createElement('div');d.className='department';d.textContent=p.role;t.append(h,d);b.append(t);b.addEventListener('click',()=>openStaff(p));return b}));$('#no-results').hidden=!!list.length}
$('#staff-search').addEventListener('input',renderStaff);department.addEventListener('change',renderStaff);renderStaff();
data.incidents.forEach(s=>{const section=document.createElement('article');section.className='incident';const h=document.createElement('h3');h.textContent=s.title;const desc=document.createElement('p');desc.textContent=s.desc;const row=document.createElement('div');row.className='sequence';s.shots.forEach(i=>row.append(makeShot(i)));section.append(h,desc,row);$('#incident-list').append(section)});
data.outtakes.forEach(i=>$('#outtake-grid').append(makeShot(i)));data.locations.forEach(i=>$('#location-grid').append(makeShot(i)));
$('#reveal').addEventListener('click',()=>{const el=$('#secret');el.replaceChildren();const p=document.createElement('p');p.textContent='Nathaniel Mercer is the CEO. His Accounts rotation is a cover. The documentary crew noticed his feelings before anyone asked. He accepts your choices, and any courtship must resolve his authority over you first.';el.append(p);if(data.spoiler)el.append(makeShot(data.spoiler));el.hidden=false;$('#reveal').hidden=true});
$('#adult-enter').addEventListener('click',()=>{$('#adult-grid').replaceChildren(...data.adult.map(makeShot));$('#adult-grid').hidden=false;$('#adult-close').hidden=false;$('#adult-enter').hidden=true});$('#adult-close').addEventListener('click',()=>{$('#adult-grid').hidden=true;$('#adult-grid').replaceChildren();$('#adult-close').hidden=true;$('#adult-enter').hidden=false});
let squeakTimer;$('#squeak').addEventListener('click',()=>{playEffect('kevin');clearTimeout(squeakTimer);$('#squeak-message').textContent='';squeakTimer=setTimeout(()=>$('#squeak-message').textContent='[a single, incriminating squeak]',350)});
$('#role-form').addEventListener('submit',e=>{e.preventDefault();playEffect('stamp');$('#badge-role').textContent=new FormData(e.target).get('role');$('#badge').hidden=false;if(config.playUrl){$('#play-link').href=config.playUrl;$('#play-link').hidden=false;$('#play-notice').hidden=true}$('#badge').scrollIntoView({block:'nearest'})});
for(const [name,key] of [['KAOSTWINS','kaostwinsUrl'],['Avenoire','avenoireUrl'],['Sasha','sashaUrl']])if(config[key]){const a=document.createElement('a');a.href=config[key];a.textContent=name+' · ';$('#credits-links').append(a)}

$('.onboarding').addEventListener('click',()=>showImage('assets/brand/onboarding.webp','Your role. Your history. Your choice.'));

const soundSwitch = $('#sound-switch');
const effects = Object.fromEntries(['kevin','file','stamp'].map(name => {
  const clip = new Audio('assets/sounds/' + name + '.mp3');
  clip.preload = 'auto';
  return [name, clip];
}));
let soundOn = true;
try { soundOn = localStorage.getItem('gi-sfx') !== 'off'; } catch {}
function displaySound() {
  soundSwitch.textContent = soundOn ? 'Sound on' : 'Sound off';
  soundSwitch.setAttribute('aria-pressed', String(soundOn));
}
function playEffect(name) {
  if (!soundOn) return;
  const clip = effects[name];
  clip.currentTime = 0;
  clip.play().catch(() => {});
}
soundSwitch.addEventListener('click', () => {
  soundOn = !soundOn;
  if (!soundOn) Object.values(effects).forEach(clip => clip.pause());
  displaySound();
  try { localStorage.setItem('gi-sfx', soundOn ? 'on' : 'off'); } catch {}
});
displaySound();
