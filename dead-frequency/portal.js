import {makeSecondShift} from './second-shift.js';

const byId = id => document.getElementById(id);
const html = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const storageKey = 'kaostwins.blackglass.album.v1';
const savingPreference = storageKey + '.saving';
const view = byId('view');
const main = byId('content');
const data = await getJSON('data.json?v=20261209-v8').catch(() => null);
// Dreamscapes arrive as static WebP assets; never display broken cards while deployment catches up.
if (data) {
  await Promise.all(data.scenes.filter(scene => scene.dreamscape).map(async scene => {
    try {
      const response = await fetch('assets/public/' + scene.dreamscape + '.webp', {method:'HEAD',cache:'no-cache',signal:AbortSignal.timeout(5000)});
      if (response.ok && (response.headers.get('content-type') || '').includes('image/')) {
        scene.art = scene.dreamscape;
      }
    } catch { /* The opening brief stays usable without the optional artwork. */ }
  }));
  for (const scene of data.scenes) {
    if (scene.dreamscape && scene.art === scene.dreamscape && !data.gallery.some(record => record.id === scene.art)) {
      data.gallery.push({id:scene.art,title:scene.title,category:'Scenes',alt:scene.alt});
    }
  }
}

async function getJSON(path) {
  const response = await fetch(path, {cache:'no-cache'});
  if (!response.ok) throw new Error('The file could not be reached.');
  return response.json();
}

function storedProgress() {
  try {
    const record = JSON.parse(localStorage.getItem(storageKey));
    const enabled = localStorage.getItem(savingPreference) !== 'off';
    return record?.enabled && record.earned && typeof record.earned === 'object'
      ? { enabled, earned: record.earned, shift: readShift(record) } : { enabled, earned: {}, shift: newShift() };
  } catch {
    return { enabled: false, earned: {}, shift: newShift() };
  }
}

const { newShift, readShift, shiftPage, shiftAction } =
  makeSecondShift({ byId, heading, image, button, persist, render, getProgress: () => progress });
const progress = storedProgress();
let restricted = null;
let showSpoilers = false;
let adultConfirmed = false;
let filter = {};
let selectedLocation = 'four';
let toastTimer;
let routeVersion = 0;
let draft = null;
const collectibleArt = {"bloom":"assets/cards/public/bloom-512.webp","crew-ivo":"assets/cards/public/crew-ivo-512.webp","crew-niall":"assets/cards/public/crew-niall-512.webp","crew-tavi":"assets/cards/public/crew-tavi-512.webp","crew-teo":"assets/cards/public/crew-teo-512.webp","crystal":"assets/cards/public/crystal-512.webp","daisy":"assets/cards/public/daisy-512.webp","jam":"assets/cards/public/jam-512.webp","keys":"assets/cards/public/keys-512.webp","letter":"assets/cards/public/letter-512.webp","mug":"assets/cards/public/mug-512.webp","notebook":"assets/cards/public/notebook-512.webp","princess":"assets/cards/public/princess-512.webp","route":"assets/cards/public/route-512.webp","species-bellmoth":"assets/cards/public/species-bellmoth-512.webp","species-bramblebum":"assets/cards/public/species-bramblebum-512.webp","species-bristlehart":"assets/cards/public/species-bristlehart-512.webp","species-cairnwalker":"assets/cards/public/species-cairnwalker-512.webp","species-glassjaw":"assets/cards/public/species-glassjaw-512.webp","species-hushwolf":"assets/cards/public/species-hushwolf-512.webp","species-puddlewhelp":"assets/cards/public/species-puddlewhelp-512.webp","species-ravel":"assets/cards/public/species-ravel-512.webp","species-ribbonback":"assets/cards/public/species-ribbonback-512.webp","species-threadling":"assets/cards/public/species-threadling-512.webp","spoon":"assets/cards/public/spoon-512.webp","verdict":"assets/cards/public/verdict-512.webp","nursery":"assets/cards/restricted/nursery-512.webp","signal":"assets/cards/restricted/signal-512.webp","species-borrowed":"assets/cards/restricted/species-borrowed-512.webp","species-echohide":"assets/cards/restricted/species-echohide-512.webp","species-mother":"assets/cards/restricted/species-mother-512.webp","species-saints":"assets/cards/restricted/species-saints-512.webp"};
const artifactCards = [
  ['keys','Keys to Four','Station items','Common','Check in on the induction page.','The teeth are polished smooth.','lookout'],
  ['mug','Anchor’s coffee mug','Station items','Common','Inspect the mug in Anchor’s profile.','Heavy enamel. Too many refills.',''],
  ['notebook','Moth’s field notebook','Station items','Common','Open the notebook in Moth’s profile.','The tea ring is recent. The ink mostly isn’t.',''],
  ['route','Biscuit’s route token','Station items','Common','Inspect the dispatch slip at Basecamp.','The truck gets priority over all theoretical detours.','delivery'],
  ['spoon','Kevin’s teaspoon','Field artifacts','Rare','Follow the cutlery clue in the Fieldwatch bulletin.','A minor asset recovery. A major diplomatic incident.','threadling'],
  ['jam','Tavi’s strawberry jam','Field artifacts','Common','Open the supply crate during induction.','The good jar. Return it clean.','jam-delivery'],
  ['daisy','Pressed daisy','Field artifacts','Common','Look at Postman’s ID in his profile.','The corners of the card are worn soft.',''],
  ['princess','Princess sighting tag','Field artifacts','Rare','Read the Bristlehart entry and tag the sighting.','BH-04. A forked tine and a scarred flank.','bristlehart'],
  ['letter','Recovered letter','Field artifacts','Rare','Inspect the envelope in the Alder’s Reach record.','The address is legible. The delivery date is not.',''],
  ['crystal','Broken radio crystal','Field artifacts','Rare','Inspect the spare in the station radio drawer.','It rattles even when the drawer is shut.','radio'],
  ['bloom','Bellmoth Bloom','Special events','Rare','Read the Bellmoth entry and note the bloom.','All along the ridge, the lights went down.','bellmoth'],
  ['nursery','Midnight Nursery','Special events','Anomalous','Inspect the Nursery on the restricted map.','A light stayed on in the treatment room.','',true],
  ['verdict','Custody Verdict','Special events','Rare','Read the result in The Custody Battle scene.','Seven little defendants. Zero remorse.','threadling'],
  ['signal','Fifth Signal','Special events','Anomalous','Open the disputed tower file in the Restricted Archive.','The same tone came from the wrong direction.','',true]
].map(([id,title,set,rarity,rule,flavour,art,spoiler]) => ({id,title,set,rarity,rule,flavour,art,spoiler}));

