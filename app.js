(() => {
'use strict';
const LLAVE='baraja-aprender-v1', $=s=>document.querySelector(s), app=$('#app');
const C=Object.fromEntries(CARTAS.map((c,i)=>[c.id,Object.assign(c,{num:i+1})]));
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const azar=a=>a[Math.random()*a.length|0];
const base=()=>({v:1,hechas:{},notas:{},enlaces:[],misiones:{},obras:{},gym:{},hist:{},actual:null,tiempo:15});
let S=base();
try{const g=JSON.parse(localStorage.getItem(LLAVE));if(g&&g.v)S=Object.assign(base(),g);if(!S.hist)S.hist={}}catch(e){}
let avisado=false;
const guarda=()=>{try{localStorage.setItem(LLAVE,JSON.stringify(S))}catch(e){if(!avisado){avisado=true;toast('Tu navegador no está guardando el avance')}}};
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('si');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('si'),2600)};
const col=p=>`--c:${RUTAS[p].c};--t:${RUTAS[p].t}`;
const ico=(id,e='')=>`<svg class="ic" viewBox="0 0 100 100" aria-hidden="true" ${e}>${ICONOS[id]}</svg>`;
const carta=(id,acc='abrir',cl='')=>{const c=C[id];return `<button class="carta ${cl} ${S.hechas[id]?'hecha':''}" style="${col(c.p)}" data-a="${acc}" data-v="${id}" aria-label="Carta ${c.num}, ${c.n}, ${RUTAS[c.p].n}${S.hechas[id]?', vista':''}"><span class="d"><span class="num">${c.num}</span>${ico(id)}</span><span class="nm">${c.n}</span></button>`};
const vistas=()=>CARTAS.filter(c=>S.hechas[c.id]);
const nota=id=>S.notas[id]||(S.notas[id]={paso:0});
const aporte=p=>S.enlaces.filter(e=>C[e.a].p!==C[e.b].p&&(C[e.b].p===p||(!e.o&&C[e.a].p===p))).length;

/* ── sistema colaborativo: una ruta guía, otra acompaña ── */
function sugerida(){
  if(S.actual&&!S.hechas[S.actual]&&nota(S.actual).paso>0)return C[S.actual];
  const libres=CARTAS.filter(c=>!S.hechas[c.id]);if(!libres.length)return null;
  const e=Math.min(...libres.map(c=>c.e)), ult=Object.entries(S.hechas).sort((a,b)=>a[1].t-b[1].t).pop();
  const up=ult&&C[ult[0]].p;
  const cuenta=p=>vistas().filter(c=>c.p===p).length*1+aporte(p)*.25+(p===up?.5:0);
  return libres.filter(c=>c.e===e).sort((a,b)=>cuenta(a.p)-cuenta(b.p)||(a.num-b.num))[0];
}
/* ── vistas principales ── */
let vista='hoy', filtro='a', par=null, limpiar=()=>{};
const NAV=[['hoy','Hoy','<path d="M6 3h9l4 4v14H6zM10 11h5M10 15h5"/>'],['baraja','Baraja','<path d="M9 4h11v15H9zM9 7l-5 2 4 12 4-1"/>'],['mesa','Mesa','<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="8" r="2.5"/><circle cx="11" cy="19" r="2.5"/><path d="M7.500 6.400l9 1.200M6 8.500l4 8M17.700 10.200l-5.200 6.800"/>'],['gym','Agilidad','<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>'],['yo','Cuaderno','<path d="M5 3h14v18H5zM9 3v18M12 8h4M12 12h4"/>']];
function pinta(h,{lec=false}={}){limpiar();limpiar=()=>{};document.body.classList.toggle('lec',lec);app.innerHTML=h;
  $('#nav').innerHTML=NAV.map(n=>`<button data-a="ir" data-v="${n[0]}" ${vista===n[0]?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${n[2]}</svg>${n[1]}</button>`).join('')}
function ir(v){vista=v;({hoy:vHoy,baraja:vBaraja,mesa:vMesa,gym:vGym,yo:vYo})[v]();scrollTo(0,0)}

function vHoy(){
  const c=sugerida(), n=vistas().length, min=S.tiempo;
  const botones=[5,15,30].map(m=>`<button class="tab" style="--c:#F3F6F1;--t:#14201D" data-a="tiempo" data-v="${m}" aria-pressed="${m===min}">${m} min</button>`).join('');
  let h=`<div class="pila gr"><div class="pila"><h1>${n?'¿Cuánto tiempo tienes?':'Cuarenta cartas para pensar 2027'}</h1>${n?'':'<p class="sv">Arte, humanidad, rap, negocios y vínculos. Cada carta trae una idea, un reto y un pleito. ¿Cuánto tiempo tienes hoy?</p>'}<div class="fila">${botones}</div></div>`;
  if(min!==5&&c){const b=C[c.b[0]], sigue=nota(c.id).paso>0;
    h+=`<section class="mano">${carta(c.id)}<div class="pila"><p class="sv">${RUTAS[c.p].n} guía hoy</p><h2>${c.q}</h2></div></section>
    <button class="b a" data-a="abrir" data-v="${c.id}">${sigue?'Seguir donde me quedé':'Voltear la carta'}</button>
    <section class="zona fila" style="flex-wrap:nowrap;gap:16px">${carta(b.id,'abrir','min')}<div><h3>${RUTAS[b.p].n} acompaña</h3><p class="sv ch" style="margin-top:6px">Al final unes las dos cartas. Así avanzas en dos temas con una sola lección.</p></div></section>
    <button class="lk sv" data-a="ir" data-v="baraja">Prefiero elegir otra carta</button>`}
  else if(min!==5)h+=`<section class="zona pila"><h2>Viste las cuarenta</h2><p>Lo que sigue ya no está en la app: está en la mesa, uniendo cartas, y en tus obras.</p><button class="b" data-a="ir" data-v="mesa">Ir a la mesa</button></section>`;
  if(min!==15){
    if(n>=2){h+=`<section class="zona pila"><h2>Reencuentro</h2><p>Dos cartas que ya viste, con una pregunta que no habías contestado.</p><button class="b" data-a="azarPar">Repartir dos cartas</button></section>`}
    h+=`<section class="zona pila"><h2>${min===5?'Un reto corto':'Para rematar'}</h2><p>Un minuto y medio para pensar rápido.</p><button class="b ${n>=2?'s':''}" data-a="juegoAzar">Jugar</button></section>`}
  h+=`</div>`;pinta(h)}

function vBaraja(){
  const f=filtro, r=RUTAS[f], l=CARTAS.filter(c=>c.p===f);
  pinta(`<div class="pila gr"><h1>La baraja</h1><div class="tabs">${Object.entries(RUTAS).map(([k,v])=>`<button class="tab" style="${col(k)}" data-a="filtro" data-v="${k}" aria-pressed="${k===f}">${v.n}</button>`).join('')}</div>
  ${ETAPAS.map((e,i)=>`<section class="pila"><div><h2>${e.n}</h2><p class="sv ch">${e.f}</p></div><div class="reja">${l.filter(c=>c.e===i).map(c=>`<div>${carta(c.id)}<p>${c.k}</p></div>`).join('')}</div></section>`).join('')}</div>`)}

