'use strict';
/* Archive expansion. Existing RP ledger and save schema are unchanged. */
(() => {
  const archiveName='Blood_Feud_After_Dark_Complete.zip';
  const portraits=[
    ['Yulian','The Crimson Ribbon'],['Rodion','Midnight Cake'],['Rodion','The Broken Coffin'],
    ['Aristarkh','The Ruby Bath'],['Rodion','The Emerald Pool'],['Brothers','House Portrait I'],
    ['Brothers','House Portrait II'],['Brothers','House Portrait III'],['Aristarkh','Crimson Velvet I'],
    ['Aristarkh','Crimson Velvet II'],['Yulian','Midnight Velvet'],['Aristarkh','A Bed of Roses'],
    ['Brothers','The Three Coffins'],['Rodion','The Executioner at Rest'],['Yulian','The Rose Crypt'],
    ['Rodion','Steam and Stone'],['Yulian','Ivory Silk'],['Yulian','The Black Bath'],
    ['Rodion','The Winter Bath'],['Yulian','An Evening of Chess']
  ].map(([person,name],i)=>({person,name,id:i+1,file:'BF_AfterDark_'+String(i+1).padStart(2,'0')+'.webp'}));
  const scenes=[
    ['01','The Awakening','Gothic horror','All three','assets/BF_II_Awakening.webp','After 139 years beneath the estate, three starving Highborns recognise the face of an old enemy.'],
    ['02','The Price of Hospitality','Political tension','All three','assets/BF_Location_08_Dining_Room.webp','The deed says the manor is yours. Aristarkh proposes terms; Rodion disputes the principle.'],
    ['03','Something in the Snow','Survival horror','Rodion','assets/BF_Location_17_Woodland.webp','A wounded Rodion returns during a blizzard. Something followed him home.'],
    ['04','A Voice That Isn’t Yours','Psychological horror','Yulian','assets/BF_Location_03_Library.webp','The youngest brother discovers recorded sound and the possibilities of his own mimicry.'],
    ['05','Three Forks, One Crime','Black comedy','All three','assets/BF_Location_09_Kitchen.webp','The cherry cake is gone. Three forks constitute damning evidence.'],
    ['06','TWIBLYAT | The Glitter Incident','Bonus parody','All three','assets/BF_Location_17_Woodland.webp','Yulian discovers vampire cinema. The dignity of the house is never quite the same.']
  ];
  const dispatches=[
    ['Aristarkh','The estate’s accounts are in order. The matter of the missing cake is not.'],
    ['Rodion','I repaired the door. Stop asking how it broke.'],
    ['Yulian','There are entire films about vampires. Most are absolutely fucking magnificent. For the wrong reasons.'],
    ['Household notice','Boris has claimed the chair. Appeals may be addressed to Rodion and will be ignored.'],
    ['Aristarkh','No glitter in the eastern crypt. This is a formal household regulation.'],
    ['Rodion','The washing machine has finished. I did not threaten it this time.'],
    ['Yulian','Human food has no nutritional value. I have conducted extensive research involving cake.']
  ];
  let dispatchIndex=0, selected='All', sceneFilter='All', unlocked=false, cache=null, pending=null, activeImage=0;
  try{unlocked=sessionStorage.getItem('bf-afterdark-confirmed')==='yes'}catch{}
  const html=(x)=>esc(x);
  function dispatch(){const d=dispatches[dispatchIndex];return '<div class="bf-dispatch"><div><div class="kicker">From the household · '+html(d[0])+'</div><p>“'+html(d[1])+'”</p><small>Unofficial archive vignette · not an event in your RP</small></div><button id="bf-next-dispatch" type="button">Next dispatch ↻</button></div>'}
  function homeExtra(){return '<section class="bf-doors"><div class="kicker">Beyond the velvet curtain</div><h2>Choose your descent.</h2><p class="muted">Every door leads to a different side of the house.</p><div class="grid two"><article class="bf-door" style="--door:url(assets/BF_II_Eastern_Crypt.webp)"><div><span class="mini">01 · The story collection</span><h3>Choose your opening</h3><p>Horror, uneasy alliances and the occasional household catastrophe.</p><a class="btn primary" href="#scenes">Open the scene directory →</a></div></article><article class="bf-door bf-private"><div><span class="mini">02 · Adults only · 20 portraits</span><h3>After Dark</h3><p>A private collection of the brothers, beyond the formal dossiers.</p><a class="btn" href="#afterdark">Enter the velvet gallery →</a></div></article></div></section><section id="bf-house-dispatch">'+dispatch()+'</section>'}
  function sceneCards(){const list=scenes.filter(s=>sceneFilter==='All'||s[2]===sceneFilter);return list.map(s=>'<article class="card bf-scene">'+art(s[4],s[1])+'<div class="pad"><div class="mini">Chapter '+s[0]+' · '+html(s[2])+'</div><h3>'+html(s[1])+'</h3><span class="chip">'+html(s[3])+'</span><p>'+html(s[5])+'</p><button data-bf-scene="'+s[0]+'" type="button">Copy premise</button></div></article>').join('')}
  function scenePage(){return title('Choose your chapter · AnyPOV','The many faces of Blood Feud','Six opening concepts, from the original awakening to the household’s most questionable decisions. Choose the corresponding opening in DreamJourney; these cards are a spoiler-light guide.')+'<div class="seg bf-filters" aria-label="Filter scenes">'+['All',...new Set(scenes.map(s=>s[2]))].map(f=>'<button data-bf-genre="'+html(f)+'" aria-pressed="'+(sceneFilter===f)+'">'+html(f)+'</button>').join('')+'</div><div class="grid" id="bf-scenes">'+sceneCards()+'</div>'}
  function galleryPage(){
    const intro='<section class="bf-vault"><div class="bf-vault-mark" aria-hidden="true">♱</div><div class="kicker">House Chernolessky · Private collection</div><h1>After Dark</h1><p class="motto">The house has its secrets. Some are better framed.</p><p>Twenty portraits. Three brothers. One rather decadent archive.</p></section>';
    if(!unlocked)return intro+'<section class="card pad bf-gate"><h2>Behind the velvet curtain</h2><p>This optional gallery contains suggestive, non-explicit portraits of adult fictional characters, including shirtlessness and underwear. For viewers aged 18 and older.</p><div class="actions"><button class="primary" id="bf-unlock">I am 18 or older · Enter</button><a class="btn" href="#home">Return to the house</a></div><small>This is a viewing preference, not a secure age-verification system. The artwork is hosted publicly.</small></section>';
    return intro+'<div class="bf-gallery-toolbar"><div class="seg bf-filters" aria-label="Filter portraits">'+['All','Aristarkh','Rodion','Yulian','Brothers'].map(p=>'<button data-bf-person="'+p+'" aria-pressed="'+(selected===p)+'">'+p+' <small>'+portraits.filter(x=>p==='All'||x.person===p).length+'</small></button>').join('')+'</div><button id="bf-lock">Close curtain</button></div><p id="bf-gallery-status" role="status" class="muted">Opening the portrait archive…</p><div id="bf-gallery" class="bf-gallery"></div>';
  }
  async function readArchive(){
    if(cache)return cache;
    if(pending)return pending;
    pending=(async()=>{
      const response=await fetch(archiveName);
      if(!response.ok)throw Error('Archive unavailable (HTTP '+response.status+').');
      const bytes=await response.arrayBuffer(), dv=new DataView(bytes), data=new Uint8Array(bytes);
      let end=-1;
      for(let i=bytes.byteLength-22;i>=Math.max(0,bytes.byteLength-65557);i--){if(dv.getUint32(i,true)===0x06054b50&&i+22+dv.getUint16(i+20,true)===bytes.byteLength){end=i;break}}
      if(end<0)throw Error('Invalid ZIP directory.');
      const count=dv.getUint16(end+10,true), decoder=new TextDecoder(), names=new Map(), entries=new Map();
      let pos=dv.getUint32(end+16,true);
      for(let j=0;j<count;j++){
        if(pos+46>bytes.byteLength||dv.getUint32(pos,true)!==0x02014b50)throw Error('Invalid ZIP entry.');
        const flags=dv.getUint16(pos+8,true),method=dv.getUint16(pos+10,true),size=dv.getUint32(pos+20,true),rawSize=dv.getUint32(pos+24,true),nl=dv.getUint16(pos+28,true),xl=dv.getUint16(pos+30,true),cl=dv.getUint16(pos+32,true),offset=dv.getUint32(pos+42,true);
        const name=decoder.decode(data.subarray(pos+46,pos+46+nl)).split('/').pop();
        pos+=46+nl+xl+cl;
        if(!portraits.some(p=>p.file===name))continue;
        if(flags&1||method!==0||size!==rawSize||offset+30>bytes.byteLength||dv.getUint32(offset,true)!==0x04034b50)throw Error('Unsupported image ZIP entry.');
        const start=offset+30+dv.getUint16(offset+26,true)+dv.getUint16(offset+28,true);
        if(start+size>bytes.byteLength||size<12||decoder.decode(data.subarray(start,start+4))!=='RIFF'||decoder.decode(data.subarray(start+8,start+12))!=='WEBP')throw Error('Invalid WebP image: '+name);
        entries.set(name,data.subarray(start,start+size));
      }
      if(entries.size!==portraits.length)throw Error('Expected 20 portraits; found '+entries.size+'.');
      for(const [name,content] of entries)names.set(name,URL.createObjectURL(new Blob([content],{type:'image/webp'})));
      cache=names;return names;
    })();
    try{return await pending}finally{pending=null}
  }
  function filtered(){return portraits.filter(p=>selected==='All'||p.person===selected)}
  async function galleryLoad(){
    const grid=document.getElementById('bf-gallery'), status=document.getElementById('bf-gallery-status');
    if(!grid||!status||!unlocked)return;
    try{
      const urls=await readArchive();
      if(!grid.isConnected||!unlocked)return;
      const list=filtered();
      status.textContent=list.length+' of '+portraits.length+' portraits · Select an image to enlarge';
      grid.innerHTML=list.map(p=>'<article class="bf-portrait"><button type="button" class="bf-image" data-bf-image="'+p.id+'" aria-label="Enlarge '+html(p.person+' — '+p.name)+'"><img loading="lazy" decoding="async" src="'+urls.get(p.file)+'" alt="'+html(p.person+' — '+p.name)+'"></button><div class="bf-caption"><span class="mini">'+html(p.person)+' · '+String(p.id).padStart(2,'0')+'</span><h3>'+html(p.name)+'</h3></div></article>').join('');
    }catch(err){if(grid.isConnected){status.textContent='Unable to open the gallery: '+err.message;grid.innerHTML='<button id="bf-retry">Retry gallery</button>'}}
  }
  const dialog=document.createElement('dialog');dialog.className='bf-viewer';dialog.id='bf-viewer';dialog.setAttribute('aria-labelledby','bf-viewer-title');
  dialog.innerHTML='<div class="bf-view-top"><div id="bf-viewer-title"></div><button id="bf-view-close" aria-label="Close portrait">×</button></div><img alt=""><div class="bf-view-nav"><button id="bf-view-prev" aria-label="Previous portrait">← Previous</button><span id="bf-view-count"></span><button id="bf-view-next" aria-label="Next portrait">Next →</button></div>';
  document.body.append(dialog);
  function showImage(id){if(!cache||!unlocked)return;const list=filtered(),index=list.findIndex(p=>p.id===id);if(index<0)return;activeImage=index;const p=list[index];dialog.querySelector('img').src=cache.get(p.file);dialog.querySelector('img').alt=p.person+' — '+p.name;dialog.querySelector('#bf-viewer-title').textContent=p.person+' · '+p.name;dialog.querySelector('#bf-view-count').textContent=(index+1)+' / '+list.length;if(!dialog.open)dialog.showModal()}
  function move(delta){const list=filtered();if(list.length)showImage(list[(activeImage+delta+list.length)%list.length].id)}
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.id==='bf-view-close')dialog.close();else if(e.target.id==='bf-view-prev')move(-1);else if(e.target.id==='bf-view-next')move(1)});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}else if(e.key==='ArrowRight'){e.preventDefault();move(1)}});
  const originalHome=renderers.home;
  renderers.home=()=>originalHome().replace('</div></div></section><div class="stats">','</div></div></section><div class="stats">')+homeExtra();
  pages.scenes='Story Openings';pages.afterdark='After Dark ✦';
  renderers.scenes=scenePage;renderers.afterdark=galleryPage;
  function rerender(){render();if(current==='afterdark')galleryLoad()}
  window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();if(current==='afterdark')galleryLoad()});
  main.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='bf-unlock'){unlocked=true;try{sessionStorage.setItem('bf-afterdark-confirmed','yes')}catch{}rerender()}
    else if(b.id==='bf-lock'){unlocked=false;try{sessionStorage.removeItem('bf-afterdark-confirmed')}catch{}if(dialog.open)dialog.close();rerender()}
    else if(b.id==='bf-retry')galleryLoad();
    else if(b.dataset.bfPerson){selected=b.dataset.bfPerson;rerender()}
    else if(b.dataset.bfImage)showImage(Number(b.dataset.bfImage));
    else if(b.dataset.bfGenre){sceneFilter=b.dataset.bfGenre;rerender()}
    else if(b.dataset.bfScene){const s=scenes.find(x=>x[0]===b.dataset.bfScene);if(s)copyText('Blood Feud | '+s[1]+'\n'+s[5]+'\nAnyPOV. Preserve established lore and player agency.')}
    else if(b.id==='bf-next-dispatch'){dispatchIndex=(dispatchIndex+1)%dispatches.length;document.getElementById('bf-house-dispatch').innerHTML=dispatch();document.getElementById('bf-next-dispatch').focus()}
  });
  // Place new doors above the mature-setting note so visitors can find them easily.
  renderers.home=()=>{const content=originalHome(),i=content.lastIndexOf('<div class="callout">');return i<0?content+homeExtra():content.slice(0,i)+homeExtra()+content.slice(i)};
  rerender();
})();