function catalogue() {
  const people = data.crew.map(person => ({
    id: 'crew-' + person.id, title: person.call, set: 'Personnel', rarity: 'Common',
    rule: 'Open ' + person.name + '’s personnel profile.', flavour: person.full + ' · ' + person.job, art: person.id
  }));
  const species = [...data.species, ...(showSpoilers ? restricted?.species ?? [] : [])].map(entry => ({
    id: 'species-' + entry.id, title: entry.name, set: 'Field guide', rarity: entry.risk.startsWith('IV') ? 'Anomalous' : entry.risk === 'I' ? 'Common' : 'Rare',
    rule: 'Read the ' + entry.name + ' entry.', flavour: entry.sighting, art: entry.art
  }));
  return [...people, ...species, ...artifactCards.filter(card => !card.spoiler || showSpoilers)];
}

function persist() {
  if (!progress.enabled) return true;
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
    return true;
  } catch {
    progress.enabled = false;
    announce('Device storage is unavailable. This session still tracks your discoveries.');
    return false;
  }
}

function announce(message) {
  clearTimeout(toastTimer);
  byId('toast').textContent = message;
  toastTimer = setTimeout(() => { byId('toast').textContent = ''; }, 4500);
}

function earn(id) {
  const card = catalogue().find(item => item.id === id);
  if (!card || Object.hasOwn(progress.earned, id)) return;
  progress.earned[id] = new Date().toISOString();
  if (persist()) announce('Added to collection · ' + card.title);
  updateCount();
}

function updateCount() {
  const total = catalogue().filter(card => Object.hasOwn(progress.earned, card.id)).length;
  byId('card-count').textContent = total;
  return total;
}

const imagePath = name => html('assets/public/' + name + '.webp');
function image(name, alt, key = 'detail-art') {
  return name ? '<img class="' + key + '" src="' + imagePath(name) + '" alt="' + html(alt) + '" loading="lazy" decoding="async">' : '';
}

function heading(label, title, description) {
  return '<header class="page-head"><p class="kicker">' + html(label) + '</p><h1>' + html(title) + '</h1>'
    + (description ? '<p>' + html(description) + '</p>' : '') + '</header>';
}

function button(label, action, value = '', style = 'outline') {
  return '<button class="button ' + style + '" type="button" data-action="' + action + '" data-value="' + html(value) + '">' + html(label) + '</button>';
}

function earnButton(id, label) {
  return Object.hasOwn(progress.earned, id)
    ? '<span class="badge" role="status">Collected</span>'
    : button(label, 'earn', id);
}

function back(route, label) {
  return '<a class="back text-link" href="#' + route + '">‹ ' + label + '</a>';
}

function crewTiles() {
  return data.crew.map(person => '<a class="crew-card" href="#personnel/' + person.id + '">'
    + image(person.id, person.name + ' at Blackglass', '') + '<div><small>' + html(person.call) + '</small><b>' + html(person.name) + '</b></div></a>').join('');
}

function personnel(id) {
  const person = data.crew.find(person => person.id === id);
  if (!person) return heading('Staff directory', 'On the frequency.', 'Four people keep the reserve running. Open a profile for their assignment, habits and a sample transmission or note.') + '<div class="crew-grid">' + crewTiles() + '</div>';

  earn('crew-' + person.id);
  const link = { teo: 'mug', ivo: 'notebook', tavi: 'daisy' }[person.id];
  return back('personnel','All personnel') + '<article class="detail detail-grid portrait">'
    + '<figure>' + image(person.id, person.name + ' in the reserve') + '<figcaption class="caption">' + html(person.job) + '</figcaption></figure>'
    + '<div><p class="kicker">' + html(person.job) + '</p><h1>' + html(person.name) + ' <em>“' + html(person.call) + '”</em></h1><p class="lead">' + html(person.full) + '</p>'
    + '<ul class="notes"><li>' + html(person.stats) + '</li><li>On staff since ' + html(person.joined) + '</li></ul>'
    + '<p>' + html(person.bio) + '</p><blockquote>“' + html(person.voice) + '”<small>' + html(person.medium) + '</small></blockquote>'
    + '<p>' + html(person.off) + '</p><div class="actions">'
    + (link ? earnButton(link, person.item) : '<a class="button outline" href="#fieldwatch">' + html(person.item) + '</a>')
    + (person.id === 'tavi' ? '<a class="button outline" href="#map/base">Find Basecamp</a>' : '') + '</div></div></article>';
}