/* mapa circular de conexiones */
function mapa(){
  const R=150,pos={};CARTAS.forEach((c,i)=>{const g=Object.keys(RUTAS).indexOf(c.p),k=i%8,a=(g*72+6+k*8.6-90)*Math.PI/180;pos[c.id]=[180+R*Math.cos(a),180+R*Math.sin(a)]});
  const lin=S.enlaces.map(e=>{const a=pos[e.a],b=pos[e.b];return `<path d="M${a.map(x=>x.toFixed(1))}Q180 180 ${b.map(x=>x.toFixed(1))}" fill="none" stroke="${RUTAS[C[e.a].p].c}" stroke-width="2.500"/>`}).join('');
  return `<svg class="mapa" viewBox="0 0 360 360" role="img" aria-label="Mapa con ${S.enlaces.length} conexiones entre cartas">${lin}${CARTAS.map(c=>{const p=pos[c.id],v=S.hechas[c.id];return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${v?9:5}" fill="${v?RUTAS[c.p].c:'#0C3B33'}" stroke="${RUTAS[c.p].c}" stroke-width="2.500"/>`}).join('')}${S.enlaces.length?'':'<text x="180" y="176" text-anchor="middle" fill="#A9CBBF" font-size="15">Cada vez que unas</text><text x="180" y="197" text-anchor="middle" fill="#A9CBBF" font-size="15">dos cartas sale una línea</text>'}</svg>`}
function vMesa(){
  const v=vistas();
  let h=`<div class="pila gr"><div><h1>La mesa</h1><p class="sv" style="margin-top:8px">Aquí no se repasa. Se juntan ideas que no se conocían.</p></div>`;
  if(par){const [a,b,q]=par;h+=`<section class="pila"><div class="duo">${carta(a,'cambia')}${carta(b,'cambia')}</div><h2 style="text-align:center">${q}</h2><textarea id="tx" aria-label="Tu respuesta" placeholder="Una o dos frases bastan"></textarea><div class="fila"><button class="b" data-a="unir" style="flex:1">Unir estas cartas</button><button class="b s" data-a="azarPar">Otras</button></div></section>`}
  else if(v.length>=2)h+=`<button class="b a" data-a="azarPar">Repartir dos cartas</button>`;
  else h+=`<section class="zona pila"><p>Necesitas dos cartas vistas para jugar aquí. ${v.length?'Te falta una.':'Empieza por la de hoy.'}</p><button class="b" data-a="ir" data-v="hoy">Ver la carta de hoy</button></section>`;
  h+=`<section>${mapa()}<div class="fila ch" style="justify-content:center;gap:6px 16px;margin-top:10px">${Object.values(RUTAS).map(r=>`<span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="${r.c}"/></svg> ${r.n}</span>`).join('')}</div></section>`;
  if(S.enlaces.length)h+=`<section class="pila"><h2>Tus conexiones</h2>${S.enlaces.slice().reverse().map(e=>`<div class="nota"><b>${C[e.a].n} + ${C[e.b].n}</b>\n${esc(e.t)}</div>`).join('')}</section>`;
  pinta(h+'</div>')}
function repartir(){
  const v=vistas();if(v.length<2){par=null;return}
  let mejor=null;for(let i=0;i<24;i++){const [a,b]=mezcla(v);const p=(a.p!==b.p?2:0)+(S.enlaces.some(e=>[e.a,e.b].includes(a.id)&&[e.a,e.b].includes(b.id))?0:1);if(!mejor||p>mejor.p)mejor={a,b,p}}
  par=[mejor.a.id,mejor.b.id,azar(RELACIONES)(mejor.a.n,mejor.b.n)]}

/* ── lección ── */
const PASOS=['Postura','Ideas','Reto','Dos lentes','Puente','Cierre'];
let L=null,rsel=0;
const FORMATO={cla:'Clasifica',ord:'Ordena',esc:'Escena',crono:'Contrarreloj',beat:'Con ritmo',calc:'Simulador',marco:'Composición',par:'Une pares',intr:'El intruso',det:'Detective',tabu:'Palabras prohibidas',est:'Calcula'};
function abrir(id,paso){rsel=0;L=id;S.actual=id;const n=nota(id);if(paso!=null)n.paso=paso;else if(S.hechas[id])n.paso=0;guarda();vLec()}
function vLec(){
  const c=C[L],n=nota(L),p=n.paso,r=RUTAS[c.p];let h='';
  const ta=(k,et,ph='',cl='')=>`<div><label class="et" for="t_${k}">${et}</label><textarea id="t_${k}" class="${cl}" data-k="${k}" placeholder="${ph}">${esc(n[k])}</textarea></div>`;
  if(p===0)h=`<div class="mano" style="grid-template-columns:1fr 1.15fr">${carta(L,'nada')}<h1 style="font-size:26px">${c.q}</h1></div><p class="sv">Responde antes de leer. Al final vas a ver si sigues pensando igual.</p>${c.op.map((o,i)=>`<button class="op" data-a="pos" data-v="${i}" aria-pressed="${n.pos===i}">${o}</button>`).join('')}`;
  if(p===1)h=`<h1>${c.k}</h1>${c.i.map(x=>`<section class="idea"><h3>${x[0]}</h3><p>${x[1]}</p></section>`).join('')}<div class="dato"><b>Dato curioso.</b> ${c.d}</div>`;
  if(p===2){const g=rsel?EXTRA[L].g:c.g;h=`<div class="fila">${[c.g,EXTRA[L].g].map((x,i)=>`<button class="tab osc" data-a="cual" data-v="${i}" aria-pressed="${i===rsel}">${FORMATO[x.t]}</button>`).join('')}</div><h1 style="font-size:25px">${g.p}</h1><div id="reto" class="pila"></div><p class="sv ch">Con un reto basta. El otro es por si quieres más.</p>`};
  if(p===3)h=`<h1>Dos lentes</h1><p>Las dos tienen algo de razón. ¿Cuál te cuesta más rebatir?</p>${c.l.map((x,i)=>`<button class="lente" data-a="lente" data-v="${i}" aria-pressed="${n.lente===i}">${x}</button>`).join('')}${n.lente!=null?`<div class="entra">${ta('critica','Ahora busca su punto débil','¿Qué da por hecho? ¿A quién deja fuera? ¿En qué caso falla?')}${btnRetro('critica')}</div>`:''}`;
  if(p===4){const b=C[c.b[0]];h=`<h1>Puente</h1><div class="duo">${carta(L,'nada')}${carta(b.id,'nada')}</div><p style="font-size:19px">${c.b[1]}</p>${ta('puente','Tu conexión','Una frase basta')}${btnRetro('puente')}${S.hechas[b.id]?'':`<p class="sv ch">Aún no ves «${b.n}». Mejor: contesta con lo que traes y compara cuando llegues a ella.</p>`}`}
  if(p===5)h=`<h1>${c.q}</h1><p>Esta fue la pregunta del inicio. Dijiste: <b>${n.pos!=null?c.op[n.pos]:'nada todavía'}</b>. ¿Y ahora?</p><div class="fila">${['Sigo igual','Cambié','Se complicó'].map((o,i)=>`<button class="op" style="flex:1;min-width:30%;text-align:center;padding:12px 8px;width:auto" data-a="fin" data-v="${i}" aria-pressed="${n.fin===i}">${o}</button>`).join('')}</div>
    ${ta('cierre',c.c,'Esta respuesta es solo para ti')}${btnRetro('cierre')}
    <section class="dato"><b>Misión fuera de la pantalla.</b> ${c.m}</section>
    <section class="idea"><h3>Para seguir</h3><p>${c.r}</p></section>
    <section class="idea pila" style="gap:8px"><h3>Con alguien más</h3><button class="op" data-a="compartir">Mandarle esta pregunta a alguien</button><a class="op" href="https://claude.ai/new" target="_blank" rel="noopener" data-a="debatir" style="text-decoration:none">Copiar todo y abrir Claude para debatirlo</a></section>`;
  if(p>0&&p<5)h=`<aside class="recu"><b>${c.q}</b><span>${n.pos!=null?'Al inicio dijiste: '+c.op[n.pos]:'Todavía no tomas postura.'}</span></aside>`+h;
  pinta(`<header class="cab" style="${col(c.p)}"><div><button class="x" data-a="cerrar" aria-label="Guardar y salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="pasos">${PASOS.map((x,i)=>`<button data-a="paso" data-v="${i}" class="${i<=p?'v':''}" aria-label="${x}" ${i===p?'aria-current="step"':''}><i></i></button>`).join('')}</div></div></header>
  <div class="pila entra" style="gap:18px;${col(c.p)}">${h}</div><footer class="pie"><div>${p?'<button class="b s" data-a="atras">Atrás</button>':''}<button class="b" data-a="sigue">${p===5?(S.hechas[L]?'Guardar cambios':'Quedarme con la carta'):'Seguir'}</button></div></footer>`,{lec:true});
  if(p===2)reto($('#reto'),rsel?EXTRA[L].g:c.g,n)}
const irPaso=p=>{rsel=0;nota(L).paso=p;guarda();vLec();scrollTo(0,0)};
function terminar(){
  const c=C[L],n=nota(L),b=c.b[0],nueva=!S.hechas[L];
  if(nueva)S.hechas[L]={f:hoy(),t:Date.now()};
  const t=(n.puente||'').trim(), ya=S.enlaces.find(e=>e.o===L);
  if(t){if(ya)ya.t=t;else S.enlaces.push({a:L,b,t,f:hoy(),o:L})}
  S.actual=null;n.paso=0;guarda();const id=L;L=null;history.replaceState(null,'',location.pathname);ir(nueva?'mesa':'baraja');toast(nueva?`«${C[id].n}» ya es tuya`:'Cambios guardados')}

/* ── retroalimentación: revisa la forma y muestra un contraste escrito para cada carta ── */
const btnRetro=k=>`<div class="pila" style="margin-top:12px;gap:12px"><button class="b a" style="background:var(--tinta);color:#fff" data-a="retro" data-v="${k}">Dame retroalimentación</button><div id="r_${k}" aria-live="polite"></div></div>`;
const plano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function revisa(t){const s=plano(t),pal=s.match(/[a-z0-9ñ]+/g)||[],bien=[],falta=[];
  if(/\b(porque|ya que|puesto que|por eso|debido|pues|entonces|asi que)\b/.test(s))bien.push('Das una razón, no solo una opinión.');else falta.push('Falta el porqué. Termina esta frase: «Lo creo porque…».');
  if(/\b(por ejemplo|como cuando|una vez|ayer|mi (mama|papa|amig|jefe|abuel|herman|trabajo)|cuando (yo|me|mi|fui|era|un|una|alguien))|\d/.test(s))bien.push('Aterrizas en un caso concreto.');else falta.push('Pon un caso real: quién, cuándo, qué pasó.');
  const ab=s.match(/\b(siempre|nunca|todos|todas|nadie|jamas|nada|todo el mundo)\b/);
  if(ab)falta.push(`Usaste «${ab[0]}». ¿Se te ocurre una sola excepción?`);
  if(/\b(aunque|pero|sin embargo|depende|salvo|excepto|a veces|quiza|tal vez|no siempre)\b/.test(s))bien.push('Reconoces un límite o un matiz.');else if(!ab)falta.push('¿En qué caso no se cumpliría lo que dices?');
  return {n:pal.length,bien,falta:falta.slice(0,2)}}
function retro(k){const t=(nota(L)[k]||'').trim(),el=$('#r_'+k);if(!t)return toast('Escribe algo primero');const c=C[L],n=nota(L),x=EXTRA[L],r=revisa(t);
  const con=k==='critica'?['Un punto débil fuerte de ese lente',x.fl[n.lente]]:k==='puente'?['Otra forma de unirlas',x.fp]:null;
  el.innerHTML=`<div class="retro entra pila">${r.n<6?'<p><b>Muy corta para revisarla.</b> Agrega una frase más y vuelve a pedirla.</p>':''}${r.bien.length?`<div><h3>Lo que ya funciona</h3><ul>${r.bien.map(q=>`<li>${q}</li>`).join('')}</ul></div>`:''}${r.falta.length&&r.n>=6?`<div><h3>Para subirla de nivel</h3><ul>${r.falta.map(q=>`<li>${q}</li>`).join('')}</ul></div>`:''}${con?`<div><h3>${con[0]}</h3><p>${con[1]}</p></div><p><b>Compara:</b> ¿dijiste lo mismo, algo distinto o algo mejor? Edita tu respuesta si te movió.</p>`:'<p>Esta pregunta es personal: no tiene respuesta modelo.</p>'}<p class="sv ch">La app revisa cómo argumentas; no entiende el contenido. Para eso, ábrela con Claude.</p><a class="op" href="https://claude.ai/new" target="_blank" rel="noopener" data-a="debatir" style="text-decoration:none;text-align:center">Copiar y abrir Claude</a></div>`}

/* ── retos ── */
function rPar(el,g){
  const iz=mezcla(g.x.map((_,i)=>i)),de=mezcla(iz);let s=null,ok=[],err=0;
  const d=()=>{el.innerHTML=`<p class="sv">Toca una de arriba y luego su pareja de abajo.</p>${iz.map(i=>`<button class="op ${ok.includes(i)?'ok':''}" data-i="${i}" ${ok.includes(i)?'disabled':''} aria-pressed="${s===i}">${g.x[i][0]}${ok.includes(i)?' → '+g.x[i][1]:''}</button>`).join('')}<div class="pila" style="border-top:3px solid var(--tinta);padding-top:14px">${de.filter(i=>!ok.includes(i)).map(i=>`<button class="op" data-d="${i}">${g.x[i][1]}</button>`).join('')}</div>${ok.length===iz.length?`<div class="fb ok entra"><b>${err?`Todas unidas, con ${err} ${err===1?'intento fallido':'intentos fallidos'}.`:'Todas a la primera.'}</b> Ahora tapa la mitad derecha e intenta decirlas.</div>`:''}`;
    el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{s=+b.dataset.i;d()});
    el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(s==null)return toast('Primero toca una de arriba');if(+b.dataset.d===s){ok.push(s);s=null;d()}else{err++;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500)}})};d()}
function rIntr(el,g){
  const vistos=new Set();el.innerHTML=`<p class="sv">No hay una sola respuesta. Busca una razón para sacar a cada uno y luego toca para comparar.</p>${g.x.map((x,i)=>`<button class="op" data-i="${i}"><b>${x[0]}</b><span style="display:block"></span></button>`).join('')}<div class="fb">Encuentra las cuatro razones antes de destapar la primera.</div>`;
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;vistos.add(i);b.classList.add('ok');b.querySelector('span').textContent=g.x[i][1];if(vistos.size===g.x.length)el.lastElementChild.textContent='¿Alguna razón tuya fue mejor que estas? Ver la misma cosa con cuatro reglas distintas es pensar con flexibilidad.'})}
function rDet(el,g){
  el.innerHTML=g.x.map((x,i)=>`<button class="op" data-i="${i}">${x}</button>`).join('')+'<div aria-live="polite"></div>';let int=0;
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{int++;const bien=+b.dataset.i===g.r;b.classList.add(bien?'ok':'no');el.lastElementChild.innerHTML=bien||int>1?`<div class="fb ok entra"><b>${bien?'Ahí está.':'Era: '+g.x[g.r]}</b> ${g.z}</div>`:'<div class="fb no entra">Esa se sostiene como dato o como deducción razonable. Busca dónde se afirma más de lo que se sabe.</div>';if(!bien&&int>1)el.querySelector(`[data-i="${g.r}"]`).classList.add('ok')})}
function rTabu(el,g,n){
  el.innerHTML=`<p>Máximo ${g.max} palabras. Prohibido: ${g.no.map(x=>`<b>${x}</b>`).join(', ')}.</p><textarea aria-label="Tu explicación">${esc(n.tabu)}</textarea><p class="fb" aria-live="polite"></p><button class="op" style="text-align:center">Comparar con un ejemplo</button>`;
  const t=el.querySelector('textarea'),f=el.querySelector('.fb'),v=()=>{const s=' '+(plano(t.value).match(/[a-z0-9ñ]+/g)||[]).join(' ')+' ',k=s.trim()?s.trim().split(' ').length:0,m=g.no.filter(x=>s.includes(' '+plano(x)+' '));f.className='fb '+(m.length||k>g.max?'no':k>4?'ok':'');f.textContent=m.length?`Se coló «${m[0]}». Busca otro camino.`:k>g.max?`${k} palabras: sobran ${k-g.max}.`:k>4?`${k} de ${g.max} palabras y ninguna prohibida. Léeselo a alguien: ¿adivina?`:`${k} de ${g.max} palabras.`};
  t.oninput=()=>{n.tabu=t.value;guarda();v()};v();
  el.querySelector('button').onclick=e=>{if(!t.value.trim())return toast('Intenta el tuyo primero');e.target.outerHTML=`<div class="dato entra"><b>Un ejemplo.</b> ${g.ej}</div>`}}
function rEst(el,g){
  let v=Math.round((g.min+g.max)/2/g.paso)*g.paso;const fm=x=>(g.u==='pesos'?'$':'')+x.toLocaleString('es-MX')+(g.u==='pesos'?'':' '+g.u);
  el.innerHTML=`<p class="sv">Calcula de cabeza, sin calculadora. Importa acercarte, no atinar.</p><div class="pal">${fm(v)}</div><input type="range" aria-label="Tu cálculo" min="${g.min}" max="${g.max}" step="${g.paso}" value="${v}"><button class="op" style="text-align:center">Esta es mi respuesta</button><div aria-live="polite"></div>`;
  const i=el.querySelector('input');i.oninput=()=>{v=+i.value;el.querySelector('.pal').textContent=fm(v)};
  el.querySelector('button').onclick=e=>{e.target.disabled=i.disabled=true;const er=Math.abs(v-g.v)/g.v;el.lastElementChild.innerHTML=`<div class="fb ${er<.12?'ok':''} entra"><b>${er<.03?'Le atinaste.':er<.12?'Muy cerca.':`Te fuiste ${v>g.v?'arriba':'abajo'} por ${Math.round(er*100)} %.`} La respuesta ronda ${fm(g.v)}.</b> ${g.z}</div>`}}
function reto(el,g,n){({cla:rCla,ord:rOrd,esc:rEsc,crono:rCrono,beat:rBeat,calc:rCalc,marco:rMarco,par:rPar,intr:rIntr,det:rDet,tabu:rTabu,est:rEst})[g.t](el,g,n)}
function rCla(el,g){
  const l=mezcla(g.x);let i=0,ok=0,ya=false;
  const d=()=>{ if(i>=l.length){el.innerHTML=`<div class="fb"><b>Coincidiste en ${ok} de ${l.length}.</b> Donde no, pregúntate si te equivocaste o si tienes un argumento mejor.</div><button class="op" style="text-align:center" data-r>Otra vuelta</button>`;el.querySelector('[data-r]').onclick=()=>reto(el,g);return}
    const x=l[i];el.innerHTML=`<p class="sv ch">${i+1} de ${l.length}</p><h2>${x[0]}</h2>${g.b.map((b,k)=>`<button class="op" data-k="${k}">${b}</button>`).join('')}<div class="pila" aria-live="polite"></div>`;ya=false;
    el.querySelectorAll('.op').forEach(b=>b.onclick=()=>{if(ya)return;ya=true;const bien=+b.dataset.k===x[1];ok+=bien;el.querySelectorAll('.op').forEach(o=>{o.disabled=true;if(+o.dataset.k===x[1])o.classList.add('ok')});if(!bien)b.classList.add('no');
      const f=el.lastElementChild;f.innerHTML=`<div class="fb entra">${x[2]}</div><button class="op" style="text-align:center">${i+1<l.length?'Siguiente':'Ver resultado'}</button>`;f.querySelector('button').onclick=()=>{i++;d()}})};d()}
function rOrd(el,g){
  let libres=mezcla(g.x),puse=[];if(libres.every((x,i)=>x===g.x[i]))libres.reverse();
  const d=()=>{const fin=!libres.length;el.innerHTML=`<p class="sv">Toca en orden. Si te arrepientes, toca la que ya pusiste.</p>${puse.map((x,i)=>`<button class="op ${fin?(x===g.x[i]?'ok':'no'):''}" data-q="${i}" ${fin?'':'aria-pressed="true"'}>${i+1}. ${x}</button>`).join('')}${libres.length?`<div class="pila" style="padding-top:6px">${libres.map((x,i)=>`<button class="op" data-p="${i}">${x}</button>`).join('')}</div>`:`<div class="fb entra"><b>${puse.every((x,i)=>x===g.x[i])?'Ese es el orden.':'Orden propuesto: '+g.x.join(' → ')+'.'}</b> ${g.z}</div><button class="op" style="text-align:center" data-r>Ordenar de nuevo</button>`}`;
    el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{puse.push(libres.splice(+b.dataset.p,1)[0]);d()});
    el.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{libres.push(puse.splice(+b.dataset.q,1)[0]);d()});
    const r=el.querySelector('[data-r]');if(r)r.onclick=()=>rOrd(el,g)};d()}
function rEsc(el,g){
  let i=0;const d=()=>{const s=g.s[i],o=mezcla(s.o);el.innerHTML=`<p class="sv ch">Escena ${i+1} de ${g.s.length}</p><h2>${s.x}</h2>${o.map((x,k)=>`<button class="op" data-k="${k}">${x[0]}</button>`).join('')}<div class="pila" aria-live="polite"></div>`;
    const f=el.lastElementChild;el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.k];el.querySelectorAll('[data-k]').forEach(q=>q.classList.remove('ok','no'));b.classList.add(x[2]?'ok':'no');f.innerHTML=`<div class="fb ${x[2]?'ok':'no'} entra">${x[1]}</div>${i+1<g.s.length?'<button class="op" style="text-align:center">Siguiente escena</button>':'<p class="sv">Fin de la escena. Prueba también las otras respuestas: enseñan más que acertar.</p>'}`;const z=f.querySelector('button');if(z)z.onclick=()=>{i++;d()}})};d()}
function crono(el,seg,fin){
  let q=seg,t=null,hasta=0;const m=()=>{el.querySelector('.reloj').textContent=(q/60|0)+':'+String(q%60).padStart(2,'0')},para=()=>{clearInterval(t);t=null};
  el.innerHTML=`<div class="fila entre"><span class="reloj"></span><button class="b" style="background:var(--tinta);color:#fff">Empezar</button></div>`;m();const b=el.querySelector('button');
  const ini=()=>{if(q<=0)q=seg;hasta=Date.now()+q*1000;b.textContent='Pausa';t=setInterval(()=>{q=Math.max(0,Math.ceil((hasta-Date.now())/1000));m();if(q<=0){para();b.textContent='Otra vez';toast('Tiempo. Termina la idea si la tienes');fin&&fin()}},200)};
  b.onclick=()=>{if(t){para();b.textContent='Seguir'}else ini()};return para}
function rCrono(el,g,n){
  n=n||{};n.crono=n.crono||[];el.innerHTML=`<div></div>${g.x.map((x,i)=>`<div><label class="et" for="c${i}">${x}</label><textarea class="c" id="c${i}">${esc(n.crono[i])}</textarea></div>`).join('')}<p class="sv ch">El reloj es para no pulir de más. No pasa nada si se acaba.</p>`;
  el.querySelectorAll('textarea').forEach((t,i)=>t.oninput=()=>{n.crono[i]=t.value;guarda()});limpiar=crono(el.firstElementChild,g.s)}
function rCalc(el){
  const v={p:2500,c:400,f:3000,n:4,h:9},R=[['p','Precio por cliente',200,15000,100],['c','Costo directo por cliente',0,6000,50],['f','Gastos fijos al mes',0,20000,250],['n','Clientes al mes',0,40,1],['h','Horas que te toma cada cliente',1,60,1]],$m=x=>(x<0?'-$':'$')+Math.abs(Math.round(x)).toLocaleString('es-MX');
  el.innerHTML=R.map(r=>`<div><label class="fila entre" for="k${r[0]}"><span>${r[1]}</span><b data-l="${r[0]}"></b></label><input type="range" id="k${r[0]}" min="${r[2]}" max="${r[3]}" step="${r[4]}" value="${v[r[0]]}"></div>`).join('')+'<dl class="vals fb"></dl><p class="fb" id="lee"></p>';
  const d=()=>{R.forEach(r=>el.querySelector(`[data-l=${r[0]}]`).textContent=r[0]==='n'||r[0]==='h'?v[r[0]]:$m(v[r[0]]));const u=v.p-v.c,g=u*v.n-v.f,eq=u>0?Math.ceil(v.f/u):null,hr=v.n?g/(v.n*v.h):0;
    el.querySelector('dl').innerHTML=`<dt>Te deja cada cliente</dt><dd>${$m(u)}</dd><dt>Margen</dt><dd>${Math.round(u/v.p*100)} %</dd><dt>Clientes para no perder</dt><dd>${eq==null?'Nunca':eq}</dd><dt>Utilidad al mes</dt><dd>${$m(g)}</dd><dt>Ganas por hora</dt><dd>${$m(hr)}</dd>`;
    el.querySelector('#lee').textContent=u<=0?'Cada venta te cuesta dinero. Vender más lo empeora.':g<0?`Te faltan ${eq-v.n} clientes para salir a mano. ¿Más clientes o mejor precio?`:v.n*v.h>180?`Son ${v.n*v.h} horas al mes: más que una jornada completa. El límite ya no es el dinero, eres tú.`:'Hay ganancia. Ahora logra la misma con la mitad de clientes y mira qué tuviste que mover.'};
  el.querySelectorAll('input').forEach(i=>i.oninput=()=>{v[i.id[1]]=+i.value;d()});d()}
function rMarco(el){
  const v={h:60,t:50,x:50,c:50};
  el.innerHTML=`<div id="cv"></div>${[['t','Tamaño de la figura'],['x','Posición'],['h','Altura del horizonte'],['c','Temperatura: de frío a cálido']].map(r=>`<div><label for="m${r[0]}">${r[1]}</label><input type="range" id="m${r[0]}" min="0" max="100" value="${v[r[0]]}"></div>`).join('')}<p class="fb" id="lee"></p>`;
  const mz=(a,b,k)=>a.map((q,i)=>Math.round(q+(b[i]-q)*k));
  const d=()=>{const k=v.c/100,ci=`rgb(${mz([96,138,178],[244,160,72],k)})`,su=`rgb(${mz([38,58,86],[120,48,30],k)})`,hy=200-v.h*1.6,s=.25+v.t/100*1.9,x=30+v.x*2.6,y=Math.min(192,hy+40+v.t*.5);
    el.querySelector('#cv').innerHTML=`<svg viewBox="0 0 320 200" width="100%" style="border:2px solid #14201D;display:block;border-radius:6px" role="img" aria-label="Figura en un paisaje"><path fill="${ci}" d="M0 0h320v200H0z"/><path fill="${su}" d="M0 ${hy}h320v200H0z"/><g transform="translate(${x} ${y}) scale(${s})" fill="#14201D"><circle cy="-62" r="9"/><path d="M-11-50h22l5 50H-16z"/></g></svg>`;
    const a=[];a.push(v.t<30?'La figura pequeña cede ante el espacio: suele leerse sola o vulnerable.':v.t>70?'La figura domina el cuadro: suele sentirse poderosa o invasiva.':'Figura y espacio se equilibran.');a.push(v.h<35?'Con el horizonte bajo, la miramos hacia arriba.':v.h>80?'Con el horizonte alto, el suelo la atrapa.':'');a.push(v.x<22||v.x>78?'Pegada a la orilla, parece que llega o que se va.':'');a.push(v.c<30?'El frío la aleja.':v.c>70?'Lo cálido acerca, o quema.':'');
    el.querySelector('#lee').textContent=a.filter(Boolean).join(' ')+' ¿Tú qué sientes?'};
  el.querySelectorAll('input').forEach(i=>i.oninput=()=>{v[i.id[1]]=+i.value;d()});d()}

/* ── caja de ritmos ── */
let AC=null,ruido=null;
function rBeat(el,g){
  let bpm=g.bpm,vivo=false,paso=0,sig=0,timer=0,raf=0,cola=[],comp=0,rec=null,url=null,fluj=null,muerto=false;const pat=new Array(16).fill(false);
  el.innerHTML=`<ol class="pila" style="margin:0;padding-left:24px;gap:8px">${g.x.map(x=>`<li>${x}</li>`).join('')}</ol>
   ${g.words?'<div class="pal" aria-live="off">¿Listo?</div>':''}<div class="g16">${pat.map((_,i)=>`<button data-i="${i}" class="${i%4?'':'p'}" aria-label="Casilla ${i+1}" ${g.grid?'aria-pressed="false"':'disabled'}>${i%4?(g.grid?i+1:''):g.grid?i+1:i/4+1}</button>`).join('')}</div>
   <div><label class="fila entre" for="bp"><span>Velocidad</span><b id="bl">${bpm} bpm</b></label><input id="bp" type="range" min="60" max="120" value="${bpm}"></div>
   <button class="b a" id="pl" style="background:var(--tinta);color:#fff">Tocar el ritmo</button>${g.rec?'<button class="op" id="rc" style="text-align:center">Grabar una toma</button><div id="au"></div>':''}<p class="sv ch">¿No suena? Quita el modo silencio del teléfono. Con audífonos la grabación sale más limpia.</p>`;
  const cel=[...el.querySelectorAll('.g16 button')],pal=el.querySelector('.pal'),pl=el.querySelector('#pl');
  const son=(t,f,d,v,tipo)=>{const a=AC.createGain();a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);a.connect(AC.destination);if(tipo==='r'){const s=AC.createBufferSource();s.buffer=ruido;const q=AC.createBiquadFilter();q.type='highpass';q.frequency.value=f;s.connect(q).connect(a);s.start(t);s.stop(t+d)}else{const o=AC.createOscillator();o.type=tipo||'sine';o.frequency.setValueAtTime(f,t);if(!tipo)o.frequency.exponentialRampToValueAtTime(45,t+.12);o.connect(a);o.start(t);o.stop(t+d)}};
  const agenda=()=>{while(sig<AC.currentTime+.14){const p=paso,t=sig;if([0,7,10].includes(p))son(t,130,.28,.9);if(p===4||p===12)son(t,1200,.16,.5,'r');if(p%2===0)son(t,7000,.04,p%4?.12:.2,'r');if(pat[p])son(t,660,.07,.22,'triangle');if([0,10].includes(p))son(t,p?73:65,.3,.25,'triangle');cola.push([p,t]);sig+=60/bpm/4;paso=(paso+1)%16}};
  const cuadro=()=>{while(cola.length&&cola[0][1]<=AC.currentTime){const p=cola.shift()[0];cel.forEach((c,i)=>c.classList.toggle('ya',i===p));if(p===0){if(pal&&comp%2===0)pal.textContent=azar(PALABRAS);comp++}}raf=requestAnimationFrame(cuadro)};
  const para=()=>{vivo=false;clearInterval(timer);cancelAnimationFrame(raf);cola=[];cel.forEach(c=>c.classList.remove('ya'));pl.textContent='Tocar el ritmo'};
  const toca=async()=>{if(vivo)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();await AC.resume();if(!ruido){ruido=AC.createBuffer(1,AC.sampleRate/2,AC.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}catch(e){toast('Este navegador no pudo abrir el audio');return}if(muerto||vivo)return;vivo=true;paso=0;comp=0;sig=AC.currentTime+.08;timer=setInterval(agenda,25);cuadro();pl.textContent='Parar'};
  pl.onclick=()=>vivo?para():toca();
  el.querySelector('#bp').oninput=e=>{bpm=+e.target.value;el.querySelector('#bl').textContent=bpm+' bpm'};
  if(g.grid)cel.forEach((c,i)=>c.onclick=()=>{pat[i]=!pat[i];c.classList.toggle('on',pat[i]);c.setAttribute('aria-pressed',pat[i])});
  const rc=el.querySelector('#rc');if(rc)rc.onclick=async()=>{if(rec&&rec.state==='recording'){rec.stop();return}
    if(!window.MediaRecorder||!navigator.mediaDevices){toast('Este navegador no permite grabar');return}
    try{fluj=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false}})}catch(e){toast('Sin permiso de micrófono no se puede grabar');return}
    if(muerto){fluj.getTracks().forEach(t=>t.stop());return}
    const tr=[];rec=new MediaRecorder(fluj);rec.ondataavailable=e=>tr.push(e.data);rec.onstop=()=>{fluj.getTracks().forEach(t=>t.stop());para();if(muerto)return;rc.textContent='Grabar otra toma';if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(tr,{type:rec.mimeType}));el.querySelector('#au').innerHTML=`<audio controls src="${url}" style="width:100%"></audio><p class="sv ch">Se borra al salir de este reto.</p>`};rec.start();rc.textContent='Detener la toma';toca()};
  limpiar=()=>{muerto=true;para();if(rec&&rec.state==='recording')rec.stop();if(url)URL.revokeObjectURL(url)}}

/* ── agilidad ── */
const JUEGOS={
 atras:['Dos atrás','¿Esta carta es igual a la de hace dos turnos?','a8'],reves:['Al revés','Mira la secuencia y repítela del final al inicio.','h8'],
 regla:['Cambio de regla','Lee la palabra o di su color. La regla cambia sin avisar.','r4'],usos:['Usos raros','Inventa para qué más sirve una cosa común.','a6'],
 caja:['Mostrador','Cambios, descuentos y márgenes de cabeza.','n2'],falacia:['Caza trampas','¿Qué truco esconde este argumento?','h7'],
 fluidez:['Lluvia de palabras','Todas las que puedas de un tema, en un minuto.','h4'],doble:['Doble fondo','Una palabra, dos sentidos, una sola frase.','v3'],diablo:['Abogado del diablo','Defiende lo que no piensas durante 90 segundos.','h5'],vuelo:['Palabra al vuelo','Rapea sobre el ritmo con palabras que no elegiste.','r6']};
const GRUPOS=[['Retener y manipular',['atras','reves']],['Cambiar de enfoque',['regla','usos']],['Decidir rápido',['caja','falacia']],['Encontrar palabras',['fluidez','doble','diablo','vuelo']]];
let circ=null,jug=null;
const prog=k=>{const h=S.hist[k]||[];if(!h.length)return '';const u=h[h.length-1];return ` Última: ${u}. Mejor: ${S.gym[k]||u}.`};
function vGym(){pinta(`<div class="pila gr"><div><h1>Agilidad mental</h1><p class="sv" style="margin-top:8px">Varios suben de dificultad contigo. Cambia de juego seguido, para no volverte bueno en uno solo.</p></div><button class="b a" data-a="circuito">Circuito de 3 juegos, unos 4 minutos</button>${GRUPOS.map(g=>`<section><h2>${g[0]}</h2><div class="lista">${g[1].map(k=>{const j=JUEGOS[k];return `<button data-a="juego" data-v="${k}" style="${col(C[j[2]].p)}">${ico(j[2])}<span><b>${j[0]}</b><span class="sv">${j[1]}${prog(k)}</span></span></button>`}).join('')}</div></section>`).join('')}</div>`)}
/* marca: guarda la ronda y enseña el avance */
function fin(el,k,v,tit,txt){(S.hist[k]=S.hist[k]||[]).push(v);S.hist[k]=S.hist[k].slice(-30);const h=S.hist[k],ant=h.slice(-6,-1),pr=ant.length?ant.reduce((a,b)=>a+b,0)/ant.length:null;marca(k,v);guarda();
  el.innerHTML=`<h2>${tit}</h2>${pr!=null?`<p>${v>pr?'Arriba':v<pr?'Abajo':'Igual'} de tu promedio reciente (${Math.round(pr*10)/10}).</p>`:''}<p>${txt}</p><button class="op" data-o style="text-align:center">Otra ronda</button>`;el.querySelector('[data-o]').onclick=()=>juego(k)}
function arranca(el,txt,f){el.innerHTML=`<p>${txt}</p><button class="b" style="background:var(--tinta);color:#fff">Empezar</button>`;el.querySelector('button').onclick=f}
function contra(el,seg,alFin){const f=Date.now()+seg*1000,t=setInterval(()=>{const q=Math.ceil((f-Date.now())/1000);if(q<=0){clearInterval(t);alFin()}else{const r=el.querySelector('.reloj');if(r)r.textContent=q}},200);limpiar=()=>clearInterval(t);return ()=>clearInterval(t)}
function jAtras(el){
  arranca(el,'Van a pasar 22 cartas. Desde la tercera, di si es igual a la de dos turnos antes. Si aciertas mucho, la próxima ronda va más rápido.',()=>{
    const ms=Math.max(1500,2800-(S.nivAtras||0)*200),ids=mezcla(CARTAS).slice(0,6).map(c=>c.id),q=[];for(let i=0;i<22;i++)q.push(i>1&&Math.random()<.35?q[i-2]:azar(ids.filter(x=>i<2||x!==q[i-2])));
    let i=-1,ok=0,resp=true,t=0;const paso=()=>{i++;if(i>=q.length){const p=Math.round(ok/20*100);S.nivAtras=Math.max(0,Math.min(7,(S.nivAtras||0)+(p>=80?1:p<55?-1:0)));fin(el,'atras',ok,`${ok} de 20`,p>=80?'La próxima va más rápido.':'Truco: ve repitiendo en voz baja las dos últimas cartas.');return}
      resp=false;const c=C[q[i]];el.innerHTML=`<p class="sv ch">${i+1} de 22</p><div style="${col(c.p)};background:var(--c);border:2px solid var(--tinta);border-radius:12px;padding:20px;text-align:center" class="entra"><svg class="ic" viewBox="0 0 100 100" style="width:130px" role="img" aria-label="${c.n}">${ICONOS[c.id]}</svg></div>${i<2?'<p class="fb">Memorízala.</p>':'<div class="fila" style="flex-wrap:nowrap"><button class="op" data-s="1" style="text-align:center">Igual</button><button class="op" data-s="0" style="text-align:center">Distinta</button></div>'}`;
      el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(resp)return;resp=true;const bien=(b.dataset.s==='1')===(q[i]===q[i-2]);ok+=bien;b.classList.add(bien?'ok':'no')});t=setTimeout(paso,ms)};
    limpiar=()=>clearTimeout(t);paso()})}
function jReves(el){
  arranca(el,'Te muestro cartas una por una. Luego tócalas en orden inverso. Cada acierto agrega una carta; a los dos errores termina.',()=>{
    let largo=3,err=0,mejor=0,t=0;limpiar=()=>clearTimeout(t);
    const ronda=()=>{const ids=mezcla(CARTAS).slice(0,Math.max(6,largo+1)).map(c=>c.id),sec=ids.slice(0,largo);let i=0;
      const cara=id=>`<svg class="ic" viewBox="0 0 100 100" style="width:100%;max-width:120px" role="img" aria-label="${C[id].n}">${ICONOS[id]}</svg>`;
      const ver=()=>{if(i<sec.length){const c=C[sec[i]];el.innerHTML=`<p class="sv ch">Carta ${i+1} de ${largo}</p><div class="entra" style="${col(c.p)};background:var(--c);border:2px solid var(--tinta);border-radius:12px;padding:20px;text-align:center">${cara(c.id)}<h2>${c.n}</h2></div>`;i++;t=setTimeout(ver,1250)}else pide()};
      const pide=()=>{const fal=sec.slice().reverse();el.innerHTML=`<p>De la última a la primera.</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${mezcla(ids).map(x=>`<button class="op" data-x="${x}" style="${col(C[x].p)};background:var(--c);padding:10px;text-align:center">${cara(x)}</button>`).join('')}</div>`;
        el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(!fal.length)return;if(b.dataset.x===fal[0]){fal.shift();b.style.opacity=.3;b.disabled=true;if(!fal.length){mejor=Math.max(mejor,largo);largo++;toast('Bien. Ahora con '+largo);t=setTimeout(ronda,900)}}else{fal.length=0;err++;if(err>1)return fin(el,'reves',mejor,mejor?`Llegaste a ${mejor} cartas`:'Esta vez no salió',`Si se te van, inventa una historia que las una y recórrela hacia atrás.`);toast('Era otra. Va de nuevo con '+largo);t=setTimeout(ronda,1100)}})};
      ver()};ronda()})}
function jCaja(el){
  arranca(el,'Tienes 60 segundos. Cada dos aciertos seguidos sube la dificultad; un error la baja.',()=>{
    let pt=0,niv=Math.max(1,(S.nivCaja||1)-1),ra=0;const R=(a,b,p=1)=>Math.round((a+Math.random()*(b-a))/p)*p;
    const hace=()=>{const n=Math.min(4,niv),k=Math.random();if(n===1){if(k<.5){const p=R(35,480,5),b=p<200?200:500;return[`Cobras $${p}. Te dan $${b}. ¿Cambio?`,b-p,10]}const a=R(20,95,5),c=R(2,5);return[`${c} piezas de $${a}. ¿Total?`,a*c,a]}
      if(n===2){const p=R(200,900,100),d=azar([10,20,25,50]);return[`$${p} con ${d} % de descuento. ¿Cuánto pagan?`,p*(1-d/100),p*.05]}
      if(n===3){if(k<.5){const c=R(1,9)*60,m=azar([40,50,25]);return[`Te cuesta $${c*(1-m/100)} y lo vendes en $${c}. ¿Margen?`,m,5,'%']}const p=R(300,900,100);return[`$${p} más 16 % de IVA. ¿Total?`,p*1.16,p*.02]}
      const c=R(2,9)*60,m=azar([40,50,25]);return[`Cuesta $${c}. Quieres ${m} % de margen. ¿Precio?`,c/(1-m/100),c*.2]};
    el.innerHTML='<div class="fila entre"><span class="reloj">60</span><b><span id="pt">0</span> aciertos</b></div><div id="z" class="pila"></div>';
    contra(el,60,()=>{S.nivCaja=niv;fin(el,'caja',pt,`Aciertos: ${pt}`,`Terminaste en nivel ${Math.min(4,niv)} de 4. Para descuentos, saca primero el 10 % y multiplica.`)});
    const d=()=>{const [q,r,s,u]=hace(),z=Math.max(1,Math.round(s)),ops=new Set([Math.round(r)]);while(ops.size<4){const x=Math.round(r+azar([-3,-2,-1,1,2,3])*z);if(x>0)ops.add(x)}const f=x=>u?x+' %':'$'+x.toLocaleString('es-MX');
      el.querySelector('#z').innerHTML=`<h2>${q}</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${mezcla([...ops]).map(x=>`<button class="op" data-x="${x}" style="text-align:center;font-weight:700">${f(x)}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(+b.dataset.x===Math.round(r)){pt++;if(++ra%2===0)niv=Math.min(4,niv+1)}else{ra=0;niv=Math.max(1,niv-1);toast('Era '+f(Math.round(r)))}el.querySelector('#pt').textContent=pt;d()})};d()})}
function jLista(el,k){
  const usos=k==='usos',tema=azar(usos?COSAS:CATEGORIAS);
  arranca(el,usos?`Tienes 90 segundos. ¿Para qué más sirve <b>${tema}</b>? Busca usos de mundos distintos: cocina, arte, defensa, juego, negocio.`:`Tienes 60 segundos. Escribe <b>${tema}</b>, una por una. Si te atoras, cambia de lugar mental: casa, calle, mercado, escuela.`,()=>{
    const l=[];el.innerHTML=`<div class="fila entre"><span class="reloj"></span><b><span id="pt">0</span></b></div><h2>${usos?'Usos para ':''}${tema}</h2><form class="fila" style="flex-wrap:nowrap"><input aria-label="Escribe una" autocomplete="off" enterkeyhint="send" style="flex:1;min-width:0;min-height:50px;border:2px solid var(--tinta);border-radius:10px;padding:0 12px;background:#fff"><button class="b" style="background:var(--tinta);color:#fff">Va</button></form><div id="l" class="fila"></div>`;
    const inp=el.querySelector('input');inp.focus();
    el.querySelector('form').onsubmit=e=>{e.preventDefault();const x=inp.value.trim();inp.value='';inp.focus();if(!x)return;if(l.some(y=>plano(y)===plano(x)))return toast('Esa ya la dijiste');l.push(x);el.querySelector('#pt').textContent=l.length;el.querySelector('#l').insertAdjacentHTML('afterbegin',`<span class="fb" style="padding:6px 12px">${esc(x)}</span>`)};
    contra(el,usos?90:60,()=>{if(l.length){(S.sueltas=S.sueltas||[]).push({q:JUEGOS[k][0]+': '+tema,t:l.join(', '),f:hoy()})}fin(el,k,l.length,`${l.length} ${usos?(l.length===1?'uso':'usos'):(l.length===1?'palabra':'palabras')}`,usos?'Mira tu lista: ¿cuántas salen de la misma idea? La siguiente ronda, que no haya dos del mismo mundo.':'Fíjate dónde te trabaste y qué te destrabó. Ese cambio de ruta es lo que estás practicando.')})})}
function juego(k){
  const j=JUEGOS[k];L=null;jug=k;pinta(`<header class="cab" style="${col(C[j[2]].p)}"><div><button class="x" data-a="cerrar" aria-label="Salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><b>${j[0]}</b></div></header><div class="pila entra" style="gap:18px;${col(C[j[2]].p)}"><h1 style="font-size:26px">${j[1]}</h1><div id="reto" class="pila"></div>${circ?`<button class="b a" style="background:var(--tinta);color:#fff" data-a="sigCirc">${circ.indexOf(k)<circ.length-1?`Siguiente juego (${circ.indexOf(k)+2} de 3)`:'Terminar circuito'}</button>`:''}</div>`,{lec:true});scrollTo(0,0);
  const el=$('#reto');
  if(k==='atras')return jAtras(el);if(k==='reves')return jReves(el);if(k==='caja')return jCaja(el);if(k==='usos'||k==='fluidez')return jLista(el,k);
  if(k==='vuelo')return rBeat(el,{bpm:82,words:1,x:['La palabra cambia cada dos compases.','Si te trabas, describe lo que ves hasta el siguiente 1.']});
  if(k==='falacia'){const l=mezcla(FALACIAS).slice(0,6);let i=0,ok=0;const d=()=>{if(i>=l.length){return fin(el,k,ok,`${ok} de ${l.length}`,'Ahora lo difícil: ¿cuál de estas usaste tú esta semana?')}
      const x=l[i],o=mezcla([x[1],...x[2]]);el.innerHTML=`<p class="sv ch">${i+1} de ${l.length}</p><h2>${x[0]}</h2>${o.map(q=>`<button class="op">${q}</button>`).join('')}<div></div>`;const bs=[...el.querySelectorAll('.op')];bs.forEach(b=>b.onclick=()=>{if(bs[0].disabled)return;const bien=b.textContent===x[1];ok+=bien;if(!bien)b.classList.add('no');bs.forEach(q=>{q.disabled=true;if(q.textContent===x[1])q.classList.add('ok')});el.lastElementChild.innerHTML='<button class="op" style="text-align:center">Siguiente</button>';el.lastElementChild.firstChild.onclick=()=>{i++;d()}})};return d()}
  if(k==='regla'){const R=Object.values(RUTAS);const tin={'Arte':'#C2410C','Humanidad':'#2449C0','Rap':'#8A6400','Negocios':'#6636C4','Vínculos':'#BE1F68'};let pt=0,err=0,lim=0,t=0,n=0,regla=0,cada=3;
    const fz=()=>{clearInterval(t);fin(el,k,pt,`Aciertos: ${pt}. Errores: ${err}`,'Cada cambio de regla cuesta tiempo, igual que brincar entre pendientes.')};
    const d=()=>{if(n++%cada===0&&n>1){regla=1-regla;cada=2+(Math.random()*3|0)}const a=azar(R),b=azar(R.filter(x=>x!==a)),bien=regla?b:a;el.querySelector('#z').innerHTML=`<div class="fb" style="text-align:center;font-weight:700;background:${regla?'#14201D':'#E1E9E2'};color:${regla?'#fff':'#14201D'}">${regla?'Toca el COLOR':'Toca lo que DICE'}</div><div class="pal" style="color:${tin[b.n]};margin:14px 0">${a.n}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${R.map(x=>`<button class="op" style="text-align:center;border-color:${tin[x.n]};border-width:4px"><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="7" fill="${tin[x.n]}"/></svg> ${x.n}</button>`).join('')}</div>`;
      el.querySelectorAll('#z .op').forEach((q,i)=>q.onclick=()=>{if(R[i]===bien)pt++;else{err++;toast('Era '+bien.n)}el.querySelector('#pt').textContent=pt;d()})};
    el.innerHTML=`<p>Tienes 45 segundos. A veces tocas lo que la palabra dice y a veces el color en que está escrita.</p><button class="b" style="background:var(--tinta);color:#fff">Empezar</button>`;
    el.querySelector('button').onclick=()=>{lim=Date.now()+45000;el.innerHTML='<div class="fila entre"><span class="reloj">45</span><b><span id="pt">0</span> aciertos</b></div><div id="z"></div>';d();t=setInterval(()=>{const q=Math.ceil((lim-Date.now())/1000);if(q<=0)return fz();el.querySelector('.reloj').textContent=q},200)};limpiar=()=>clearInterval(t);return}
  const te=k==='diablo'?azar(TESIS):azar(DOBLES);
  el.innerHTML=`<h2 class="${k==='doble'?'pal':''}">${te}</h2><p>${k==='diablo'?'Decide si estás de acuerdo. Ahora argumenta lo contrario, escrito o en voz alta. Meta: que alguien te crea.':'Escribe una frase que funcione con los dos significados. Si se entiende a la primera, súbele la sutileza.'}</p><div></div><textarea aria-label="Tu respuesta"></textarea><div class="fila"><button class="b" data-g style="background:var(--tinta);color:#fff;flex:1">Guardar en el cuaderno</button><button class="b s" data-o>Otra</button></div>`;
  limpiar=crono(el.children[2],k==='diablo'?90:60);
  el.querySelector('[data-o]').onclick=()=>juego(k);
  el.querySelector('[data-g]').onclick=()=>{const t=el.querySelector('textarea').value.trim();if(!t)return toast('Escribe algo primero');(S.sueltas=S.sueltas||[]).push({q:j[0]+': '+te,t,f:hoy()});guarda();toast('Guardado');juego(k)}}
const marca=(k,v)=>{if(v>(S.gym[k]||0)){S.gym[k]=v;guarda()}};

/* ── cuaderno ── */
function vYo(){
  const v=vistas(), et=Math.min(3,new Date().getFullYear()>2027?3:new Date().getFullYear()<2027?0:new Date().getMonth()/3|0), pend=v.filter(c=>!S.misiones[c.id]);
  const cam=v.filter(c=>nota(c.id).fin===1||nota(c.id).fin===2).length;
  pinta(`<div class="pila gr"><div><h1>Tu cuaderno</h1><p class="sv" style="margin-top:8px">${v.length?`${v.length} de 40 cartas, ${S.enlaces.length} ${S.enlaces.length===1?'conexión':'conexiones'}. ${cam?`En ${cam} cambiaste de opinión o se te complicó: eso es aprender.`:''}`:'Aquí se junta todo lo que escribas.'}</p></div>
  <section class="pila">${Object.entries(RUTAS).map(([k,r])=>{const n=v.filter(c=>c.p===k).length,a=aporte(k);return `<div style="${col(k)}"><div class="fila entre"><b>${r.n}</b><span class="sv ch">${n} de 8${a?`, ${a} de apoyo`:''}</span></div><div class="barra" style="margin-top:5px"><i style="width:${n/8*100}%"></i><i style="width:${Math.min(a*4,100-n/8*100)}%"></i></div></div>`}).join('')}<p class="sv ch">El tramo tenue es lo que una ruta ganó gracias a lecciones de otra.</p></section>
  ${pend.length?`<section class="pila"><h2>Misiones afuera</h2>${pend.slice(0,4).map(c=>`<div class="zona pila"><p><b>${c.n}.</b> ${c.m}</p><button class="b s" data-a="mision" data-v="${c.id}">Ya la hice</button></div>`).join('')}</section>`:''}
  <section class="pila"><h2>Plan 2027</h2><p class="sv">Diez cartas por etapa: menos de una por semana. Si vas más rápido, adelante; si te atrasas, no debes nada.</p>${ETAPAS.map((e,i)=>`<details ${i===et?'open':''}><summary>${e.n}, ${e.m} (${v.filter(c=>c.e===i).length} de 10)</summary><div class="pila" style="padding-bottom:18px"><p>${e.f}</p><p><b>Obra de la etapa: ${e.o}.</b> ${e.od}</p><textarea data-obra="${i}" aria-label="Cómo te fue con ${e.o}" placeholder="¿Qué hiciste y cómo salió?">${esc(S.obras[i])}</textarea></div></details>`).join('')}</section>
  ${v.length||S.sueltas?`<section><h2 style="margin-bottom:14px">Lo que has escrito</h2>${v.slice().reverse().map(c=>{const n=nota(c.id),t=[['Crítica',n.critica],['Puente con '+C[c.b[0]].n,n.puente],[c.c,n.cierre],...(c.g.t==='crono'?c.g.x.map((x,i)=>[x,(n.crono||[])[i]]):[])].filter(x=>x[1]);return `<details><summary>${c.n}</summary><div class="pila" style="padding-bottom:16px">${t.length?t.map(x=>`<div class="nota"><b>${x[0]}</b>\n${esc(x[1])}</div>`).join(''):'<p class="sv">No escribiste nada en esta carta.</p>'}<button class="lk" data-a="abrir" data-v="${c.id}">Volver a la carta</button></div></details>`}).join('')}${(S.sueltas||[]).length?`<details><summary>Agilidad mental</summary><div class="pila" style="padding-bottom:16px">${S.sueltas.slice().reverse().map(x=>`<div class="nota"><b>${esc(x.q)}</b>\n${esc(x.t)}</div>`).join('')}</div></details>`:''}</section>`:''}
  <section class="pila"><h2>Tus datos</h2><p class="sv">Todo se guarda solo en este teléfono. Saca un respaldo de vez en cuando.</p><div class="fila"><button class="b s" data-a="respaldo">Guardar respaldo</button><label class="b s" style="cursor:pointer">Restaurar<input type="file" id="sube" accept=".json,application/json" style="position:absolute;width:1px;height:1px;opacity:0"></label></div><a class="lk" href="flujo/" style="display:flex;align-items:center">Abrir Flujo, mis finanzas</a></section></div>`)}
async function respaldo(){const txt=JSON.stringify(S,null,1),nom='baraja-respaldo-'+hoy()+'.json';try{const f=new File([txt],nom,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const copia=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){return false}};

/* ── acciones ── */
const A={
  ir:v=>ir(v),nada(){},abrir:v=>{abrir(v);scrollTo(0,0)},filtro:v=>{filtro=v;vBaraja()},tiempo:v=>{S.tiempo=+v;guarda();vHoy()},
  cerrar(){L=null;circ=null;history.replaceState(null,'',location.pathname);ir(vista)},paso:v=>irPaso(+v),atras(){irPaso(nota(L).paso-1)},sigue(){const n=nota(L);n.paso===5?terminar():irPaso(n.paso+1)},
  pos:v=>{nota(L).pos=+v;guarda();irPaso(1)},lente:v=>{nota(L).lente=+v;guarda();const y=scrollY;vLec();scrollTo(0,y)},
  fin(v,b){nota(L).fin=+v;guarda();b.parentNode.querySelectorAll('.op').forEach(o=>o.setAttribute('aria-pressed',o===b))},
  azarPar(){repartir();ir('mesa')},cambia(){repartir();vMesa()},unir(){const t=$('#tx').value.trim();if(!t)return toast('Escribe la relación primero');S.enlaces.push({a:par[0],b:par[1],q:par[2],t,f:hoy()});par=null;guarda();vMesa();toast('Cartas unidas')},
  juego,juegoAzar(){juego(azar(Object.keys(JUEGOS)))},mision:v=>{S.misiones[v]=hoy();guarda();const y=scrollY;vYo();scrollTo(0,y);toast('Bien. Lo de afuera es lo que cuenta')},respaldo,
  async compartir(){const c=C[L],url=location.origin+location.pathname+'#'+L,text=`${c.q}\n\n${c.op.join(' / ')}\n\n¿Tú qué dices y por qué?`;if(navigator.share){try{await navigator.share({title:c.n,text,url})}catch(e){}}else toast(await copia(text+'\n'+url)?'Pregunta copiada':'No se pudo copiar')},
  retro,cual:v=>{rsel=+v;vLec()},circuito(){circ=mezcla(GRUPOS).slice(0,3).map(g=>g[1].slice().sort((a,b)=>(S.hist[a]||[]).length-(S.hist[b]||[]).length)[0]);juego(circ[0])},sigCirc(){const i=circ.indexOf(jug);if(i<circ.length-1)juego(circ[i+1]);else{circ=null;ir('gym');toast('Circuito terminado')}},
  async debatir(){const c=C[L],n=nota(L);const t=`Quiero debatir una lección. No me des la razón: encuentra el hueco más grande de mi razonamiento, dame el mejor contraargumento y termina con una pregunta difícil.\n\nTema: ${RUTAS[c.p].n}, «${c.n}». ${c.k}\nPregunta: ${c.q}\nMi postura inicial: ${n.pos!=null?c.op[n.pos]:'sin respuesta'}\nArgumento que me costó rebatir: ${n.lente!=null?c.l[n.lente]:'sin elegir'}\nMi crítica: ${n.critica||'-'}\n${c.b[1]}\nMi respuesta: ${n.puente||'-'}\n${c.c}\nMi respuesta: ${n.cierre||'-'}`;toast(await copia(t)?'Copiado. Pégalo en el chat':'No se pudo copiar')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.k&&L&&t.tagName==='TEXTAREA'){nota(L)[t.dataset.k]=t.value;guarda()}else if(t.dataset.obra!=null){S.obras[t.dataset.obra]=t.value;guarda()}});
document.addEventListener('change',async e=>{if(e.target.id!=='sube'||!e.target.files[0])return;try{const d=JSON.parse(await e.target.files[0].text()),ob=x=>x&&typeof x==='object'&&!Array.isArray(x);if(d.v!==1||!ob(d.hechas)||!ob(d.notas)||!Array.isArray(d.enlaces))throw 0;d.enlaces=d.enlaces.filter(x=>C[x.a]&&C[x.b]);if(vistas().length&&!confirm('Esto reemplaza lo que tienes en este teléfono. ¿Seguir?'))return;S=Object.assign(base(),d);guarda();vYo();toast('Respaldo restaurado')}catch(x){toast('Ese archivo no es un respaldo de la baraja')}});
const enlace=()=>{const id=location.hash.slice(1);if(C[id]){abrir(id,0);scrollTo(0,0);return true}};
addEventListener('hashchange',enlace);
if(!enlace())ir('hoy');
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
