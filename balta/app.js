'use strict';
const $=s=>document.querySelector(s), main=$('#main'), modal=$('#modal'), body=$('#modal-body');
const esc=value=>String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const ar=id=>'art/'+id+'.webp', nr=id=>'night/'+id+'.webp', lr=id=>'letters/'+id+'.webp';
const clean=(v,max=100)=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,max);
const cleanMultiline=(v,max)=>String(v??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').slice(0,max);
const ids=n=>Array.from({length:n},(_,i)=>String(i+1).padStart(2,'0'));
const allLetters=letters.map(x=>x.id);
const badgeInfo={
 BD01:['Accidentally Engaged','Open the invitation.'],BD02:['Meet the Parents','Read the family chat.'],BD03:['Professional Liability','Read the scandal timeline.'],BD04:['Shrimply Irresistible','Find all twelve hidden shrimp.'],BD05:['Paco Approved','Submit a marriage application to Paco.'],BD07:['Certified Idiota','Switch to Inés’s biography.'],BD09:['Twenty Years of Loving You','Read all twenty written letters.'],BD10:['Mi Persona','Save your own letter for this Christmas.'],BD11:['Mr Window Seat','Discover the flight photo.'],BD12:['Christmas Tree Buffer','Read about Valentina’s campaign.'],BD13:['Kitchen Diva','Open the kitchen snapshot.'],BD14:['Survived La Besuquera','Reach twenty kisses.'],BD15:['King for a Day','Explore all fifteen Paco photos.'],BD16:['One Hundred Kisses','Reach one hundred kisses.']
};
const stateDefault=()=>({v:1,name:'',invited:false,letters:[],draft:'',badges:[],found:[],paco:[],visits:[],photos:[],kisses:0,contract:{status:'',name:'',terms:[],notes:''}});
function loadState(){try{return sanitize(JSON.parse(localStorage.getItem('balta.progress.v1')||'null'))}catch{return stateDefault()}}
function sanitize(s){
 const d=stateDefault();if(!s||typeof s!=='object'||s.v!==1)return d;
 const from=(x,ok)=>Array.isArray(x)?[...new Set(x.filter(y=>typeof y==='string'&&ok(y)))]:[];
 d.name=clean(s.name,70);d.invited=Boolean(s.invited);d.letters=from(s.letters,x=>allLetters.includes(x));d.draft=cleanMultiline(s.draft,2500);
 d.badges=from(s.badges,x=>Object.hasOwn(badgeInfo,x));
 d.found=from(s.found,x=>Object.hasOwn(hide,x));d.paco=from(s.paco,x=>/^PA(0[1-9]|1[0-5])$/.test(x));
 d.visits=from(s.visits,x=>/^(RM|DS)\d\d$/.test(x));d.photos=from(s.photos,x=>/^PH(0[1-9]|1[0-9]|2[0-4])$/.test(x));
 d.kisses=Math.max(0,Math.min(1000000,Math.floor(Number(s.kisses)||0)));
 const c=s.contract||{};d.contract={status:['accepted','declined'].includes(c.status)?c.status:'',name:clean(c.name,70),terms:from(c.terms,x=>['privacy','appearances','touch','exit','rooms'].includes(x)),notes:cleanMultiline(c.notes,1200)};
 return d
}
let state=loadState(), page='home', roomType='cadiz', homeTab='explore', biography='official', tinOpened=false, letter21Open=false, kissBurst=false, voiceMode=false, toastTimer, currentPhoto=null, gateOpen=false, nightBadges=[];
try{gateOpen=sessionStorage.getItem('balta.night')==='yes';nightBadges=JSON.parse(sessionStorage.getItem('balta.night.badges')||'[]')}catch{}
function save(){try{localStorage.setItem('balta.progress.v1',JSON.stringify(state))}catch{}updateCounter()}
function updateCounter(){$('#badge-count').textContent=state.badges.length}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),4000)}
function award(id){if(!Object.hasOwn(badgeInfo,id)||state.badges.includes(id))return;state.badges.push(id);save();toast('Keepsake unlocked: '+badgeInfo[id][0]);}
function nightAward(id,label){if(nightBadges.includes(id))return;nightBadges.push(id);try{sessionStorage.setItem('balta.night.badges',JSON.stringify(nightBadges))}catch{}toast('After Dark keepsake: '+label)}
function header(title,eyebrow,subtitle,code,night=false){
 return '<section class="scene" data-scene="'+code+'" style="background-image:url('+ (night?nr(code+'_Wide'):ar(code+'_Wide')) +')"><div class="wrap"><p class="eyebrow">'+esc(eyebrow)+'</p><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></div></section>'
}
function section(title,sub,inside,extra=''){return '<section class="section '+extra+'"><div class="wrap">'+(title?'<div class="section-title"><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>':'')+inside+'</div></section>'}
function button(label,action,value='',cls=''){return '<button class="btn '+cls+'" data-action="'+action+'" data-value="'+esc(value)+'">'+esc(label)+'</button>'}
function img(id,alt='',cls='',source='art'){return '<img class="'+cls+'" src="'+(source==='night'?nr(id):source==='letters'?lr(id):ar(id))+'" alt="'+esc(alt||catalog[id]||id)+'" loading="lazy" decoding="async">'}
function photo(id,title='',extra='',source='art',portrait=false){return '<button class="photo '+(portrait?'portrait':'')+'" data-action="photo" data-value="'+id+'" data-source="'+source+'" data-title="'+esc(title||catalog[id]||id)+'">'+img(id,title||catalog[id],'',source)+'<strong>'+esc(title||catalog[id]||id)+'</strong>'+(extra?'<small>'+esc(extra)+'</small>':'')+'</button>'}
function gallery(items){return '<div class="gallery">'+items.join('')+'</div>'}
function dialog(title,content){$('#modal-title').textContent=title;body.innerHTML=content; if(!modal.open) modal.showModal(); else modal.scrollTop=0;}
function closeDialog(){if(modal.open)modal.close();currentPhoto=null}
$('#close-modal').addEventListener('click',closeDialog);modal.addEventListener('click',e=>{if(e.target===modal)closeDialog()});modal.addEventListener('close',()=>{currentPhoto=null});
const descriptions={
 'home':'The invitation','headlines':'The headlines','music':'Music','valentina':'Valentina','home-life':'Behind closed doors','paco':'Paco’s Palace','letters':'With all my love','agreement':'The agreement','night':'After Dark','collection':'Your keepsakes'
};
const dreamJourney='https://dreamjourneyai.com/creation/c32186a0-85ad-4cc2-865c-2f3c469bd9c4';
const playStory=(label='Play on DreamJourney',cls='gold')=>'<a class="btn '+cls+'" href="'+dreamJourney+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
const card=(route,id,title,desc,cta='Explore')=>'<a class="path-card" href="#'+route+'">'+img(id,title)+'<div class="copy"><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p><span class="arrow">'+esc(cta)+' →</span></div></a>';
function renderHome(){
 return '<section class="hero"><div class="hero-inner"><div class="hero-copy"><p class="eyebrow">A KAOSTWINS Christmas romcom</p><h1>P.S. We’re<br><em>Getting</em><br> Married.</h1><p class="lede">You sat next to a stranger on a flight. Three days later, he announced your engagement on national television.</p><div class="buttons">'+button(state.invited?'Reopen your invitation':'Open your invitation','invite','','gold')+'<a class="btn outline" href="#headlines">Read the scandal</a>'+playStory("Play on DreamJourney")+'</div><p class="fine">Balta Heredia · AnyPOV · Contemporary romance</p><div class="hero-note">“Firstly, congratulations on our engagement.”</div></div></div></section><div class="ornament"></div><div class="wrap"><section class="home-intro"><div><p class="eyebrow">Meet the actual culprit</p><h2>One man. Twenty love letters. Zero impulse control.</h2><p>From the window seat to the front page: Balta Heredia is the pop star who would quite like to take you on a real date before the entire country starts buying wedding hats.</p><div class="buttons"><a class="btn blue" href="#headlines">Meet Balta</a><a class="btn outline" href="#letters">Discover the letters</a></div></div><div class="intro-card">'+img('PH01','Balta smiling on the flight')+'<div><b>Exclusive</b><h3>That man is GONE.</h3><p>Three days between a photo of Paco and a life-changing press disaster.</p><a href="#headlines" class="btn text">See the evidence →</a></div></div></section><div class="section-title"><h2>Your invitation to his world</h2></div><div class="path-grid">'+[
 card('headlines','PH04','The headlines','The interview, the viral clip and the man behind the velvet suit.'),
 card('music','WB05_Wide','Centre stage','Discover Balta’s discography and the Christmas campaign.'),
 card('valentina','PR03','Valentina de la Vega','A very talented pop princess. A very inconvenient publicity plan.'),
 card('home-life','WB10_Wide','Behind closed doors','Explore Cádiz, Miami, the family chat and his camera roll.'),
 card('paco','PA01','Paco’s Palace','Meet the elderly Chihuahua who runs the household.'),
 card('letters','WB04_Wide','With all my love','Twenty Christmases. One old biscuit tin. One unfinished letter.'),
 card('agreement','WB09_Wide','The agreement','Decide what an accidental engagement is allowed to mean.'),
 card('collection','PH24','Your keepsakes','Discover the secrets, affection and mementos you collect.'),
 card('night','WB08-cover','After Dark','A private gallery for adult visitors.','Enter 18+')
 ].join('')+'</div></div>'
}
function invite(){
 dialog('A letter for you','<div class="entrance"><div class="invitation"><p class="eyebrow">Private correspondence</p>'+img('UI01','Sealed cream envelope')+'<h2>To the person in the window row.</h2><div class="field"><label for="invite-name">Your name (optional)</label><input id="invite-name" maxlength="70" placeholder="Write your name" value="'+esc(state.name)+'"></div>'+button('Break the seal','unseal','','gold')+'<p class="muted" style="font-size:12px">Your name stays on this device.</p></div></div>');
}
function unseal(){
 state.name=clean($('#invite-name')?.value,70);state.invited=true;save();award('BD01');
 body.innerHTML='<div class="entrance invitation-flash"><div class="invitation invite-reveal">'+img('PA01','Paco in his dressing gown')+'<p class="eyebrow">A message from Balta</p><h2>Firstly, congratulations on our engagement'+(state.name?', '+esc(state.name):'')+'.</h2><p>Secondly, I probably should have told you before I told my mother. Thirdly, before you decide to block me, I owe you a very large explanation.</p><p class="muted">Con todo mi amor (and considerable embarrassment),<br><b>Balta</b></p>'+button('Read the headlines','navigate','headlines','blue')+'</div></div>';
}
function renderHeadlines(){
 const bio=biography==='official'?'<p class="eyebrow">Official artist biography</p><h2>Baltasar<br>Heredia Ruiz</h2><p>Spanish singer, dancer and choreographer. From Cádiz to international festival stages, Balta blends flamenco, percussion and Spanish electronic pop with a wicked sense of timing. Miami-based and openly bisexual; his heart, his family and his Chihuahua are usually in Cádiz.</p><dl><div><dt>Born</dt><dd>4 April 1998</dd></div><div><dt>Height</dt><dd>190 cm</dd></div><div><dt>Home</dt><dd>Cádiz / Miami</dd></div><div><dt>Occupation</dt><dd>Recording artist</dd></div></dl>':'<p class="eyebrow">Inés’s corrected biography</p><h2>My brother.<br>Unfortunately.</h2><p>He’s 190 cm of confidence, curls and absolutely no driving licence. He can choreograph for an arena, but if you ask him to get milk he comes home with a new dressing gown for Paco.</p><p>He learned to dance in Cádiz. He also learned to crab-walk in the frozen seafood aisle. I would like to apologise to his management team in advance.</p><p>He does have a good heart. Please stop telling him that. It goes straight to his head.</p><p><b>— Inés Heredia Ruiz</b></p>';
 return header('The Headlines','1 December 2026 · Madrid','The internet has made a decision. Unfortunately, nobody asked the two people involved.','WB02')+section('', '', '<div class="tabs"><button class="tab" aria-pressed="'+(biography==='official')+'" data-action="bio" data-value="official">Official biography</button><button class="tab" aria-pressed="'+(biography==='ines')+'" data-action="bio" data-value="ines">Inés’s version</button></div><article class="profile">'+img(biography==='official'?'PR01':'PR02',biography==='official'?'Balta in official velvet publicity portrait':'Balta crab-walking in a supermarket')+'<div class="panel">'+bio+'</div></article>')+
 section('How this happened','Fictional gossip and the actual sequence of events.','<div class="timeline"><article><time>28 November · The flight</time><h3>The window seat</h3><p>A picture of Paco in a bathrobe began an ordinary conversation. A passenger filmed a few seconds from across the aisle.</p>'+button('See the candid','photo','PH01','small outline')+'</article><article><time>1 December · The interview</time><h3>The joke</h3><p>On Buenas Noches, Madrid, Nico Ferrer asked about the viral clip. Balta joked, “Sí, nos casamos. Mamá, compra el vestido.”</p>'+button('The freeze frame','photo','PH04','small outline')+'</article><article><time>1 December · The repost</time><h3>The scandal</h3><p>The punchline was reposted without its context. A sponsor changed its publicity plans. Balta wanted to apologise before saying another word.</p>'+button('Read the full timeline','timeline','','small blue')+'</article></div><div class="notice"><b>In-world gossip:</b> a clip, professional chemistry or a headline is not proof of a real relationship.</div>')+
 section('The evidence','Three images that made an entire internet collectively lose its mind.',gallery([photo('PH01','The window seat','Passenger candid'),photo('PH02','That soft stare','Viral footage'),photo('PH04','Mamá, compra el vestido','The television moment'),photo('PH11','The red-carpet rumour','Valentina and Balta')]))+
 section('Choose your opening','Start with the stranger on the flight, or with the aftermath three days later.','<div class="split"><div class="panel">'+img('DS01','Empty window row on a Miami–Madrid flight','feature-pic')+'<h3>The Window Seat</h3><p>28 November 2026. Onboard the overnight flight. The first words from your seatmate are about a very small man in a dressing gown.</p><p class="muted">Opening A</p>'+playStory("Play this story","blue")+'</div><div class="panel">'+img('DS02','Empty Madrid dressing room','feature-pic')+'<h3>Congratulations, Apparently</h3><p>1 December 2026. The press thinks you are engaged. Balta is searching for the right words to apologise.</p><p class="muted">Opening B</p>'+playStory("Play this story","blue")+'</div></div>')
}
const baltaMedia='https://raw.githubusercontent.com/KAOSTWINS/KAOSxTWINS/2837846ceb83c645873d015350e3e6cd8596dd87/balta/media/';
let soundtrackLoad=null,soundtrackObjectUrl=null;
function releaseSoundtrack(){
 if(soundtrackLoad){soundtrackLoad.abort();soundtrackLoad=null}
 if(soundtrackObjectUrl){URL.revokeObjectURL(soundtrackObjectUrl);soundtrackObjectUrl=null}
}
async function loadSoundtrack(){
 const control=$('#soundtrack-load'),status=$('#soundtrack-status'),video=$('#soundtrack-video');
 if(!control||!status||!video||soundtrackLoad||soundtrackObjectUrl)return;
 const job=new AbortController();soundtrackLoad=job;control.disabled=true;control.textContent='Loading video…';
 const sizes=[7000000,7000000,7000000,7000000,7000000,7000000,6815116];let loaded=0;
 try{
  const chunks=await Promise.all(sizes.map(async(expected,i)=>{
   const response=await fetch(baltaMedia+'soundtrack.part0'+i,{signal:job.signal});
   if(!response.ok)throw Error('Video download failed');
   const bytes=await response.arrayBuffer();if(bytes.byteLength!==expected)throw Error('Incomplete video download');
   loaded+=bytes.byteLength;if(status.isConnected)status.textContent=Math.round(loaded/48815116*100)+'% loaded';
   return bytes;
  }));
  if(job.signal.aborted||!video.isConnected)return;
  soundtrackObjectUrl=URL.createObjectURL(new Blob(chunks,{type:'video/mp4'}));
  video.src=soundtrackObjectUrl;video.load();control.hidden=true;status.textContent='Video ready. Press play to watch.';
 }catch(err){
  job.abort();
  if(control.isConnected){control.disabled=false;control.textContent='Retry loading video';status.textContent='The video could not be loaded. Please try again.'}
 }finally{if(soundtrackLoad===job)soundtrackLoad=null}
}
const baltaTracks=[
 ['que-no-salga-el-sol','Que No Salga el Sol','Mainstream breakthrough single','MU02'],
 ['todo-el-mundo','Todo el Mundo','Sin Vergüenza','MU02'],
 ['que-retumbe-el-bajo','Que Retumbe el Bajo','Sin Vergüenza','MU02'],
 ['twenty-winters-twenty-letters','Twenty Winters, Twenty Letters','From the vault','MU04'],
 ['technically-were-engaged','Technically, We’re Engaged','Original story soundtrack','MU03'],
 ['turbulence-carino','Turbulence, Cariño','Original story soundtrack','MU03']
];
function trackCard(t,hero=false){
 const [file,title,release,cover]=t;
 return '<article class="balta-track'+(hero?' balta-featured':'')+'">'+img(cover,title+' artwork')+'<div class="track-body"><p class="track-release">'+esc(release)+'</p><h3>'+esc(title)+'</h3><audio controls preload="none" aria-label="Listen to '+esc(title)+'" src="'+baltaMedia+file+'.mp3">Your browser does not support audio playback.</audio></div></article>';
}
function renderMusic(){
 const albums=[['MU01','De Puertas Adentro','2022 · Debut album','Seis Mil · Domingo · Spanish pop & acoustic'],['MU02','Sin Vergüenza','2026 · Second album','Qué Calor · La Vecina · Bésame Otra Vez · Tengo Hambre · Camarón con Gafas · Mala Idea · Quédate · Todo el Mundo · Que Retumbe el Bajo'],['MU03','Navidad Para Dos','Christmas commission · 2026','Balta Heredia & Valentina de la Vega'],['MU04','From the vault','Unreleased recording sleeve','Twenty Winters, Twenty Letters'],['MU05','No Me Cabe','Unreleased idea','A chorus he is still working out']];
 return header('Centre Stage','Music & choreography','The man can actually sing. Which is deeply inconvenient for anyone trying not to fall for him.','WB05')
 +section('The song that changed everything','The guaracha electrónica single that took Balta into the mainstream.',trackCard(baltaTracks[0],true))
 +section('Official soundtrack video','P.S. We’re Getting Married · Full soundtrack','<div class="soundtrack-frame"><video controls playsinline preload="none" poster="art/WB05_Wide.webp" aria-label="P.S. We’re Getting Married full soundtrack video" id="soundtrack-video">Your browser does not support video playback.</video><div class="soundtrack-loader"><button class="btn gold" id="soundtrack-load" type="button">Load full video</button><span id="soundtrack-status" role="status" aria-live="polite">29 min · 49 MB</span></div><div class="soundtrack-cta"><h3>P.S. We’re Getting Married</h3>'+playStory('Play the story')+'</div></div>')
 +section('Listen to Balta','Original KAOSTWINS recordings · English & Spanish','<div class="track-grid">'+baltaTracks.slice(1).map(t=>trackCard(t)).join('')+'</div>')
 +section('The discography','In-world recording catalogue. Listen to the available recordings above.',gallery(albums.map(a=>photo(a[0],a[1],a[2]))))
 +section('Album notes','',albums.map(a=>'<div class="player" style="margin-bottom:10px">'+img(a[0],a[1])+'<div><h3>'+esc(a[1])+'</h3><small>'+esc(a[2])+'</small><p>'+esc(a[3])+'</p></div></div>').join(''))
 +section('Private recording sleeves','Three unreleased recordings. Tap a sleeve to view the art.',gallery(ids(3).map(i=>photo('Tape'+i,'Unreleased recording '+Number(i),'Artwork only'))))
 +section('The man who turns everything into a performance','Candid snapshots from the camera roll.',gallery(['PH09','PH08','PH07','PH16','PH05','PH12'].map(x=>photo(x))))
}
function renderValentina(){
 return header('Valentina de la Vega','The Christmas campaign','The vocals are impeccable. The romantic publicity is considerably less so.','WB06')+section('The pop princess','', '<article class="profile">'+img('PR03','Valentina in a red velvet bow and gold jewellery')+'<div class="panel"><p class="eyebrow">Madrid · 27 · Recording artist</p><h2>Valentina</h2><p>She is spoiled, sharp, impeccably styled and genuinely talented. Their June 2025 duet <i>A Contratiempo</i> turned choreography into an enormous shipping fandom. Balta likes her as a colleague, not a romantic partner.</p><p>Her father’s entertainment company would like the romance to keep selling. Their music jobs are real; the publicity relationship is not.</p><div class="quote">“Oh, darling. Did they make you queue?”</div>'+button('Discover the campaign','campaign','','blue')+'</div></article>')+section('Her version / his correction','', '<div class="split"><article class="panel"><p class="eyebrow">Valentina’s version</p><h3>A very intimate dinner</h3><p>She posts the photograph from a night out with Balta, captioned with a heart and plenty of room for the fans to speculate.</p>'+img('PH11','Valentina and Balta at a press event','feature-pic')+'</article><article class="panel"><p class="eyebrow">Balta’s correction</p><h3>“There were fourteen people there.”</h3><p>They have never dated. Eighteen months of choreography and conveniently cropped photographs have done most of the work.</p>'+img('PH12','Balta and the Christmas tree buffer','feature-pic')+'</article></div>')
}
const cast=[
 ['PR04','Gloria Ruiz Molina','Mamá · 59','Co-founder of La Gloria. Can cook for sixteen and investigate your entire life simultaneously.'],
 ['PR05','Rafael Heredia Cortés','Papá · 61','Guitarist, practical romantic and proud owner of an excellent moustache.'],
 ['PR06','Inés Heredia Ruiz','Big sister · 33','Runs the family restaurant. The only official biography you can trust.'],
 ['PR07','Dolores “Lola” Cortés','Abuela · 84','Keeps a very important blue biscuit tin. Dominoes are serious business.'],
 ['PR08','Óscar León Pardo','Brother-in-law · 35','Amateur astronomer and custodian of the Vespa Balta cannot drive.'],
 ['PR09','Vega León Heredia','Niece · 6','Junior aquarium director. Tío Bal’s most demanding customer.'],
 ['PR10','Fernando “Nando” Rojas','Miami best friend · 30','Furniture restorer. Solves crises with a chair and a woodworking bench.'],
 ['PR11','Javier Peña','Childhood best friend · 29','Producer and keeper of the worst early demo recordings.'],
 ['PR12','Marina Solís','Dance captain · 30','A lifelong friend and a better judge of his choreography than his publicist.'],
 ['PR13','Celia Martín','Manager · 41','One press correction and two charging cables away from saving the day.'],
 ['PR14','Dani Ruiz','Cousin · 25','Wedding videographer with a gift for catching the wrong frame.'],
 ['PR15','Pilar Ruiz Molina','Tía · Florist','The reason carnations appear in Balta’s life and tattoos.'],
 ['PR16','Simón Heredia','Tío · Goalkeeper','Convinced the correct scarf can change an entire match.'],
 ['PR17','Nico Ferrer','TV interviewer','The man whose question began a national scandal.'],
 ['PR18','Arturo de la Vega','Executive producer','Thinks every problem can be fixed with a bigger campaign.']
];
const roomNotes={
RM01:'His old bedroom at Casa Gloria. The medals, old photos and height marks tell a story he rarely gets to tell on television.',
RM02:'The Cádiz flat and his home studio: sea-facing terrace, music nook, stubborn window and a hammock with a grudge.',
RM03:'Pilar’s flower shop. Scarlet carnations, a broken stem after a school performance and a very important memory.',
RM04:'The frozen seafood aisle. Establish the presence of crab. Prepare for a spectacular and entirely unnecessary sideways performance.',
RM05:'The Christmas market. Oranges, olive stalls, seafood and more unsolicited advice than any famous singer requires.',
RM06:'Favourite bakery. A pastry, a thick cup of coffee and no need to dress for the cameras.',
RM07:'Óscar’s garage. The cherry-red Vespa is a cherished prop; Balta has neither a motorbike nor a car licence.',
RM08:'The Miami bedroom, blackout blinds and a low bed with Paco’s ramp.',
RM09:'A converted garage studio. Mirror wall, sprung floor, vocal booth and a very well-used red sofa.',
RM10:'Miami kitchen. A long table, the best bite saved for somebody else and a spoon that doubles as a microphone.',
RM11:'The wardrobe: sequins, tailored trousers, dance boots, and clothes that make the laundry increasingly complicated.',
RM12:'The haircare shelf. Four sections, wide-tooth comb, leave-in, gel, diffuser and a satin bonnet.',
RM13:'The guest suite. Separate accommodation and a bathroom of its own.',
RM14:'The sunken lounge and the hideous fish lamp Balta will defend to his dying day.',
DS05:'Casa Gloria. An extra place at the family table, prawns, old tile and the sound of a radio nobody turns off.',
DS06:'Lola’s courtyard, the orange tree and hand-painted tiles that inspired his spine design.',
DS09:'The dance academy. Mercedes taught him the counts before he earned the shoes.',
DS10:'La Gloria. The family restaurant and Inés’s winter supper club. Balta is still expected to work a proper shift.',
DS08:'La Caleta at sunrise: fishing boats, sea air and two takeaway coffees.',
DS12:'The Miami pool, screened by tropical plants. Balta counts lengths in groups of eight.'
};
function placeMap(){
 const key=(roomType==='cadiz'?'WB10':'WB11')+'_'+(window.matchMedia('(max-width:650px)').matches?'Mobile':'Wide');
 const stops=maps[key];return '<div class="map-frame">'+img(key,roomType==='cadiz'?'Illustrated story map of Cádiz':'Illustrated cutaway of Balta’s Miami home')+stops.map(p=>'<button class="map-pin '+(state.visits.includes(p.image)?'visited':'')+'" style="left:'+p.x+'%;top:'+p.y+'%" data-action="room" data-value="'+p.image+'" data-title="'+esc(p.label)+'" aria-label="'+esc(p.label)+'">'+p.id+'</button>').join('')+'</div><div class="location-list">'+stops.map(p=>button(p.label,'room',p.image,'small outline')).join('')+'</div>'
}
function homeLifeContent(){
 if(homeTab==='explore'){
  const extra=roomType==='cadiz'?['RM01','RM07']:['RM08','RM09','RM10','RM11','RM12','RM13','RM14'];
  return '<div class="tabs"><button class="tab" data-action="map" data-value="cadiz" aria-pressed="'+(roomType==='cadiz')+'">Cádiz</button><button class="tab" data-action="map" data-value="miami" aria-pressed="'+(roomType==='miami')+'">Miami</button></div><div id="map-host">'+placeMap()+'</div><div class="notice"><b>Hidden shrimp:</b> Don Gamba has escaped into twelve rooms. Find all twelve to unlock Shrimply Irresistible. '+state.found.length+' / 12 found. Maps are fictional story illustrations.</div><h3>Explore a little further</h3><div class="location-list">'+extra.map(id=>button(catalog[id]||id,'room',id,'small outline')).join('')+'</div>'
 }
 if(homeTab==='family'){
  return '<div class="chat-list">'+family.map(([name,id,said])=>{const match=cast.find(c=>c[1].includes(name)||(name==='Rafa'&&c[0]==='PR05')||(name==='Lola'&&c[0]==='PR07'));return '<article class="chat-message">'+img(match?match[0]:id,name)+'<div><b>'+esc(name)+'</b><p>'+esc(said)+'</p><button class="btn text" data-action="photo" data-value="'+id+'">See the photo</button></div></article>'}).join('')+'</div><h3>The family & friends</h3>'+gallery(cast.map(c=>'<button class="photo portrait" data-action="cast" data-value="'+c[0]+'">'+img(c[0],c[1])+'<strong>'+esc(c[1])+'</strong><small>'+esc(c[2])+'</small></button>'))+'<h3>Voice note covers</h3><p class="muted">No voice recordings are attached yet. These covers are for the future audio collection.</p>'+gallery(ids(8).map(i=>photo('VN'+i,'Voice note '+Number(i),'Audio pending')))
 }
 if(homeTab==='photos')return '<p class="muted">Balta’s saved photos. Open a snapshot to discover it in your collection. '+state.photos.length+' / 24 viewed.</p>'+gallery(ids(24).map(i=>photo('PH'+i,catalog['PH'+i],state.photos.includes('PH'+i)?'Viewed':'Camera roll')));
 return '<article class="kissbox">'+img(state.kisses>=100?'Kiss100':state.kisses%20===0?'PR01':'PH24','Balta smiling and flustered')+'<div><p class="eyebrow">La Besuquera</p><h3>That was for yesterday.</h3><p id="kiss-line">'+esc(kissBurst?'Wait. Was that nineteen or twenty?':'An affectionate attack, if welcome. Balta is notoriously bad at counting.')+'</p><span class="kiss-count" id="kiss-count">'+(state.kisses%20)+' / 20</span><div class="meter"><i id="kiss-meter" style="width:'+(state.kisses%20*5)+'%"></i></div><p class="muted" id="lifetime-kisses">'+state.kisses+' lifetime kisses · next milestones: 20, 50, 100</p><div class="buttons">'+button('One more kiss','kiss','','blue')+button('Not right now','pause-kiss','','outline')+'</div></div></article>'+ (state.kisses>=100?'<div class="panel center" style="margin-top:20px"><h3>One hundred kisses</h3>'+photo('Kiss100','The exclusive laughing portrait','Reward unlocked','art',true)+'</div>':'')
}
function renderHomeLife(){
 return header('Behind Closed Doors','Two homes. One ridiculous family.','Explore his little corner of Spain and the Miami house he has slowly turned into Paco’s kingdom.','WB03')+section('Come inside','', '<div class="tabs">'+[['explore','Explore his homes'],['family','Family & friends'],['photos','Camera roll'],['kiss','La Besuquera']].map(([id,label])=>'<button class="tab" data-action="home-tab" data-value="'+id+'" aria-pressed="'+(homeTab===id)+'">'+label+'</button>').join('')+'</div><div id="life-content">'+homeLifeContent()+'</div>')
}
function showRoom(id,title){
 if(!Object.hasOwn(roomNotes,id)&&!/^DS\d\d$/.test(id))return;
 if(!state.visits.includes(id)){state.visits.push(id);save()}
 const h=hide[id]; const marker=h?'<button class="shrimp '+(state.found.includes(id)?'found':'')+'" style="left:'+h[0]+'%;top:'+h[1]+'%" data-action="shrimp" data-value="'+id+'" aria-label="'+(state.found.includes(id)?'Shrimp already found':'Inspect the tiny shrimp')+'">'+img('UI13','Tiny sunglasses shrimp')+'</button>':'';
 dialog(title||catalog[id]||id,'<div class="room-frame">'+img(id,title||catalog[id])+marker+'</div><div class="pad"><p>'+esc(roomNotes[id]||catalog[id]||'')+'</p>'+(h?'<small class="muted">Look closely. Something might be hiding here.</small>':'')+'</div>');
}
function doShrimp(id,el){
 if(!Object.hasOwn(hide,id))return;if(state.found.includes(id)){toast('Don Gamba has already been found here.');return}
 state.found.push(id);save();el.classList.add('found');el.setAttribute('aria-label','Shrimp already found');toast('Don Gamba located! '+state.found.length+' / 12');
 if(state.found.length>=12)award('BD04');
}
function renderPaco(){
 const names=['His Majesty in residence','Breakfast sunglasses','The adoption rucksack','Rafa’s slipper','The butcher incident','The royal heated blanket','A fitting with the court tailor','The paw stamp','Admiral Don Francisco','Negotiating the luggage','Christmas tree nap','A referendum on the bow tie','Under-sofa operations','Duck in a shoe','Official royal approval'];
 return header('Paco’s Palace','Don Francisco Javier de la Santísima Trinidad','The true authority in the Heredia household. He has opinions, a heated blanket and excellent legal representation.','WB07')+section('His Majesty','', '<div class="split"><div class="paco-stage"><div class="tin">'+img('PA01','Paco in his burgundy dressing gown')+'</div></div><article class="panel"><h2 class="title">Paco, if you’re friends.</h2><p>Eleven-year-old fawn rescue Chihuahua, adopted in Madrid in 2019. Enjoys warm laundry, a faded rubber duck, his burgundy dressing gown and the best seat in every room.</p><p>Once the butcher forgot to acknowledge him. The commercial dispute lasted three days.</p><div class="quote">“My client has no comment on the engagement.”</div>'+button('Submit marriage application','paco-application','','gold')+'</article></div>')+section('The official royal gallery',state.paco.length+' of 15 royal appearances viewed.',gallery(ids(15).map((i,n)=>photo('PA'+i,names[n],state.paco.includes('PA'+i)?'Viewed':'Royal archive'))))
}
function pacoApplication(){
 dialog('His Majesty will review your case','<div class="center">'+img('PA08','Paco’s official paw stamp','letter-stationery')+'<p>His Majesty requires warm towels, respect for the rubber duck and the freedom to sit on whatever you are wearing.</p><div class="buttons" style="justify-content:center">'+button('Accept the royal terms','paco-decision','yes','gold')+button('I respectfully decline','paco-decision','no','outline')+'</div></div>')
}
function renderLetters(){
 return header('With All My Love','Christmas 2006 — 2026','Twenty envelopes. One old biscuit tin. A little boy who kept writing to the person he hoped to choose someday.','WB04')+section('Lola’s biscuit tin','The letters are optional story keepsakes, offered for the reader to explore. They do not decide your relationship with Balta.','<div class="letter-stage"><button class="tin" data-action="open-tin">'+img(tinOpened?'UI06':'UI05',tinOpened?'Open blue biscuit tin':'Closed blue biscuit tin')+'<span>'+(tinOpened?'Close the tin':'Lift the lid')+'</span></button></div><div class="letter-grid '+(!tinOpened?'hidden':'')+'" id="letter-grid">'+letters.map(l=>'<button class="envelope '+(state.letters.includes(l.id)?'read':'')+'" data-action="letter" data-value="'+l.id+'">'+img(l.id+'_Envelope','Envelope for Christmas '+l.year,'','letters')+'<strong>'+l.year+'</strong><small>Age '+l.age+'</small></button>').join('')+'<button class="envelope '+(state.draft?'read':'')+'" data-action="letter" data-value="LT21">'+img('LT21_Envelope','Unfinished envelope for Christmas 2026','','letters')+'<strong>2026</strong><small>Unfinished</small></button></div><p class="muted" id="letters-progress">'+state.letters.length+' / 20 written letters discovered</p>')
}
function showLetter(id){
 if(id==='LT21'){
  dialog('Christmas 2026 — An unwritten letter','<div class="letter-body" style="display:block"><p class="eyebrow">Letter twenty-one</p><h3 class="title" style="font-size:35px">This one is yours to imagine.</h3><p>There is no completed 2026 letter in the story. Write an optional keepsake inspired by your own play; it is not a canonical letter from Balta.</p><div class="field"><label for="letter-draft">Your private draft</label><textarea id="letter-draft" maxlength="2500" rows="7" placeholder="Christmas 2026…">'+esc(state.draft)+'</textarea></div>'+button('Save your keepsake','save-draft','','blue')+'</div>');return
 }
 const l=letters.find(x=>x.id===id);if(!l)return;
 if(!state.letters.includes(id)){state.letters.push(id);save();if(state.letters.length===20)award('BD09')}
 const idx=letters.indexOf(l);
 dialog('Christmas '+l.year+' · Age '+l.age,'<div class="letter-body"><div><p class="eyebrow">Letter '+String(idx+1).padStart(2,'0')+' · English rendering</p><div class="letter-paper">'+esc(l.transcript)+'</div>'+img(id+'_Paper','Original stationery from '+l.year,'letter-stationery','letters')+'</div><aside class="letter-keepsake">'+img(id+'_Item','Keepsake from '+l.year,'','letters')+'<p>'+esc(l.keepsake)+'</p></aside></div><div class="buttons" style="justify-content:space-between;margin-top:15px">'+(idx>0?button('← Previous letter','letter',letters[idx-1].id,'small outline'):'<span></span>')+button(idx===19?'The unfinished letter →':'Next letter →','letter',idx===19?'LT21':letters[idx+1].id,'small blue')+'</div>');
 if(page==='letters'){const x=document.querySelector('.envelope[data-value="'+id+'"]');x?.classList.add('read');$('#letters-progress').textContent=state.letters.length+' / 20 written letters discovered'}
}
const terms=[['privacy','No personal details or images shared without approval.'],['appearances','Only mutually agreed public appearances.'],['touch','No physical affection required for publicity.'],['rooms','Independent accommodation and personal space.'],['exit','Either party may end the arrangement without penalty.']];
function renderAgreement(){
 return header('The Agreement','1 December – 6 January · Optional','No kisses purchased. No relationship presumed. Just a very embarrassed musician and a conversation.','WB09')+section('A proposition, not a commitment','This is a fictional roleplay worksheet, not a legal contract. Nothing is sent to a real person.', '<div class="desk-stage"><form class="contract" id="agreement-form"><p class="eyebrow center">Confidential · Fictional roleplay</p><h2>Temporary engagement agreement</h2><p class="center">Baltasar “Balta” Heredia Ruiz & invited party</p><div class="field"><label for="contract-name">Your name (optional)</label><input id="contract-name" maxlength="70" value="'+esc(state.contract.name||state.name)+'" placeholder="Your name"></div><p class="field-title">Select the boundaries you want to include</p><div class="checks">'+terms.map(([id,label])=>'<label><input type="checkbox" name="boundary" value="'+id+'" '+(state.contract.terms.includes(id)?'checked':'')+'>'+esc(label)+'</label>').join('')+'</div><div class="field"><label for="contract-notes">Additional terms or counteroffer</label><textarea id="contract-notes" maxlength="1200" placeholder="What would make this arrangement work for you?">'+esc(state.contract.notes)+'</textarea></div><div class="ring-box">'+img('UI18','A ring-shaped crisp')+'<p>€450,000 engagement ring?<br><b>Balta’s counteroffer:</b> one ring-shaped crisp.</p></div><div class="sign">'+img('UI22','Balta’s shrimp signature','signature')+'<p id="contract-status">'+(state.contract.status==='accepted'?'Saved: agreement accepted in this fictional worksheet.':state.contract.status==='declined'?'Saved: agreement declined. Balta owes you a correction, not an argument.':'No decision has been made.')+'</p><div class="buttons">'+button('Save agreement','contract','accepted','blue')+button('Decline','contract','declined','outline')+button('Print / save PDF','print','','outline')+'</div></div></form></div>','print-area')
}
const nightNew=[['AD11','After Hours in Madrid'],['AD12','Backstage Reflection'],['AD13','Miami Morning'],['AD14','Midnight Swim'],['AD15','Andalusian Morning'],['AD16','Cádiz Pin-Up']];
const nightPortraitIds=[...nightNew.map(x=>x[0]),...ids(10).map(i=>'AD'+i)];
function renderNight(){
 if(!gateOpen)return header('After Dark','Adult gallery · 18+','A private corner of Balta’s Miami evening. No family or public achievements are displayed here.','WB08',true)+'<section class="night-body"><div class="wrap"><div class="gate"><h2>Adults only</h2><p>This gallery contains non-explicit, sensual portraits of an adult fictional character. Confirm you are 18 or older before continuing.</p><div class="buttons" style="justify-content:center">'+button('I am 18 or older','gate','yes','blue')+'<a class="btn outline" href="#home">Return to the invitation</a></div></div></div></section>';
 return header('After Dark','An evening in Miami','Curls, warm light and a very good reason to leave the television cameras outside.','WB08',true)+'<section class="night-body"><div class="wrap"><h2 class="title">Íntimo — After Hours</h2>'+gallery(nightNew.map(([id,title])=>photo(id,title,'','night',true)))+'<h2 class="title" style="margin-top:36px">Private gallery</h2>'+gallery(ids(10).map(i=>photo('AD'+i,'Balta · Private portrait '+Number(i),'','night',true)))+'<div class="center"> <button class="night-secret" data-action="fan" aria-label="Turn on the little electric fan">'+img('UI19','Decorative electric fan','','night')+'<span>Switch on the fan</span></button><div id="night-keepsakes" class="buttons" style="justify-content:center;margin:20px 0">'+(nightBadges.includes('BD06')?img('BD06','Night visitor keepsake','','night'):'')+(nightBadges.includes('BD08')?img('BD08','Fan keepsake','','night'):'')+'</div>'+button('Leave After Dark','leave-night','','outline')+'</div></div></section>'
}
function renderCollection(){
 const completed=state.badges.length;return '<div class="wrap section"><div class="section-title"><p class="eyebrow">Your story keepsakes</p><h1>The collection</h1><p>'+completed+' / '+Object.keys(badgeInfo).length+' public keepsakes unlocked. Progress is stored in this browser, not sent to a server.</p></div><div class="meter"><i style="width:'+(100*completed/Object.keys(badgeInfo).length)+'%"></i></div><div class="badge-grid">'+Object.entries(badgeInfo).map(([id,[name,description]])=>'<article class="badge-tile '+(!state.badges.includes(id)?'locked':'')+'">'+img(id,name)+'<h3>'+esc(name)+'</h3><small>'+esc(state.badges.includes(id)?'Unlocked':description)+'</small></article>').join('')+'</div><section class="section"><div class="section-title"><h2>Progress</h2></div><div class="split"><div class="panel"><p><b>Christmas letters:</b> '+state.letters.length+' / 20</p><p><b>Hidden shrimp:</b> '+state.found.length+' / 12</p><p><b>Camera roll:</b> '+state.photos.length+' / 24</p><p><b>Paco’s gallery:</b> '+state.paco.length+' / 15</p><p><b>Lifetime kisses:</b> '+state.kisses+'</p><div class="buttons"><a class="btn outline" href="#letters">Letters</a><a class="btn outline" href="#home-life">Explore rooms</a><a class="btn outline" href="#paco">Paco</a></div></div><div class="panel"><h3>Recovery code</h3><p class="muted">Copy a code to move your progress to another browser. It includes any saved name, letter draft and fictional agreement, so keep it private.</p><div class="buttons">'+button('Generate code','export','','blue')+button('Restore code','import','','outline')+'</div><p style="margin-top:20px">'+button('Reset public progress','reset','','small outline')+'</p></div></div></section></div>'
}
const renders={home:renderHome,headlines:renderHeadlines,music:renderMusic,valentina:renderValentina,'home-life':renderHomeLife,paco:renderPaco,letters:renderLetters,agreement:renderAgreement,night:renderNight,collection:renderCollection};
function render(p=page,scroll=false){page=Object.hasOwn(renders,p)?p:'home';main.querySelectorAll('audio,video').forEach(media=>media.pause());releaseSoundtrack();main.innerHTML=renders[page]();document.title=descriptions[page]+' | P.S. We’re Getting Married';document.querySelectorAll('[data-page]').forEach(a=>a.getAttribute('data-page')===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));updateCounter();if(scroll){window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true})}}
function navigate(p){closeDialog();if(location.hash==='#'+p){render(p,true)}else location.hash=p}
function updateLife(){const node=$('#life-content');if(node)node.innerHTML=homeLifeContent()}
function showPhoto(id,source='art',title=''){
 if(source==='night'&&!gateOpen)return;
 if(source==='night'&&!title)title=nightNew.find(x=>x[0]===id)?.[1]||'';
 if(source==='art'&&id==='Kiss100'&&state.kisses<100){toast('Reach one hundred kisses to reveal this portrait.');return}
 if(!/^(PH|PR|PA|DS|RM|WB|MU|VN|Tape|AD|Kiss)\w*$/.test(id))return;
 if(id.startsWith('PH')&&!state.photos.includes(id)){state.photos.push(id);save();if(['PH01','PH02'].includes(id))award('BD11');if(id==='PH05')award('BD13')}
 if(id.startsWith('PA')&&!state.paco.includes(id)){state.paco.push(id);save();if(state.paco.length===15)award('BD15')}
 const list=source==='night'?nightPortraitIds:id.startsWith('PH')?ids(24).map(i=>'PH'+i):id.startsWith('PA')?ids(15).map(i=>'PA'+i):[];
 const i=list.indexOf(id);currentPhoto={id,source};
 dialog(title||catalog[id]||id,'<img class="dialog-image" src="'+(source==='night'?nr(id):ar(id))+'" alt="'+esc(title||catalog[id]||'Balta portrait')+'"><p class="dialog-caption">'+esc(title||catalog[id]||'Private portrait')+'</p>'+(list.length?'<div class="buttons" style="justify-content:space-between">'+(i>0?'<button class="btn small outline" data-action="photo" data-value="'+list[i-1]+'" data-source="'+source+'">← Previous</button>':'<span></span>')+(i<list.length-1?'<button class="btn small outline" data-action="photo" data-value="'+list[i+1]+'" data-source="'+source+'">Next →</button>':'')+'</div>':''));
}
function phone(){
 const messages={
 home:'Hola. It’s Balta. From the plane. I made a joke on television and I owe you an apology. Can I call you?',
 headlines:'I have the full recording. I can get a correction out without using your name. I promise I will listen first.',
 music:'Javi has sent me a demo with a cupboard squeak in it. I’m going to be a very serious artist about this.',
 valentina:'Whatever you’re reading, I have witnesses. There were fourteen people there.',
 'home-life':'You’re allowed to look around. Just please ignore whatever Inés has put in the photo album.',
 paco:'He’s in a dressing gown. I gave him the little duck to keep him company. He cannot be trusted with the hotel minibar.',
 letters:'Oh. You found those. Take your time, cariño.',
 agreement:'The flowers are for the apology. They’re yours whatever you decide. No pressure, honestly.',
 collection:'You found Don Gamba? I’m so proud of him. He has clients now.',
 night:'If you need a minute, the quieter corner by the pool is yours.'
 };
 dialog('Messages · Balta','<div class="phone-chat"><div class="phone-message"><b>Balta Heredia</b><p>'+esc(messages[page]||messages.home)+'</p></div><div class="phone-message ours"><p>Read when you’re ready.</p></div></div><p class="muted">A fictional, contextual message; this is not a live chat or real messaging service.</p>')
}
function exportCode(){const code='BALTA1.'+btoa(unescape(encodeURIComponent(JSON.stringify(state))));dialog('Your recovery code','<p>Keep this code private. It includes your local keepsakes and optional personal entries.</p><textarea class="recovery" id="recover-code" readonly>'+esc(code)+'</textarea>'+button('Copy recovery code','copy-code','','blue'))}
function importCode(){dialog('Restore progress','<p>Paste your own recovery code. Restoring replaces progress on this device.</p><textarea class="recovery" id="restore-code" placeholder="BALTA1.…"></textarea>'+button('Restore','restore','','blue'))}
function applyRestore(){try{let code=$('#restore-code').value.trim();if(!code.startsWith('BALTA1.')||code.length>30000)throw Error();let data=JSON.parse(decodeURIComponent(escape(atob(code.slice(7)))));if(data.v!==1)throw Error();state=sanitize(data);save();closeDialog();render(page);toast('Progress restored.')}catch{toast('That recovery code could not be read. Check the complete code.')}} 
function updateContract(status){const form=$('#agreement-form');if(!form)return;state.contract={status,name:clean($('#contract-name').value,70),terms:[...form.querySelectorAll('input[name="boundary"]:checked')].map(x=>x.value),notes:cleanMultiline($('#contract-notes').value,1200)};if(state.contract.name)state.name=state.contract.name;save();$('#contract-status').textContent=status==='accepted'?'Saved: agreement accepted in this fictional worksheet. No real engagement is created.':'Saved: agreement declined. Balta will arrange a correction without bargaining.';toast('Your choice was saved locally.')}
function handleAction(el){
 const {action,value,source,title}=el.dataset;
 switch(action){
 case 'invite':invite();break;case 'unseal':unseal();break;case 'navigate':navigate(value);break;
 case 'bio':biography=value;render(page);if(value==='ines')award('BD07');break;
 case 'timeline':award('BD03');dialog('1 December · The full context','<div class="panel"><p>Balta is surprised by the viral clip on Nico’s studio monitor. Asked about dating, he jokes that they are practically married. The audience laughs. The repost removes the setup and the punchline is treated as fact.</p><p>The network drops a planned staged kiss with Valentina. Balta is briefly relieved, then realises he owes his fellow traveller an apology. Celia prepares a correction and asks what the person wants shared.</p><p>Any engagement arrangement is optional. Valentina deserves a direct refusal, regardless of the player’s choice.</p></div>');break;
 case 'campaign':award('BD12');dialog('Navidad Para Dos','<div class="panel">'+img('PH12','The infamous Christmas tree buffer','feature-pic')+'<p>The music is legitimate. The romantic creative brief — magazine profiles, a proposal-themed advertisement and a supposed midnight kiss — is negotiable. The duet can become a spectacular dance-off instead.</p><p>Balta and Valentina have never dated. He must stop postponing the honest answer.</p></div>');break;
 case 'home-tab':homeTab=value;if(value==='family')award('BD02');render(page);break;
 case 'map':roomType=value;render(page);break;
 case 'room':showRoom(value,title);break;
 case 'shrimp':doShrimp(value,el);break;
 case 'cast':{const c=cast.find(x=>x[0]===value);if(c)dialog(c[1],'<div class="profile">'+img(c[0],c[1])+'<article class="panel"><p class="eyebrow">'+esc(c[2])+'</p><p>'+esc(c[3])+'</p></article></div>');break}
 case 'photo':showPhoto(value,source,title);break;
 case 'paco-application':pacoApplication();break;
 case 'paco-decision':if(value==='yes'){award('BD05');body.innerHTML='<div class="center">'+img('PA15','Paco’s royal approval','letter-stationery')+'<h3>Approved by His Majesty.</h3><p>The duck remains non-negotiable.</p></div>'}else body.innerHTML='<div class="center">'+img('UI17','Official rejection seal','letter-stationery')+'<h3>Decision noted.</h3><p>His Majesty accepts your independence. He would still like a warm towel.</p></div>';break;
 case 'open-tin':tinOpened=!tinOpened;render(page);break;
 case 'letter':showLetter(value);break;
 case 'save-draft':state.draft=cleanMultiline($('#letter-draft').value,2500);save();if(state.draft){award('BD10');toast('Your unfinished letter is saved.')}else toast('Draft cleared.');closeDialog();render(page);break;
 case 'kiss':state.kisses++;kissBurst=state.kisses%20===0;save();if(state.kisses>=20)award('BD14');if(state.kisses===50)toast('Fifty lifetime kisses. Balta is losing all composure.');if(state.kisses===100)award('BD16');updateLife();if(kissBurst)toast('“Wait. Did I lose count?” Lifetime kisses: '+state.kisses);break;
 case 'pause-kiss':kissBurst=false;$('#kiss-line').textContent='“Of course, cariño. I’ll put the rest in my pocket for later.”';toast('La Besuquera is on pause.');break;
 case 'contract':updateContract(value);break;case 'print':window.print();break;
 case 'gate':gateOpen=true;try{sessionStorage.setItem('balta.night','yes')}catch{}nightAward('BD06','Night visitor');render(page);break;
 case 'leave-night':gateOpen=false;try{sessionStorage.removeItem('balta.night')}catch{}navigate('home');break;
 case 'fan':nightAward('BD08','The electric fan');toast('PREPARING THE FLOODGATES.');render(page);break;
 case 'export':exportCode();break;case 'import':importCode();break;case 'restore':applyRestore();break;
 case 'copy-code':{const input=$('#recover-code');input.select();if(navigator.clipboard?.writeText)navigator.clipboard.writeText(input.value).then(()=>toast('Recovery code copied.')).catch(()=>toast('Select and copy the code manually.'));else toast('Select and copy the code manually.');break}
 case 'reset':dialog('Reset public progress?','<p>This clears the saved name, draft, agreement, photos, letters, kisses, shrimp and public keepsakes in this browser. Export a recovery code first if you want to preserve them.</p><div class="buttons">'+button('Reset everything','reset-confirm','','blue')+button('Cancel','cancel','','outline')+'</div>');break;
 case 'reset-confirm':state=stateDefault();save();closeDialog();render(page);toast('Progress reset.');break;
 case 'cancel':closeDialog();break;
 }
}
document.addEventListener('play',e=>{if(e.target.matches('audio,video'))document.querySelectorAll('audio,video').forEach(m=>{if(m!==e.target)m.pause()})},true);
document.addEventListener('click',e=>{if(e.target.closest('#soundtrack-load')){loadSoundtrack();return}const go=e.target.closest('[data-go]');if(go){e.preventDefault();navigate(go.dataset.go);return}const el=e.target.closest('[data-action]');if(el){e.preventDefault();handleAction(el)}});
$('#phone-button').addEventListener('click',phone);
$('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView({block:'start'})});
window.addEventListener('hashchange',()=>render(location.hash.slice(1),true));
window.addEventListener('resize',()=>{if(page==='home-life'&&homeTab==='explore'&&$('#map-host')){const mode=window.matchMedia('(max-width:650px)').matches?'Mobile':'Wide';const cur=$('#map-host img')?.getAttribute('src');if(cur&&!cur.includes(mode))$('#map-host').innerHTML=placeMap()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='invite-name'){e.preventDefault();unseal()}});
render(location.hash.slice(1)||'home');
