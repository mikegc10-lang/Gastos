/* Baraja + Flujo sin internet y con actualizaciones seguras en conexiones malas.
   1. La app abre siempre desde el caché: no espera a la red.
   2. version.json dice qué versión hay y qué archivos la forman.
   3. Si hay versión nueva, se baja archivo por archivo con reintentos. Lo ya bajado se guarda,
      así que si se corta la señal continúa donde se quedó.
   4. Solo cuando están todos los archivos se cambia de versión, de golpe. Nunca se mezclan. */
const META='baraja-meta', PRE='baraja-ver-', ESPERA='baraja-bajando-';
let actual=null, revisando=null;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function traer(url,seg){const c=new AbortController(),t=setTimeout(()=>c.abort(),seg*1000);
  try{const r=await fetch(url,{cache:'no-store',signal:c.signal});if(!r.ok)throw new Error(r.status);return r}finally{clearTimeout(t)}}
async function leeActual(){if(actual)return actual;const m=await caches.open(META),r=await m.match('actual');actual=r?await r.json():null;return actual}
async function avisa(msg){(await self.clients.matchAll({includeUncontrolled:true})).forEach(c=>c.postMessage(msg))}
async function revisa(){
  if(revisando)return revisando;
  revisando=(async()=>{
    let info=null;for(let i=0;i<3&&!info;i++){try{info=await (await traer('./version.json?'+Date.now(),10)).json()}catch(e){await espera(1500*(i+1))}}
    if(!info)return {estado:'sin-red'};
    const a=await leeActual();if(a&&a.v===info.v)return {estado:'al-dia',v:a.v};
    const tmp=await caches.open(ESPERA+info.v);let hechos=0;
    const cola=[...info.archivos];let fallo=false;
    const obrero=async()=>{while(cola.length&&!fallo){const f=cola.shift();
      if(await tmp.match(f)){hechos++;continue}
      let ok=false;
      for(let i=0;i<4&&!ok;i++){try{const r=await traer(f+'?v='+encodeURIComponent(info.v),25);await tmp.put(f,r);ok=true}catch(e){await espera(1500*(i+1))}}
      if(!ok){fallo=true;break}
      hechos++;avisa({tipo:'progreso',v:info.v,hechos,total:info.archivos.length})}};
    await Promise.all([obrero(),obrero(),obrero()]);
    if(fallo){avisa({tipo:'progreso',v:info.v,hechos,total:info.archivos.length,pausa:true});return {estado:'incompleto'}}
    /* todo completo: se copia a su caché definitivo y se marca como actual */
    const fin=await caches.open(PRE+info.v);
    for(const f of info.archivos)await fin.put(f,await tmp.match(f));
    await (await caches.open(META)).put('actual',new Response(JSON.stringify({v:info.v,f:Date.now()})));
    actual={v:info.v};
    for(const k of await caches.keys())if((k.startsWith(PRE)&&k!==PRE+info.v)||k.startsWith(ESPERA)||/^(baraja-v\d|flujo-)/.test(k))await caches.delete(k);
    const nueva=!!a;avisa({tipo:'lista',v:info.v,nueva});return {estado:'lista',v:info.v}
  })().finally(()=>{revisando=null});
  return revisando}
/* el service worker nuevo no toma el control hasta tener una versión completa; si falla, el anterior sigue y se reintenta */
self.addEventListener('install',e=>{e.waitUntil(revisa().then(r=>{if(!['lista','al-dia'].includes(r.estado))throw new Error(r.estado);return self.skipWaiting()}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{
  if(e.data==='revisa')e.waitUntil(revisa().then(r=>e.source&&e.source.postMessage({tipo:'revision',...r})).catch(()=>{}));
  if(e.data==='version')e.waitUntil(leeActual().then(a=>e.source&&e.source.postMessage({tipo:'version',v:a&&a.v})))});
const ruta=u=>{let p=u.pathname.slice(new URL(self.registration.scope).pathname.length);if(p===''||p.endsWith('/'))p+='index.html';return './'+p};
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||u.pathname.endsWith('/version.json'))return;
  e.respondWith((async()=>{
    const a=await leeActual();
    if(a){const c=await caches.open(PRE+a.v),g=await c.match(ruta(u));if(g)return g}
    try{return await fetch(e.request)}catch(x){
      if(a&&e.request.mode==='navigate'){const c=await caches.open(PRE+a.v);return (await c.match(u.pathname.includes('/flujo')?'./flujo/index.html':'./index.html'))||Response.error()}
      return Response.error()}})())});