function induction() {
  return heading('Station 04 · New personnel', 'First check-in.', 'The key packet is on the counter. You’re officially on the channel when you log your arrival.')
    + '<div class="detail-grid"><figure>' + image('interior', 'Warm Station 04 living quarters with a radio desk') + '<figcaption class="caption">The west-facing windows catch the last of the light.</figcaption></figure>'
    + '<div class="panel"><h2>Station 04 handover</h2><p>Log weather on the board. Keep the binoculars dry. Call Anchor if you need a second set of ears.</p><div class="actions">'
    + earnButton('keys','Check in and take the keys') + earnButton('jam','Open the supply crate') + earnButton('crystal','Inspect the radio drawer')
    + '</div><blockquote>“Make yourself at home, Four. We’ll be here when you need us.”<small>Anchor · Channel 01</small></blockquote>'
    + '<div class="actions"><a class="button outline" href="#second-shift">Start the second shift</a>'
    + (data.botUrl ? '<a class="button primary" href="' + html(data.botUrl) + '">Apply for Station 04</a>' : '') + '</div></div></div>';
}

function availableLocations() {
  return [...data.locations, ...(showSpoilers ? restricted?.locations ?? [] : [])];
}

function locationMarkup(place) {
  let extra = '';
  if (place.id === 'base') extra = '<div class="actions">' + earnButton('route','Inspect the dispatch slip') + '</div>';
  if (place.id === 'alder') extra = '<div class="actions">' + earnButton('letter','Inspect an undelivered envelope') + '</div>';
  if (place.id === 'nursery') extra = '<div class="actions">' + earnButton('nursery','Read the overnight entry') + '</div>';
  if (place.id === 'three' && !Object.hasOwn(progress.earned, 'spoon')) {
    extra = '<details class="island"><summary>Search the outside balcony</summary><p>A shallow scrape leads under a loose, dry board. Two pieces of shiny metal are in view.</p><div class="actions">'
      + button('Check the washer','spoon','washer') + button('Check the teaspoon','spoon','spoon') + '</div></details>';
  }
  return '<p class="eyebrow">' + html(place.status) + '</p><h2>' + html(place.name) + '</h2>'
    + image(place.art, place.name + ' in winter') + '<p>' + html(place.detail) + '</p><p><strong>Route</strong> · ' + html(place.route) + '</p>' + extra;
}

