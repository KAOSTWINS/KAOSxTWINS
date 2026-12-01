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
const archives=new Map(),urls=new Map();
const staticPath=p=>/^(collectibles|stickers)\//.test(p)||p.endsWith('.mp3')?p:p.replace(/\.(png|jpg)$/i,'.webp');
const extracted=fetch(new URL('branding/cover.webp',base),{method:'HEAD'}).then(r=>r.ok&&(r.headers.get('content-type')||'').startsWith('image/')).catch(()=>false);
const read=(v,o)=>v.getUint32(o,true), short=(v,o)=>v.getUint16(o,true);
function findEnd(buf){const v=new DataView(buf);for(let e=buf.byteLength-22;e>=Math.max(0,buf.byteLength-65557);e--)if(read(v,e)===0x06054b50&&e+22+short(v,e+20)===buf.byteLength)return {count:short(v,e+10),size:read(v,e+12),offset:read(v,e+16)};throw Error('Invalid ZIP directory');}
function directory(buf,start,info){const v=new DataView(buf),entries=new Map(),td=new TextDecoder();let p=info.offset-start;for(let i=0;i<info.count;i++){if(read(v,p)!==0x02014b50)throw Error('Invalid ZIP entry');const n=short(v,p+28),x=short(v,p+30),c=short(v,p+32);entries.set(td.decode(new Uint8Array(buf,p+46,n)),{method:short(v,p+10),size:read(v,p+20),offset:read(v,p+42)});p+=46+n+x+c;}const order=[...entries.values()].sort((a,b)=>a.offset-b.offset);order.forEach((e,i)=>e.end=(order[i+1]?.offset??info.offset)-1);return entries;}
async function range(url,spec){const r=await fetch(url,{headers:{Range:'bytes='+spec}});if(!r.ok)throw Error('Artwork pack unavailable');const b=await r.arrayBuffer();return {buf:b,full:r.status!==206,start:r.status===206?Number((r.headers.get('content-range')||'').match(/bytes (\d+)-/)?.[1]??NaN):0};}
async function openPack(i){const url=new URL('Emi_Website_Part_'+String(i+1).padStart(2,'0')+'.zip',root);let tail=await range(url,'-65557');if(!tail.full&&!Number.isFinite(tail.start)){const r=await fetch(url);if(!r.ok)throw Error('Artwork pack unavailable');tail={buf:await r.arrayBuffer(),full:true,start:0};}const info=findEnd(tail.buf);let d=tail;if(info.offset<tail.start)d=await range(url,info.offset+'-'+(info.offset+info.size-1));if(d.full)d.start=0;return {url,full:tail.full?tail.buf:d.full?d.buf:null,entries:directory(d.buf,d.start,info)};}
function archive(i){if(!archives.has(i))archives.set(i,openPack(i).catch(e=>{archives.delete(i);throw e}));return archives.get(i)}
async function get(path){if(await extracted)return new URL(staticPath(path),base).href;const i=packs.findIndex(p=>p.some(x=>path.startsWith(x)));if(i<0)throw Error('Unknown artwork: '+path);const a=await archive(i),e=a.entries.get(path);if(!e)throw Error('Missing asset: '+path);let buf=a.full,offset=e.offset;if(!buf){const r=await range(a.url,e.offset+'-'+e.end);buf=r.buf;if(r.full)a.full=buf;else offset=0;}const v=new DataView(buf);if(read(v,offset)!==0x04034b50)throw Error('Invalid local header');const p=offset+30+short(v,offset+26)+short(v,offset+28);let data=new Uint8Array(buf,p,e.size);if(e.method===8){if(!globalThis.DecompressionStream)throw Error('Browser does not support ZIP decompression');data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();}else if(e.method!==0)throw Error('Unsupported ZIP compression');const mime=path.endsWith('.mp3')?'audio/mpeg':path.endsWith('.jpg')?'image/jpeg':'image/png';return URL.createObjectURL(new Blob([data],{type:mime}));}
export function asset(path){if(!urls.has(path))urls.set(path,get(path).catch(e=>{urls.delete(path);throw e}));return urls.get(path);}
