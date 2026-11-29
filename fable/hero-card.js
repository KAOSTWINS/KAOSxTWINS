'use strict';
(function(){
if(!$('heroIdentityCard'))return;
const label=a=>a.hero||'The Unwritten Hero';
const romanticKinds=new Set(['Romantic interest','Partner','Spouse']);
function bondData(a){
 const cast=window.FABLE_LIFE_DATA.cast;
 return (a.life?.bonds||[]).filter(r=>r&&typeof r==='object').map(r=>{
 const c=Object.hasOwn(cast,r.character)?cast[r.character]:null;
 return {name:r.name||c?.name||'Unnamed',art:c?.art||'',kind:r.kind||'Other',status:r.status||'',companion:r.companion==='Yes',romantic:romanticKinds.has(r.kind),character:r.character||''};
 });
}
function scarletBonds(bonds){
 const romantic=bonds.filter(b=>b.romantic).length;
 if(romantic>=6)return "Darling, this is no longer a love life. It is a small independent nation.";
 if(romantic>=4)return "I shall notify the Concerned Wives Association. And order a larger bed. In that order.";
 if(romantic===3)return "Three romantic entanglements? Shall I consult the threads of destiny or a seating chart?";
 if(romantic===2)return "Two romantic interests. How enterprising. Do remember that communication is cheaper than a funeral.";
 if(bonds.length>=6)return "You appear to be collecting people. The Registry would like to remind you that they are not catalogue entries.";
 if(bonds.length>=3)return "An impressive collection of attachments, darling. Try not to start a civil war.";
 if(bonds.length===2)return "Two bonds. Excellent. At least somebody knows where to look if you go missing.";
 return "";
}
function renderBonds(bonds){
 const root=$('heroCardBonds');if(!root)return;
 const heading=el('div','hero-bonds-heading');
 const title=el('div');title.append(el('span','eyebrow','THE BONDS WE FORGE'),el('h4','','Relationships & companions'));
 const action=el('button','outline small',bonds.length?'Manage relationships':' + Add relationship');action.type='button';
 action.onclick=()=>{const fold=$('heroBonds');if(!fold)return;fold.open=true;fold.scrollIntoView({block:'start',behavior:'smooth'});if(!bonds.length)$('life-add-bonds')?.click();};
 heading.append(title,action);root.replaceChildren(heading);
 if(!bonds.length){root.append(el('p','muted tiny','No relationships recorded. Add one to display their portrait here.'));return}
 const strip=el('div','hero-bond-strip');
 for(const b of bonds){
 const tile=el('div','hero-bond-tile'+(b.romantic?' romantic':''));
 const visual=el('div','hero-bond-portrait');const fallback=el('span','hero-bond-fallback',b.romantic?'♡':b.kind==='Enemy'||b.kind==='Rival'?'⚔':'✧');
 if(b.art){const im=el('img');im.src=b.art;im.alt=b.name;im.loading='lazy';im.onerror=()=>im.replaceWith(fallback);visual.append(im)}else visual.append(fallback);
 const info=el('div','hero-bond-info');info.append(el('strong','',b.name),el('small','',b.kind+(b.companion?' · Companion':'')));
 if(b.status)info.append(el('small','hero-bond-status',b.status));tile.append(visual,info);strip.append(tile);
 }
 root.append(strip);
 const comment=scarletBonds(bonds);if(comment){const note=el('aside','hero-bond-note');note.append(el('span','eyebrow','MOTHER SCARLET'),el('p','','“'+comment+'”'));root.append(note)}
}

const data=a=>{const p=cleanProfile(a.profile,a.unlocked);return {name:label(a),title:p.title||'Adventurer',portrait:p.portrait,crest:p.crest,crestSymbol:heroCrests[p.crestSymbol],faction:heroFactions[p.faction],glory:Object.values(a.unlocked).filter(x=>['ACH','CERT'].includes(x.category)).length,facts:[['Age',p.age],['Pronouns',p.pronouns],['Origin',p.origin],['Residence',p.residence],['Morality',p.morality],['Rank / renown',p.renown],['Gold / wealth',p.gold]],stats:[['Strength',p.strength],['Skill',p.skill],['Will',p.will]],count:Object.keys(a.unlocked).length,bag:p.inventory.length+Object.values(a.unlocked).filter(x=>['HOARD','KEY'].includes(x.category)).length,powers:Object.values(a.unlocked).filter(x=>x.category==='FATE').length,bonds:bondData(a)}};
function imageSlot(id,empty,src){const im=$(id),placeholder=$(empty);im.hidden=!src;placeholder.hidden=!!src;im.onerror=()=>{im.hidden=true;placeholder.hidden=false};if(src)im.src=src;else im.removeAttribute('src')}
function fields(id,rows){const target=$(id);target.replaceChildren();for(const [name,value] of rows){const box=el('div');const icon={Strength:'⚔',Skill:'✥',Will:'✧'}[name];if(id==='heroCardStats'&&icon)box.append(el('span','hero-stat-symbol',icon));box.append(el('small','',name),el('strong','',value||'Unrecorded'));target.append(box)}}
function render(a,id,archives){const d=data(a);renderBonds(d.bonds);$('heroCardName').textContent=d.name;$('heroCardTitle').textContent=d.title;imageSlot('heroCardPortrait','heroCardPortraitEmpty',d.portrait);fields('heroCardFacts',d.facts);fields('heroCardStats',d.stats);imageSlot('heroCardCrest','heroCardCrestGlyph',d.crest);$('heroCardCrestGlyph').textContent=d.crestSymbol?.glyph||'◇';$('heroCardCrestName').textContent=d.crest?'Personal heraldry':d.crestSymbol?.name||'No crest registered';imageSlot('heroCardFaction','heroCardFactionEmpty',d.faction?.art);$('heroCardFactionName').textContent=d.faction?.name||'Independent';$('heroGloryCount').textContent=d.glory+' / 64 honours recorded';$('heroCardDiscoveries').textContent=d.count+' / 244 discoveries';$('heroBagCount').textContent=d.bag?d.bag+' recorded belongings & treasures · Open backpack':'An unusually empty bag · Open backpack';$('heroPowerCount').textContent=d.powers+' / 31 powers discovered';$('editHeroCard').textContent=a.hero||d.portrait?'Edit Hero':'Create Hero';const shelf=$('heroCardShelf');shelf.replaceChildren();for(const x of [{id,adventure:a},...archives]){const b=el('button','hero-mini-card');b.type='button';b.setAttribute('aria-current',String(x.id===id));const p=x.adventure.profile?.portrait;if(p){const im=el('img');im.src=p;im.alt='';im.onerror=()=>im.replaceWith(el('span','hero-mini-icon','♛'));b.append(im)}else b.append(el('span','hero-mini-icon','♛'));const text=el('span');text.append(el('strong','',label(x.adventure)),el('small','',x.id===id?'Active adventure':Object.keys(x.adventure.unlocked).length+' discoveries'));b.append(text);if(x.id===id)b.disabled=true;else b.onclick=()=>window.FABLE_HERO_UI?.selectSlot?.(x.id);shelf.append(b)}}
function getImage(src){if(!src)return Promise.resolve(null);return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src;})}
function makeCard(d,portrait,crest,faction,bondImages=[]){const bonds=d.bonds||[],rows=Math.ceil(bonds.length/6),extra=rows?110+rows*210+(scarletBonds(bonds)?78:0):0;const canvas=document.createElement('canvas');canvas.width=1400;canvas.height=1000+extra;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');const gold='#dfbd80',light='#f2dfbe',muted='#c7ab80';const grad=ctx.createLinearGradient(0,0,1400,1000);grad.addColorStop(0,'#493123');grad.addColorStop(.55,'#251b18');grad.addColorStop(1,'#181311');ctx.fillStyle=grad;ctx.fillRect(0,0,1400,canvas.height);
function rect(x,y,w,h,stroke='#9a7747',fill){if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h)}
function txt(t,x,y,size=24,color=light,align='left',family='Georgia',weight='normal'){ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+family;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(String(t),x,y)}
function fit(t,x,y,w,size=26,color=light,min=15,align='left',family='Georgia'){let value=String(t||'Unrecorded');ctx.font=size+'px '+family;while(ctx.measureText(value).width>w&&size>min){size--;ctx.font=size+'px '+family}if(ctx.measureText(value).width>w){while(value.length&&ctx.measureText(value+'…').width>w)value=value.slice(0,-1);value+='…'}txt(value,x,y,size,color,align,family)}
function contain(im,x,y,w,h){if(!im)return;const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}
rect(20,20,1360,960+extra,gold);rect(31,31,1338,938+extra,'#8c6942');for(const [x,y,sx,sy] of [[44,44,1,1],[1356,44,-1,1],[44,956+extra,1,-1],[1356,956+extra,-1,-1]]){ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,55);ctx.lineTo(0,0);ctx.lineTo(55,0);ctx.stroke();ctx.beginPath();ctx.moveTo(9,36);ctx.quadraticCurveTo(9,9,36,9);ctx.stroke();ctx.restore()}
txt('♛',95,115,58,gold,'center');txt('♛',1305,115,58,gold,'center');txt('THE ROYAL REGISTRY OF ALBION',700,81,24,muted,'center','Georgia');txt('HERO IDENTITY CARD',700,129,43,gold,'center','Georgia','bold');rect(60,151,1280,1,'#9a7747');
rect(64,179,425,685,'#b18b55','#171211');if(portrait)contain(portrait,74,189,405,665);else{txt('♛',276,495,116,gold,'center');txt('Portrait not registered',276,542,26,muted,'center')}
txt('REGISTERED ADVENTURER',522,213,21,muted);fit(d.name,522,276,806,56,gold,26);fit(d.title,522,319,806,32,light,20);rect(522,338,810,1,'#9a7747');
for(let i=0;i<d.facts.length;i++){const [n,v]=d.facts[i],col=i%2,row=Math.floor(i/2),x=522+col*410,y=374+row*75;txt(n.toUpperCase(),x,y,17,muted,'left','Arial');fit(v||'Unrecorded',x,y+32,390,27,light,16)}
for(let i=0;i<3;i++){const [n,v]=d.stats[i],x=522+i*270;rect(x,680,258,87,'#9a7747','#231a17');txt(['⚔','✥','✧'][i]+' '+n.toUpperCase(),x+129,707,18,muted,'center','Georgia');fit(v||'Unrecorded',x+129,741,238,25,light,15,'center')}
rect(522,784,398,80,'#9a7747','#231a17');rect(932,784,400,80,'#9a7747','#231a17');if(crest)contain(crest,533,792,64,64);else txt(d.crestSymbol?.glyph||'◇',565,838,42,gold,'center');txt('PERSONAL CREST',610,812,15,muted,'left','Arial');fit(d.crest?'Personal heraldry':d.crestSymbol?.name||'No crest registered',610,844,300,24,gold,14);if(faction)contain(faction,943,792,64,64);else txt('⚑',975,838,42,gold,'center');txt('ALLEGIANCE',1020,812,15,muted,'left','Arial');fit(d.faction?.name||'Independent',1020,844,302,24,gold,14);
if(bonds.length){
 rect(60,889,1280,1,'#9a7747');txt('THE BONDS WE FORGE',65,929,27,gold);txt(bonds.length+' recorded',1334,929,20,muted,'right');
 bonds.forEach((b,i)=>{const x=65+(i%6)*213,y=952+Math.floor(i/6)*210;
 rect(x,y,200,198,b.romantic?'#b77b85':'#9a7747','#211817');
 if(bondImages[i])contain(bondImages[i],x+45,y+6,110,120);else txt(b.romantic?'♡':b.kind==='Enemy'||b.kind==='Rival'?'⚔':'✧',x+100,y+84,55,gold,'center');
 fit(b.name,x+100,y+149,186,21,light,12,'center');fit(b.kind+(b.companion?' · Companion':''),x+100,y+169,186,16,muted,11,'center');
 if(b.status)fit(b.status,x+100,y+188,186,14,muted,10,'center');
 });
 const note=scarletBonds(bonds);if(note){const y=952+rows*210+6;txt('MOTHER SCARLET',65,y+17,16,gold,'left','Arial');fit('“'+note+'”',65,y+47,1260,22,light,15);}
}
rect(60,889+extra,1280,1,'#9a7747');txt("FABLE · THE KING'S DUE",65,927+extra,23,gold);txt(d.count+' / 244 discoveries',1334,927+extra,23,muted,'right');txt('KAOSTWINS × STORMFALL · UNOFFICIAL HERO RECORD',700,950+extra,15,muted,'center','Arial');return canvas}
$('downloadHeroCard').onclick=async()=>{const button=$('downloadHeroCard');if(button.disabled)return;button.disabled=true;const d=data(state);try{const [portrait,crest,faction,bondImages]=await Promise.all([getImage(d.portrait),getImage(d.crest),getImage(d.faction?.art),Promise.all(d.bonds.map(b=>getImage(b.art)))]);const canvas=makeCard(d,portrait,crest,faction,bondImages);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('PNG could not be created');const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='FABLE-'+d.name.replace(/[^a-z0-9_-]+/gi,'-').slice(0,60)+'-Hero-ID.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);$('heroStatus').textContent='Hero identity PNG created. Even the Registry cannot argue with that.'}catch(e){$('heroStatus').textContent='PNG could not be created: '+e.message}finally{button.disabled=!$('heroEditor').hidden}};
window.FABLE_HERO_CARD={render,makeCard,data};render(state,slotId,archived);
})();