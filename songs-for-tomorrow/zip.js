// Archive-backed artwork; extracted assets take precedence when available.
const root=new URL('../',import.meta.url), base=new URL('./assets/',import.meta.url);
const packs=[
'branding/ promo/01_ promo/02_ promo/03_ promo/04_ promo/05_',
'promo/06_ promo/07_ promo/08_ promo/09_ promo/10_ promo/11_ dreamscapes/01_ dreamscapes/02_',
'dreamscapes/03_ dreamscapes/04_ dreamscapes/05_ dreamscapes/06_ dreamscapes/07_ dreamscapes/08_ dreamscapes/09_ dreamscapes/10_ dreamscapes/11_ dreamscapes/12_ environments/after-dark',
'environments/bedroom environments/coastline environments/costa-family environments/island-map environments/recording-studio characters/costa-family characters/emi',
'characters/keo characters/malia opening/ gallery/01_ gallery/02_',
'gallery/03_ gallery/04_ gallery/05_ gallery/06_ gallery/07_ gallery/08_ after-dark-gallery/ phone/contacts/',
'phone/home phone/journal phone/messages phone/morning phone/wallpaper camera-roll/01- camera-roll/02- camera-roll/03- camera-roll/04-',
'camera-roll/05- camera-roll/06- music/album music/covers/ music/tracks/01- music/tracks/02- music/tracks/03-',
'music/tracks/04- music/tracks/05- music/tracks/06- collectibles/ stickers/'
].map(s=>s.split(' '));
const archives=new Map(), urls=new Map();
const extracted=fetch(new URL('branding/cover.png',base),{method:'HEAD'}).then(r=>r.ok&&(r.headers.get('content-type')||'').startsWith('image/')).catch(()=>false);
const read=(v,o)=>v.getUint32(o,true), short=(v,o)=>v.getUint16(o,true);
function parseEntries(buf){const v=new DataView(buf);let e=buf.byteLength-22;while(e>=Math.max(0,buf.byteLength-65557)&&read(v,e)!==0x06054b50)e--;if(e<0||read(v,e)!==0x06054b50)throw Error('Invalid ZIP directory');const count=short(v,e+10);let p=read(v,e+16);const entries=new Map(),td=new TextDecoder();for(let i=0;i<count;i++){if(read(v,p)!==0x02014b50)throw Error('Invalid ZIP entry');const n=short(v,p+28),x=short(v,p+30),c=short(v,p+32);const name=td.decode(new Uint8Array(buf,p+46,n));entries.set(name,{method:short(v,p+10),size:read(v,p+20),offset:read(v,p+42)});p+=46+n+x+c;}return {buf,entries};}
function archive(i){if(!archives.has(i)){const name='Emi_Website_Part_'+String(i+1).padStart(2,'0')+'.zip';archives.set(i,fetch(new URL(name,root)).then(r=>{if(!r.ok)throw Error('Artwork pack unavailable: '+name);return r.arrayBuffer()}).then(parseEntries).catch(e=>{archives.delete(i);throw e}));}return archives.get(i);}
async function get(path){if(await extracted)return new URL(path,base).href;const i=packs.findIndex(p=>p.some(x=>path.startsWith(x)));if(i<0)throw Error('Unknown artwork: '+path);const a=await archive(i),e=a.entries.get(path);if(!e)throw Error('Missing asset: '+path);const v=new DataView(a.buf),o=e.offset;if(read(v,o)!==0x04034b50)throw Error('Invalid local header');const p=o+30+short(v,o+26)+short(v,o+28);let data=new Uint8Array(a.buf,p,e.size);if(e.method===8){if(!globalThis.DecompressionStream)throw Error('Browser does not support ZIP decompression');data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();}else if(e.method!==0)throw Error('Unsupported ZIP compression');const mime=path.endsWith('.mp3')?'audio/mpeg':path.endsWith('.jpg')?'image/jpeg':'image/png';return URL.createObjectURL(new Blob([data],{type:mime}));}
export function asset(path){if(!urls.has(path))urls.set(path,get(path).catch(e=>{urls.delete(path);throw e}));return urls.get(path);}