function mapPage(id) {
  const places = availableLocations();
  selectedLocation = places.some(p => p.id === id) ? id : places.some(p => p.id === selectedLocation) ? selectedLocation : 'four';
  const selected = places.find(p => p.id === selectedLocation);
  return heading('Operations · Trail chart', 'The reserve.', 'Four lookout stations ring a deep gorge. Choose a map pin or use the location list to check distances, conditions and landmarks.')
    + '<div class="map-layout"><section aria-label="Interactive reserve map"><div class="map-canvas">'
    + places.map(p => '<button type="button" class="map-pin ' + p.kind + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="' + html(p.name) + '" aria-pressed="' + (p.id === selectedLocation) + '" data-action="location" data-value="' + p.id + '">' + html(p.pin) + '</button>').join('')
    + '</div><p class="map-legend">Ochre squares · Lookouts &nbsp; Circles · Landmarks &nbsp; × · Closed crossing</p>'
    + '<label class="map-select">Location list <select id="map-select">' + places.map(p => '<option value="' + p.id + '"' + (p.id === selectedLocation ? ' selected' : '') + '>' + html(p.name) + '</option>').join('') + '</select></label>'
    + '<details><summary>Read routes as text</summary><ul>' + places.map(p => '<li><strong>' + html(p.name) + '</strong> · ' + html(p.status) + '. ' + html(p.route) + '</li>').join('') + '</ul></details>'
    + '<a class="text-link" href="#restricted">' + (showSpoilers ? 'Review archive settings' : 'Restricted map settings') + '</a></section>'
    + '<section class="panel" aria-live="polite" id="map-detail">' + locationMarkup(selected) + '</section></div>';
}

function selectLocation(id) {
  const place = availableLocations().find(p => p.id === id);
  if (!place) return;
  selectedLocation = id;
  history.replaceState(null, '', '#map/' + id);
  view.querySelectorAll('.map-pin').forEach(pin => pin.setAttribute('aria-pressed', String(pin.dataset.value === id)));
  byId('map-select').value = id;
  byId('map-detail').innerHTML = locationMarkup(place);
}

function filters(name, options) {
  return '<div class="toolbar" aria-label="Filter results">' + options.map(option => '<button class="button outline" type="button" data-action="filter" data-value="' + html(option) + '" data-filter="' + name + '" aria-pressed="' + ((filter[name] ?? 'All') === option) + '">' + html(option) + '</button>').join('') + '</div>';
}

function speciesList() {
  return [...data.species, ...(showSpoilers ? restricted?.species ?? [] : [])];
}

function guide(id) {
  const species = speciesList();
  const entry = species.find(record => record.id === id);
  if (entry) {
    earn('species-' + entry.id);
    return back('guide','Field guide') + '<article class="detail detail-grid"><div>'
      + (image(entry.art, entry.name + ' field reference') || '<div class="field-empty">FIELD NOTES</div>')
      + '<p class="caption">' + html(entry.habitat) + '</p></div>'
      + '<div class="panel"><p class="kicker">Risk class ' + html(entry.risk) + '</p><h1>' + html(entry.name) + '</h1><p>' + html(entry.behavior) + '</p>'
      + '<h2>Encounter notes</h2><p>' + html(entry.encounter) + '</p><h2>Recorded sighting</h2><p>' + html(entry.sighting) + '</p>'
      + '<div class="actions">' + (id === 'bristlehart' ? earnButton('princess','Tag Princess’s sighting') : '')
      + (id === 'bellmoth' ? earnButton('bloom','Record the bloom') : '') + '</div></div></article>';
  }
  const options = ['All','I','II','III', ...(showSpoilers ? ['IV'] : [])];
  const rows = species.filter(x => !filter.guide || filter.guide === 'All' || x.risk.split(' ')[0] === filter.guide);
  return heading('Biosurvey · Species index', 'Life in the gorge.', 'Learn what lives here, what it does, and how much space to give it.')
    + filters('guide',options) + '<div class="grid">' + rows.map(entry => '<article class="tile">'
    + (image(entry.art, entry.name + ' field reference', '') || '<div class="field-empty">OBSERVATION RECORD</div>')
    + '<div class="tile-body"><span class="badge">Class ' + html(entry.risk) + '</span><h2>' + html(entry.name) + '</h2><p>' + html(entry.habitat) + '</p>'
    + '<a class="button outline" href="#guide/' + entry.id + '">Read field notes</a></div></article>').join('') + '</div>'
    + (showSpoilers ? '' : '<p class="island"><a class="text-link" href="#restricted">Change spoiler settings to include Class IV</a>.</p>');
}

function scenesPage(id) {
  const scenes = [...data.scenes, ...(showSpoilers ? restricted?.scenes ?? [] : [])];
  const scene = scenes.find(x => x.id === id);
  if (scene) {
    return back('scenes','Scene archive') + '<article class="detail detail-grid"><div>'
      + (image(scene.art, 'Blackglass artwork for ' + scene.title) || '<div class="field-empty">OPENING BRIEF</div>') + '</div>'
      + '<div class="panel"><p class="kicker">' + html(scene.mood) + '</p><h1>' + html(scene.title) + '</h1><p>' + html(scene.cast) + '</p><p class="lead">' + html(scene.hook) + '</p>'
      + (id === 'custody' ? '<div class="actions">' + earnButton('verdict','Read the custody verdict') + '</div>' : '')
      + (data.botUrl ? '<div class="actions"><a class="button primary" href="' + html(scene.url || data.botUrl) + '">' + (scene.url ? 'Play this scene' : 'Open bot on Dreamjourney') + '</a></div>' : '') + '</div></article>';
  }
  const options = ['All', ...new Set(scenes.map(record => record.mood))];
  const rows = scenes.filter(x => !filter.scenes || filter.scenes === 'All' || x.mood === filter.scenes);
  return heading('Story openings', 'The Scene Archive.', 'New: The Things That Stay. Meet an independent-form mimic, join an unidentified frequency, or explore the original openings. Each takes you into Blackglass from a different angle.')
    + filters('scenes',options) + '<div class="grid">' + rows.map(scene => '<article class="tile">'
      + (image(scene.art, 'Blackglass artwork for ' + scene.title, '') || '<div class="field-empty">OPENING BRIEF</div>')
      + '<div class="tile-body"><span class="badge">' + html(scene.mood) + '</span><h2>' + html(scene.title) + '</h2><p>' + html(scene.hook) + '</p>'
      + '<a class="button outline" href="#scenes/' + scene.id + '">Open brief</a></div></article>').join('') + '</div>'
      + (showSpoilers ? '' : '<p class="island"><a class="text-link" href="#restricted">Three more openings are in the Restricted Archive</a>.</p>');
}

const alertColors = {green:'#a8caac',amber:'#e5bd80',orange:'#f4a272',red:'#ffa4a0',black:'#e1bac9',white:'#f4f1ed'};
const alertNames = {green:'Normal',amber:'Unusual wildlife',orange:'Dangerous conditions',red:'Confirmed anomaly',black:'Station emergency',white:'Unauthenticated broadcast'};
function fieldwatch() {
  const all = [...data.notices, ...(showSpoilers ? restricted?.notices ?? [] : [])];
  const items = all.filter(x => !filter.fieldwatch || filter.fieldwatch === 'All' || x.level === filter.fieldwatch.toLowerCase());
  const options = ['All','Green','Amber','Orange','White', ...(showSpoilers ? ['Red','Black'] : [])];
  return heading('Fieldwatch · Dispatch', 'On the wire.', 'Fictional bulletins from Blackglass’s opening shift. Times are local to the reserve.')
    + '<a class="text-link" href="#second-shift">Play the 02:13 delivery report</a>'
    + filters('fieldwatch',options) + '<div class="detail-grid"><div class="notice-list">'
    + items.map(x => '<article class="notice" style="--alert:' + alertColors[x.level] + '"><p class="eyebrow">' + html(x.level.toUpperCase()) + ' · ' + html(alertNames[x.level]) + '</p>'
      + '<h3>' + html(x.title) + '</h3><time>' + html(x.date) + '</time> · ' + html(x.sender)
      + '<p>' + html(x.body) + '</p>' + (x.title === 'Cutlery inventory update' ? '<p><a class="text-link" href="#map/three">Find the balcony at Station 03</a></p>' : '') + '</article>').join('')
    + '</div><section class="panel"><div class="basecamp-strip"><img src="assets/brand/fieldwatch.svg" width="52" height="52" alt=""><h2>Draft a sighting</h2></div>'
    + '<p>Prepare a fictional report and download it for creator review.</p><form id="sighting" class="form-grid island">'
    + '<label>Report type <select name="type"><option>Wildlife sighting</option><option>Fan log</option><option>Creature name</option></select></label>'
    + '<label>Location <select name="location">' + data.locations.map(x => '<option>' + html(x.name) + '</option>').join('') + '</select></label>'
    + '<label>Observation <textarea name="observation" maxlength="600" placeholder="What did you see?" required>' + html(draft?.observation || '') + '</textarea></label>'
    + '<div class="actions"><button class="button primary" type="submit">Export draft</button></div><p class="caption" id="draft-status" role="status"></p></form></section></div>';
}

const rewards = [
  ['First check-in',['keys']],
  ['Cutlery recovery',['spoon']],
  ['Naturalist',['species-threadling','species-bellmoth','species-bramblebum','species-puddlewhelp']],
  ['Full crew',['crew-teo','crew-ivo','crew-niall','crew-tavi']],
  ['Signal lost',['signal'],true]
];

function acquisitionRoute(id) {
  if (id.startsWith('crew-')) return '#personnel/' + id.slice(5);
  if (id.startsWith('species-')) return '#guide/' + id.slice(8);
  return ({keys:'#induction',mug:'#personnel/teo',notebook:'#personnel/ivo',route:'#map/base',spoon:'#map/three',jam:'#induction',daisy:'#personnel/tavi',princess:'#guide/bristlehart',letter:'#map/alder',crystal:'#induction',bloom:'#guide/bellmoth',nursery:'#map/nursery',verdict:'#scenes/custody',signal:'#restricted/fifth'})[id] || '#fieldwatch';
}

function album() {
  const cards = catalogue();
  const earned = updateCount();
  const sets = ['All', ...new Set(cards.map(x => x.set))];
  const rows = cards.filter(x => !filter.album || filter.album === 'All' || x.set === filter.album);
  const activeRewards = rewards.filter(([, , spoiler]) => !spoiler || showSpoilers);
  return heading('Keeper’s log', 'Field collection.', 'Explore Blackglass to earn illustrated cards. Select a locked card’s clue to go directly to its discovery location.')
    + '<div class="actions"><a class="button primary" href="#induction">Start collecting at Station 04</a><a class="button outline" href="#personnel">Meet the crew</a><a class="button outline" href="#guide">Discover wildlife</a></div>'
    + '<p class="island"><a class="text-link" href="#second-shift/log">Second shift field stamps · ' + progress.shift.stamps.length + ' of 3</a></p>'
    + '<section class="panel"><p><strong>' + earned + ' of ' + cards.length + '</strong> visible cards collected</p>'
    + '<progress class="progress" aria-label="Collection progress" value="' + earned + '" max="' + cards.length + '"></progress>'
    + '<div class="rewards">' + activeRewards.map(([title,ids]) => '<span class="badge">' + (ids.every(id => Object.hasOwn(progress.earned,id)) ? '✓ ' : '○ ') + html(title) + '</span>').join('')
    + '</div><div class="actions">' + button(progress.enabled ? 'Turn off device saving' : 'Save progress on this device','persist')
    + button('Export visible progress','export') + button('Reset collection','reset') + '</div><p class="caption">'
    + (progress.enabled ? 'Progress is saved automatically in this browser. No account needed.' : 'Progress lasts for this session. Enable device saving to keep it across visits.') + '</p>'
    + (showSpoilers ? '<p class="caption">All 32 cards are visible.</p>' : '<p class="caption">26 public cards · 6 additional cards in the <a class="text-link" href="#restricted">Restricted Archive</a>.</p>') + '</section>'
    + filters('album',sets) + '<div class="grid album-grid">' + rows.map(card => {
      const when = progress.earned[card.id];
      const unlocked = Object.hasOwn(progress.earned, card.id);
      const rarity = card.rarity.toLowerCase();
      return '<article class="card-face ' + rarity + (unlocked ? '' : ' locked') + '"><p class="eyebrow">' + html(card.set) + ' · ' + html(card.rarity) + '</p>'
        + (unlocked && collectibleArt[card.id] ? '<img class="collectible-art" src="' + html(collectibleArt[card.id]) + '" alt="' + html(card.title + ' collectible card') + '" loading="lazy" decoding="async">' : '<div class="field-empty" aria-hidden="true">' + (unlocked ? '✦' : '◇') + '</div>')
        + '<div><h3>' + html(card.title) + '</h3><p>' + html(unlocked ? card.flavour : card.rule) + '</p><small>'
        + (unlocked ? 'Collected · ' + html(new Date(when).toLocaleDateString()) : 'Locked') + '</small>'
        + (!unlocked ? '<div class="actions"><a class="button outline" href="' + html(acquisitionRoute(card.id)) + '">Follow clue ↗</a></div>' : '')
        + '</div></article>';
    }).join('') + '</div>';
}

function restrictedPage(id) {
  if (!showSpoilers) {
    return heading('Access control', 'Restricted Archive.', 'The files inside reveal late-story events, identities and places. Opening them also enables the restricted map, field guide and scene records for this visit.')
      + '<div class="panel"><h2>Read the story spoilers?</h2><div class="actions">' + button('Reveal restricted files','spoilers','on','primary')
      + '<a class="button outline" href="#home">Return to recruitment</a></div><p id="archive-status" role="status"></p></div>';
  }
  const file = restricted.files.find(record => record.id === id);
  if (file) {
    if (id === 'fifth') earn('signal');
    return back('restricted','Back to archive') + '<article class="detail panel"><p class="kicker">Restricted · Extract</p><h1>' + html(file.title) + '</h1><p>' + html(file.body) + '</p></article>';
  }
  return heading('Vesper Directorate · Restricted', 'Discovery through isolation.', 'Recovered records and witness accounts. Compare timestamps and provenance before drawing conclusions.')
    + '<div class="detail-grid"><div class="archive-list">' + restricted.files.map(x => '<article class="notice"><h3><a href="#restricted/' + x.id + '">' + html(x.title) + '</a></h3></article>').join('')
    + '</div><section class="panel"><img class="seal" src="assets/brand/vesper-mark.svg" alt="A mountain split by a red fissure"><div class="actions">'
    + '<a class="button outline" href="#map">Open map layers</a><a class="button outline" href="#guide">Read Class IV guide</a>'
    + button('Hide spoilers','spoilers','off') + '</div></section></div>';
}

const afterDarkIndex = [];
// Known-good gallery manifest: protects the expansion from a stale Pages/CDN response.
const afterDarkRelease = [{"id":"teo","title":"Anchor after hours","alt":"Teo unwinds in his station with his rescue jacket open"},{"id":"ivo","title":"Moth at the piano","alt":"Ivo in an open linen shirt at the piano in Station 02"},{"id":"niall","title":"Ruckus off the clock","alt":"Niall relaxes in the warm red light of his lookout"},{"id":"tavi","title":"Postman between runs","alt":"Tavi sits back in his own softly lit quarters"},{"id":"tavi-reading","title":"An hour between deliveries","alt":"Tavi reading a paperback in lounge shorts in his Basecamp quarters"},{"id":"teo-twilight-washroom","title":"Teo · Twilight washroom","alt":"Teo, Twilight washroom in his off-duty quarters at Blackglass"},{"id":"ivo-reading-by-snowlight","title":"Ivo · Reading by snowlight","alt":"Ivo, Reading by snowlight in his off-duty quarters at Blackglass"},{"id":"niall-guitar-on-the-sofa","title":"Niall · Guitar on the sofa","alt":"Niall, Guitar on the sofa in his off-duty quarters at Blackglass"},{"id":"tavi-workshop-coffee","title":"Tavi · Workshop coffee","alt":"Tavi, Workshop coffee in his off-duty quarters at Blackglass"},{"id":"teo-midnight-blue-at-the-lookout","title":"Teo · Midnight blue","alt":"Teo, Midnight blue in his off-duty quarters at Blackglass"},{"id":"ivo-blue-hour-at-station-02","title":"Ivo · Blue hour","alt":"Ivo, Blue hour in his off-duty quarters at Blackglass"},{"id":"niall-laughing-after-a-workout","title":"Niall · After a workout","alt":"Niall, After a workout in his off-duty quarters at Blackglass"},{"id":"tavi-winter-sunrise","title":"Tavi · Winter sunrise","alt":"Tavi, Winter sunrise in his off-duty quarters at Blackglass"},{"id":"teo-indigo-winter-at-station-01","title":"Teo · Indigo winter","alt":"Teo, Indigo winter in his off-duty quarters at Blackglass"},{"id":"ivo-winter-light-by-the-bookcase","title":"Ivo · Winter light","alt":"Ivo, Winter light in his off-duty quarters at Blackglass"},{"id":"niall-crooked-grin-by-the-radio","title":"Niall · Crooked grin","alt":"Niall, Crooked grin in his off-duty quarters at Blackglass"},{"id":"tavi-basecamp-flannel","title":"Tavi · Basecamp flannel","alt":"Tavi, Basecamp flannel in his off-duty quarters at Blackglass"},{"id":"teo-moka-pot-morning","title":"Teo · Morning coffee","alt":"Teo, Morning coffee in his off-duty quarters at Blackglass"},{"id":"ivo-watering-ferns","title":"Ivo · Watering the ferns","alt":"Ivo, Watering the ferns in his off-duty quarters at Blackglass"},{"id":"teo-quiet-winter-rest","title":"Teo · Quiet winter rest","alt":"Teo, Quiet winter rest in his off-duty quarters at Blackglass"},{"id":"niall-winter-cabin-radio-rest","title":"Niall · Radio rest","alt":"Niall, Radio rest in his off-duty quarters at Blackglass"},{"id":"tavi-sleepy-basecamp-dawn","title":"Tavi · Sleepy dawn","alt":"Tavi, Sleepy dawn in his off-duty quarters at Blackglass"},{"id":"ivo-amber-bedside-corrected","title":"Ivo · Amber bedside","alt":"Ivo, Amber bedside in his off-duty quarters at Blackglass"}];
const originalAfterDarkIds = new Set(["teo","ivo","niall","tavi","tavi-reading"]);
async function loadAfterDark() {
  let remote = [];
  try {
    const response = await fetch('after-dark.json?v=20261207-23', {cache:'no-store'});
    if (response.ok) {
      const value = await response.json();
      if (Array.isArray(value)) remote = value.filter(x => x && typeof x.id === 'string' && /^[a-z0-9-]+$/.test(x.id) && typeof x.title === 'string');
    }
  } catch { /* Use the verified release manifest if the network is unavailable. */ }
  const merged = new Map(afterDarkRelease.map(x => [x.id,x]));
  for (const record of remote) merged.set(record.id,record);
  return [...merged.values()].sort((a,b) => Number(originalAfterDarkIds.has(a.id)) - Number(originalAfterDarkIds.has(b.id)));
}
function mediaTile(record, folder, index) {
  const path = 'assets/' + folder + '/' + record.id + '.webp';
  return '<article class="tile"><button class="media-button" type="button" data-action="lightbox" data-value="' + index
    + '" data-folder="' + folder + '" aria-label="Enlarge ' + html(record.title) + '"><img src="' + html(path) + '" alt="' + html(record.alt)
    + '" loading="lazy" decoding="async"></button><div class="tile-body"><h3>' + html(record.title) + '</h3></div></article>';
}

const restrictedGallery = [
  {id:'echohide',title:'Echohide',category:'Class IV',alt:'Echohide field reference'},
  {id:'borrowed',title:'Borrowed Men',category:'Class IV',alt:'Borrowed Man field reference'},
  {id:'saints',title:'Hollow Saints',category:'Class IV',alt:'Hollow Saints field reference'},
  {id:'mother',title:'Mother Below',category:'Class IV',alt:'Mother Below field reference'},
  {id:'wearing',title:'Something Wearing Teo',category:'Restricted scenes',alt:'Artwork for Something Wearing Teo'},
  {id:'scene-lacuna',title:'Project LACUNA',category:'Restricted scenes',alt:'Artwork for Project LACUNA'},
  {id:'scene-fifth',title:'The Fifth Tower',category:'Restricted scenes',alt:'Artwork for The Fifth Tower'}
];
function galleryRecords() {
  return [...data.gallery.map(record => ({...record,folder:'public'})),
    ...restrictedGallery.filter(record => record.category === 'Class IV' || showSpoilers).map(record => ({...record,folder:'restricted'}))];
}
function gallery() {
  const records = galleryRecords();
  const groups = ['All', ...new Set(records.map(x => x.category))];
  if (!groups.includes(filter.gallery)) filter.gallery = 'All';
  const matches = records.filter(record => filter.gallery === 'All' || record.category === filter.gallery);
  return heading('From the reserve', 'The gallery.', 'Meet the crew, explore wildlife records, and discover scenes from the reserve. Class IV photographs are visible; classified story records remain optional.')
    + '<div class="actions"><a class="button primary" href="#after-dark">After Dark · 18+ gallery ↗</a><a class="button outline" href="#guide">Open bestiary ↗</a>'
    + (showSpoilers ? button('Hide restricted artwork','spoilers','off') : button('Reveal 3 classified scene illustrations · story spoilers','spoilers','on')) + '</div>'
    + '<p id="archive-status" role="status"></p><p class="caption">' + matches.length + ' of ' + records.length + ' illustrations · ' + (showSpoilers ? 'Includes Class IV creatures and restricted scenes.' : 'Public illustrations and Class IV photographs. 3 classified scene illustrations available with spoilers enabled.') + '</p>'
    + filters('gallery',groups) + '<div class="grid">' + records.map((record,index) => filter.gallery === 'All' || record.category === filter.gallery
      ? mediaTile(record,record.folder,index) : '').join('') + '</div>';
}

function afterDark() {
  if (!adultConfirmed) {
    return heading('Off duty · 18+', 'After Dark.', 'An opt-in gallery of the adult crew off duty. Confirm you’re at least 18 to enter.')
      + '<div class="actions">' + button('I’m 18 or older','adult','on','primary') + '<a class="button outline" href="#gallery">Back to the public gallery</a></div>'
      + '<p id="adult-status" role="status"></p>';
  }
  return heading('Off duty · 18+', 'After Dark.', 'A little time away from the radio.')
    + '<div class="toolbar">' + button('Leave After Dark','adult','off') + '<span class="caption">' + afterDarkIndex.length + ' off-duty portraits · New additions first</span></div>'
    + '<div class="grid">' + afterDarkIndex.map((record,index) => mediaTile(record,'after-dark',index)).join('') + '</div>';
}

function downloads() {
  const options = [
    ['assets/public/reserve-chart.svg','Reserve trail chart','SVG'],
    ['assets/brand/bes-mark.svg','Blackglass crest','SVG'],
    ['assets/brand/bes-stacked-2048.png','Blackglass stacked crest','PNG'],
    ['assets/brand/fieldwatch.svg','Fieldwatch unit badge','SVG'],
    ['assets/public/star-heist.webp','KAOSTWINS star heist','WebP']
  ];
  return heading('Take Blackglass with you', 'Downloads.', 'Use these files personally and keep the KAOSTWINS credit where practical.')
    + '<div class="archive-list">' + options.map(([path,title,type]) => '<article class="notice"><p class="eyebrow">' + type + '</p><h3><a href="' + path + '" download>' + html(title) + '</a></h3></article>').join('') + '</div>'
    + '<section class="island"><div class="section-head"><h2>Discord stickers</h2></div><div class="grid">'
    + [['kevin-teaspoon','Kevin’s teaspoon'],['bellmoth-bloom','Bellmoth Bloom']].map(([id,title]) => {
      const png = 'assets/stickers/df-sticker-' + id + '.png';
      return '<article class="tile sticker"><img src="' + png + '" loading="lazy" width="320" height="320" alt="' + html(title) + ' sticker"><div class="tile-body"><h3>'
        + html(title) + '</h3><a class="button outline" href="' + png + '" download>Download PNG</a></div></article>';
    }).join('') + '</div></section>';
}

function exportFile(name, content) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(content,null,2) + '\n'], {type:'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const views = {personnel,induction,'second-shift':shiftPage,map:mapPage,guide,scenes:scenesPage,fieldwatch,album,gallery,downloads,restricted:restrictedPage,'after-dark':afterDark};
function currentRoute() {
  const [route,id] = location.hash.slice(1).split('/');
  return [Object.hasOwn(views,route) ? route : 'home', id];
}

function render({moveFocus = false} = {}) {
  const [route,id] = currentRoute();
  const home = route === 'home';
  byId('home-view').hidden = !home;
  view.hidden = home;
  view.innerHTML = home ? '' : views[route](id);
  document.querySelectorAll('.site-nav a').forEach(a => {
    if (a.hash === '#' + route) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  updateCount();
  if (moveFocus) {
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

function updateAction(node,value) {
  const collected = document.createElement('span');
  collected.className = 'badge';
  collected.setAttribute('role','status');
  collected.setAttribute('tabindex','-1');
  collected.textContent = value;
  node.replaceWith(collected);
  collected.focus({preventScroll:true});
}

async function changeGate(action,on,trigger) {
  if (!on) {
    if (action === 'spoilers') {
      showSpoilers = false;
      filter = {};
      if (currentRoute()[0] !== 'gallery') location.hash = 'restricted';
      render();
    } else {
      adultConfirmed = false;
      afterDarkIndex.length = 0;
      byId('lightbox-art').removeAttribute('src');
      location.hash = 'gallery';
    }
    return;
  }

  const now = routeVersion;
  trigger.disabled = true;
  try {
    if (action === 'spoilers') {
      const records = await getJSON('restricted.json?v=20261209-v8');
      if (now !== routeVersion) return;
      restricted = records;
      showSpoilers = true;
    } else {
      const records = await loadAfterDark();
      if (now !== routeVersion) return;
      if (!Array.isArray(records) || records.length === 0) throw new Error('Gallery index unavailable.');
      afterDarkIndex.splice(0, afterDarkIndex.length, ...records);
      adultConfirmed = true;
    }
    render({moveFocus:true});
  } catch {
    const status = byId(action === 'spoilers' ? 'archive-status' : 'adult-status');
    if (status) status.textContent = 'The file could not be opened. Please try again.';
    trigger.disabled = false;
  }
}

function launchLightbox(folder,index) {
  if (folder === 'after-dark' && !adultConfirmed) return;
  const records = folder === 'after-dark' ? afterDarkIndex : galleryRecords();
  const record = records[Number(index)];
  if (!record || (folder !== 'after-dark' && record.folder !== folder)) return;
  if (folder === 'restricted' && record.category !== 'Class IV' && !showSpoilers) return;
  byId('lightbox-title').textContent = record.title;
  byId('lightbox-art').alt = record.alt;
  byId('lightbox-art').src = 'assets/' + folder + '/' + record.id + '.webp';
  byId('lightbox').showModal();
}

function toggleMenu(open) {
  byId('navigation').classList.toggle('open',open);
  byId('menu-button').setAttribute('aria-expanded',String(open));
}

if (data) {
  byId('home-crew').innerHTML = crewTiles();
  if (data.botUrl) {
    byId('apply').href = data.botUrl;
    byId('apply').textContent = 'Play on Dreamjourney';
  }
  byId('menu-button').addEventListener('click', () => toggleMenu(!byId('navigation').classList.contains('open')));
  byId('navigation').addEventListener('click', event => {
    if (event.target.closest('a')) toggleMenu(false);
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#content') return;
    routeVersion += 1;
    toggleMenu(false);
    render({moveFocus:true});
  });
  view.addEventListener('change', event => {
    if (event.target.id === 'map-select') selectLocation(event.target.value);
  });
  view.addEventListener('submit', event => {
    if (event.target.id !== 'sighting') return;
    event.preventDefault();
    draft = Object.fromEntries(new FormData(event.target));
    draft.observation = draft.observation.trim();
    if (!draft.observation) {
      byId('draft-status').textContent = 'Add a brief observation before you export.';
      return;
    }
    exportFile('blackglass-sighting-draft.json',{...draft,status:'draft'});
    byId('draft-status').textContent = 'Draft exported for creator review.';
  });
  view.addEventListener('click', event => {
    const node = event.target.closest('button[data-action]');
    if (!node) return;
    const {action,value,filter:name,folder} = node.dataset;
    switch (action) {
      case 'shift-find':
      case 'shift-end':
      case 'shift-replay': shiftAction(action,value); break;
      case 'location': selectLocation(value); break;
      case 'filter':
        filter[name] = value;
        render();
        [...view.querySelectorAll('[data-filter]')].find(item => item.dataset.value === value)?.focus({preventScroll:true});
        break;
      case 'earn': earn(value); updateAction(node,'Collected'); break;
      case 'spoon':
        if (value === 'spoon') {
          earn('spoon');
          const puzzle = node.closest('details');
          puzzle.querySelector('summary').textContent = 'Teaspoon recovered';
          puzzle.querySelector('.actions').remove();
          puzzle.querySelector('summary').focus();
        } else announce('Just a washer. The teaspoon is still under the board.');
        break;
      case 'persist':
        progress.enabled = !progress.enabled;
        try { localStorage.setItem(savingPreference, progress.enabled ? 'on' : 'off'); } catch { /* Storage is unavailable. */ }
        if (progress.enabled) {
          if (persist()) announce('Progress will be saved on this device.');
        } else {
          try { localStorage.removeItem(storageKey); } catch { /* Storage is unavailable. */ }
          announce('Device saving is off. This session still tracks discoveries.');
        }
        render();
        view.querySelector('[data-action="persist"]').focus();
        break;
      case 'export':
        exportFile('blackglass-collection.json', {
          version:1, shiftStamps:[...progress.shift.stamps], cards:catalogue().filter(card => Object.hasOwn(progress.earned,card.id)).map(card => ({id:card.id,earnedAt:progress.earned[card.id]}))
        }); break;
      case 'reset':
        if (window.confirm('Reset all cards collected on this device?')) {
          progress.earned = {};
          persist();
          render();
          view.querySelector('[data-action="reset"]').focus();
          announce('Collection reset.');
        }
        break;
      case 'spoilers':
      case 'adult': void changeGate(action,value === 'on',node); break;
      case 'lightbox': launchLightbox(folder,value); break;
    }
  });
  byId('lightbox').addEventListener('close', () => byId('lightbox-art').removeAttribute('src'));
  render();
} else {
  const fallback = document.createElement('p');
  fallback.className = 'shell static';
  fallback.textContent = 'The portal records could not be loaded. Use the static field index in the footer.';
  main.append(fallback);
}
