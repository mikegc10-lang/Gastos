(() => {
'use strict';
const LLAVE='baraja-aprender-v1', $=s=>document.querySelector(s), app=$('#app');
const C=Object.fromEntries(CARTAS.map((c,i)=>[c.id,Object.assign(c,{num:i+1})]));
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const azar=a=>a[Math.random()*a.length|0];
const base=()=>({v:1,hechas:{},notas:{},enlaces:[],misiones:{},obras:{},gym:{},hist:{},resp:[],ses:[],base:{},ik:{},arg:[],ens:[],ritmo:[],leido:{},mod:{},prac:[],actual:null,tiempo:15});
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
const NAV=[['hoy','Hoy','<path d="M6 3h9l4 4v14H6zM10 11h5M10 15h5"/>'],['temas','Temas','<path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>'],['examen','Evaluar','<path d="M9 3h6v3H9zM15 5h4v16H5V5h4M8.500 13l2.500 2.500 5-5"/>'],['gym','Agilidad','<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>'],['yo','Avance','<path d="M4 3v17h17M8 15l4-5 3 3 5-6"/>']];
function pinta(h,{lec=false}={}){limpiar();limpiar=()=>{};document.body.classList.toggle('lec',lec);app.innerHTML=h;
  $('#nav').innerHTML=NAV.map(n=>`<button data-a="ir" data-v="${n[0]}" ${vista===n[0]?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${n[2]}</svg>${n[1]}</button>`).join('')}
function ir(v){vista=v;({hoy:vHoy,baraja:vBaraja,temas:vTemas,examen:vExamen,mesa:vMesa,gym:vGym,yo:vYo})[v]();scrollTo(0,0)}

function vHoy(){
  const c=sugerida(), n=vistas().length, min=S.tiempo, pe=pendientes(), g=c?c.p:azar(RK), T=SABER[g], ei=T.eras.findIndex((_,i)=>!S.leido[g+i]);
  const botones=[5,15,30].map(m=>`<button class="tab" style="--c:#F3F6F1;--t:#14201D" data-a="tiempo" data-v="${m}" aria-pressed="${m===min}">${m} min</button>`).join('');
  let h=`<div class="pila gr"><div class="pila"><h1>${n||S.resp.length?'¿Cuánto tiempo tienes?':'Aprender en 2027'}</h1>${n||S.resp.length?'':'<p class="sv">Cada día tiene tres partes: aprender sobre un tema, reflexionar con una carta y comprobar lo que ya sabes.</p>'}<div class="fila">${botones}</div></div>`;
  const sinBase=RK.filter(k=>!S.base[k]);
  if(sinBase.length===5)h+=`<section class="zona pila"><span class="pill" style="align-self:flex-start;--c:#F5BE26;--t:#2b1e00">Primero</span><h2>Mide de dónde partes</h2><p>Un diagnóstico de 15 preguntas por tema. Sin él no hay forma de saber cuánto aprendes.</p><button class="b" data-a="examen" data-v="diag:${g}">Diagnóstico de ${RUTAS[g].n}</button></section>`;
  const sm=sigMod(g),aprende=sm?`<section class="zona pila" style="${col(g)}"><p class="sv ch">Aprende · ${RUTAS[g].n}</p><h2>${sm.n}</h2><p>${sm.meta}</p>${chips(sm.id)}<button class="b" data-a="mod" data-v="${sm.id}">${(S.mod[sm.id]||{}).paso?'Seguir el módulo':'Estudiar'}</button></section>`:ei>=0?`<section class="zona pila" style="${col(g)}"><p class="sv ch">Aprende · ${RUTAS[g].n} · ${T.eras[ei][1]}</p><h2>${T.eras[ei][0]}</h2><p>${T.eras[ei][2]}</p><div class="fila"><button class="b" data-a="leeHoy" data-v="${g+ei}">Lo leí</button><button class="lk" data-a="verTema" data-v="${g}">Ver todo el tema</button></div></section>`:'';
  const recuerda=pe.length?`<section class="zona pila"><p class="sv ch">Recuerda</p><h2>${pe.length} ${pe.length===1?'pregunta toca':'preguntas tocan'} hoy</h2><p>Cosas que ya viste, de vuelta con días de distancia. Unos dos minutos.</p><button class="b" data-a="examen" data-v="repaso:">Repasar</button></section>`:'';
  if(min===5)h+=recuerda||aprende||`<section class="zona pila"><h2>Un reto corto</h2><p>Un minuto y medio para pensar rápido.</p><button class="b" data-a="juegoAzar">Jugar</button></section>`;
  else{
    h+=aprende;
    if(c){const b=C[c.b[0]], sigue=nota(c.id).paso>0;
      h+=`<p class="sv ch" style="margin-bottom:-14px">Reflexiona</p><section class="mano">${carta(c.id)}<div class="pila"><p class="sv">Carta ${c.num} · ${RUTAS[c.p].n}</p><h2>${c.q}</h2></div></section>
      <button class="b a" data-a="abrir" data-v="${c.id}">${sigue?'Seguir donde me quedé':'Voltear la carta'}</button>
      <section class="zona fila" style="flex-wrap:nowrap;gap:16px">${carta(b.id,'abrir','min')}<div><h3>${RUTAS[b.p].n} acompaña</h3><p class="sv ch" style="margin-top:6px">Al final unes las dos cartas.</p></div></section>
      <button class="lk sv" data-a="ir" data-v="baraja">Prefiero elegir otra carta</button>`}
    h+=recuerda;
    if(min===30&&n>=2)h+=`<section class="zona pila"><h2>Reencuentro</h2><p>Dos cartas que ya viste, con una pregunta que no habías contestado.</p><button class="b" data-a="azarPar">Repartir dos cartas</button></section>`;
    if(min===30&&!pe.length)h+=`<section class="zona pila"><h2>Para rematar</h2><p>Un juego de agilidad de un minuto.</p><button class="b s" data-a="juegoAzar">Jugar</button></section>`}
  h+=`</div>`;pinta(h)}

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
  if(p===5)h=`<section class="clave pila" style="gap:8px"><p class="sv ch">Para recordar</p><h2>${c.num}. ${c.n}</h2><p>${c.k}</p><ul style="margin:0;padding-left:20px">${c.i.map(x=>`<li>${x[0]}</li>`).join('')}</ul><p class="sv ch">Mañana te preguntaré por esta carta en el repaso.</p></section><h1>${c.q}</h1><p>Esta fue la pregunta del inicio. Dijiste: <b>${n.pos!=null?c.op[n.pos]:'nada todavía'}</b>. ¿Y ahora?</p><div class="fila">${['Sigo igual','Cambié','Se complicó'].map((o,i)=>`<button class="op" style="flex:1;min-width:30%;text-align:center;padding:12px 8px;width:auto" data-a="fin" data-v="${i}" aria-pressed="${n.fin===i}">${o}</button>`).join('')}</div>
    ${ta('cierre',c.c,'Esta respuesta es solo para ti')}${btnRetro('cierre')}
    <section class="dato"><b>Misión fuera de la pantalla.</b> ${c.m}</section>
    <section class="idea"><h3>Para seguir</h3><p>${c.r}</p></section>
    <section class="idea pila" style="gap:8px"><h3>Con alguien más</h3><button class="op" data-a="compartir">Mandarle esta pregunta a alguien</button><a class="op" href="https://claude.ai/new" target="_blank" rel="noopener" data-a="debatir" style="text-decoration:none">Copiar todo y abrir Claude para debatirlo</a></section>`;
  if(p>0&&p<5)h=`<aside class="recu"><small>Carta ${c.num} · ${c.n}</small><b>${c.q}</b><span>${n.pos!=null?'Al inicio dijiste: '+c.op[n.pos]:'Todavía no tomas postura.'}</span></aside>`+h;
  pinta(`<header class="cab" style="${col(c.p)}"><div><button class="x" data-a="cerrar" aria-label="Guardar y salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="pasos">${PASOS.map((x,i)=>`<button data-a="paso" data-v="${i}" class="${i<=p?'v':''}" aria-label="${x}" ${i===p?'aria-current="step"':''}><i></i></button>`).join('')}</div></div></header>
  <div class="pila entra" style="gap:18px;${col(c.p)}">${h}</div><footer class="pie"><div>${p?'<button class="b s" data-a="atras">Atrás</button>':''}<button class="b" data-a="sigue">${p===5?(S.hechas[L]?'Guardar cambios':'Quedarme con la carta'):'Seguir'}</button></div></footer>`,{lec:true});
  if(p===2)reto($('#reto'),rsel?EXTRA[L].g:c.g,n)}
const irPaso=p=>{rsel=0;nota(L).paso=p;guarda();vLec();scrollTo(0,0)};
function terminar(){
  const c=C[L],n=nota(L),b=c.b[0],nueva=!S.hechas[L];
  if(nueva)S.hechas[L]={f:hoy(),t:Date.now()};
  const t=(n.puente||'').trim(), ya=S.enlaces.find(e=>e.o===L);
  if(t){if(ya)ya.t=t;else S.enlaces.push({a:L,b,t,f:hoy(),o:L})}
  S.actual=null;n.paso=0;guarda();const id=L;L=null;history.replaceState(null,'',location.pathname);if(nueva&&!S.ik['k:'+id])S.ik['k:'+id]={b:0,due:enDias(1),last:hoy(),lastOk:false};guarda();ir(nueva?'hoy':'temas');toast(nueva?`«${C[id].n}» ya es tuya`:'Cambios guardados')}

/* ── retroalimentación: revisa la forma y muestra un contraste escrito para cada carta ── */
const btnRetro=k=>`<div class="pila" style="margin-top:12px;gap:12px"><button class="b a" style="background:var(--tinta);color:#fff" data-a="retro" data-v="${k}">Dame retroalimentación</button><div id="r_${k}" aria-live="polite"></div></div>`;
const plano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function revisa(t){const s=plano(t),pal=s.match(/[a-z0-9ñ]+/g)||[],bien=[],falta=[];
  const razon=/\b(porque|ya que|puesto que|por eso|debido|pues|entonces|asi que)\b/.test(s),caso=/\b(por ejemplo|como cuando|una vez|ayer|mi (mama|papa|amig|jefe|abuel|herman|trabajo)|cuando (yo|me|mi|fui|era|un|una|alguien))|\d/.test(s),abm=s.match(/\b(siempre|nunca|todos|todas|nadie|jamas|nada|todo el mundo)\b/),matiz=/\b(aunque|pero|sin embargo|depende|salvo|excepto|a veces|quiza|tal vez|no siempre)\b/.test(s);
  if(razon)bien.push('Das una razón, no solo una opinión.');else falta.push('Falta el porqué. Termina esta frase: «Lo creo porque…».');
  if(caso)bien.push('Aterrizas en un caso concreto.');else falta.push('Pon un caso real: quién, cuándo, qué pasó.');
  if(abm)falta.push(`Usaste «${abm[0]}». ¿Se te ocurre una sola excepción?`);
  if(matiz)bien.push('Reconoces un límite o un matiz.');else if(!abm)falta.push('¿En qué caso no se cumpliría lo que dices?');
  return {n:pal.length,bien,falta:falta.slice(0,2),razon,caso,matiz,abs:abm&&abm[0],s:razon+caso+matiz+!abm}}
function retro(k){const t=(nota(L)[k]||'').trim(),el=$('#r_'+k);if(!t)return toast('Escribe algo primero');const c=C[L],n=nota(L),x=EXTRA[L],r=revisa(t);
  if(r.n>=6){S.arg.push({r:c.p,s:r.s,d:hoy()});guarda()}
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
  pinta(`<div class="pila gr"><div><h1>Tu avance</h1><p class="sv" style="margin-top:8px">${v.length?`${v.length} de 40 cartas, ${S.enlaces.length} ${S.enlaces.length===1?'conexión':'conexiones'}. ${cam?`En ${cam} cambiaste de opinión o se te complicó: eso es aprender.`:''}`:'Aquí se junta todo lo que escribas.'}</p></div>
  ${estadisticas()}<button class="b s a" data-a="ir" data-v="mesa">Ver la mesa de conexiones</button><h2 style="margin-top:10px">Tu cuaderno</h2>
  ${pend.length?`<section class="pila"><h2>Misiones afuera</h2>${pend.slice(0,4).map(c=>`<div class="zona pila"><p><b>${c.n}.</b> ${c.m}</p><button class="b s" data-a="mision" data-v="${c.id}">Ya la hice</button></div>`).join('')}</section>`:''}
  <section class="pila"><h2>Plan 2027</h2><p class="sv">Diez cartas por etapa: menos de una por semana. Si vas más rápido, adelante; si te atrasas, no debes nada.</p>${ETAPAS.map((e,i)=>`<details ${i===et?'open':''}><summary>${e.n}, ${e.m} (${v.filter(c=>c.e===i).length} de 10)</summary><div class="pila" style="padding-bottom:18px"><p>${e.f}</p><p><b>Obra de la etapa: ${e.o}.</b> ${e.od}</p><textarea data-obra="${i}" aria-label="Cómo te fue con ${e.o}" placeholder="¿Qué hiciste y cómo salió?">${esc(S.obras[i])}</textarea></div></details>`).join('')}</section>
  ${v.length||S.sueltas?`<section><h2 style="margin-bottom:14px">Lo que has escrito</h2>${v.slice().reverse().map(c=>{const n=nota(c.id),t=[['Crítica',n.critica],['Puente con '+C[c.b[0]].n,n.puente],[c.c,n.cierre],...(c.g.t==='crono'?c.g.x.map((x,i)=>[x,(n.crono||[])[i]]):[])].filter(x=>x[1]);return `<details><summary>${c.n}</summary><div class="pila" style="padding-bottom:16px">${t.length?t.map(x=>`<div class="nota"><b>${x[0]}</b>\n${esc(x[1])}</div>`).join(''):'<p class="sv">No escribiste nada en esta carta.</p>'}<button class="lk" data-a="abrir" data-v="${c.id}">Volver a la carta</button></div></details>`}).join('')}${(S.sueltas||[]).length?`<details><summary>Agilidad mental</summary><div class="pila" style="padding-bottom:16px">${S.sueltas.slice().reverse().map(x=>`<div class="nota"><b>${esc(x.q)}</b>\n${esc(x.t)}</div>`).join('')}</div></details>`:''}</section>`:''}
  <section class="pila"><h2>Tus datos</h2><p class="sv">Todo se guarda solo en este teléfono. Saca un respaldo de vez en cuando.</p><div class="fila"><button class="b s" data-a="respaldo">Guardar respaldo</button><label class="b s" style="cursor:pointer">Restaurar<input type="file" id="sube" accept=".json,application/json" style="position:absolute;width:1px;height:1px;opacity:0"></label></div><a class="lk" href="flujo/" style="display:flex;align-items:center">Abrir Flujo, mis finanzas</a><p class="sv ch" id="ver">${verTxt()}</p><button class="b s" data-a="buscaAct">Buscar actualización</button></section></div>`)}
async function respaldo(){const txt=JSON.stringify(S,null,1),nom='baraja-respaldo-'+hoy()+'.json';try{const f=new File([txt],nom,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const copia=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){return false}};

/* ═════════ SABER, EVALUACIÓN Y MEDICIÓN ═════════ */
const RK=Object.keys(RUTAS), DIA=864e5;
const aDia=d=>Math.round(new Date(d+'T12:00').getTime()/DIA), enDias=n=>{const d=new Date(Date.now()+n*DIA);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const may=s=>s[0].toUpperCase()+s.slice(1), pct=x=>Math.round(x*100)+' %';
/* banco de preguntas: se arma solo a partir del contenido de cada tema y de las cartas */
const BANCO={},ITEM={};
RK.forEach(r=>{const T=SABER[r],it=[],otros=(arr,x,k)=>mezcla(arr.filter(y=>y!==x).map(y=>y[k])).filter((v,i,a)=>a.indexOf(v)===i&&v!==x[k]).slice(0,3);
  const op=(ok,dist)=>mezcla([ok,...dist]);
  T.hitos.forEach((h,i)=>{
    it.push({id:`h:${r}:${i}`,r,t:'Línea del tiempo',mk:()=>({q:`¿Cuándo pasó esto? ${h[2]}.`,ok:h[1],ops:op(h[1],otros(T.hitos,h,1)),ex:`${h[1]}: ${h[2]}.`})});
    it.push({id:`o:${r}:${i}`,r,t:'Línea del tiempo',mk:()=>{const o=azar(T.hitos.filter(x=>x!==h&&Math.abs(x[0]-h[0])>=(Math.min(Math.abs(x[0]),Math.abs(h[0]))<0||h[0]<0||x[0]<0?300:8))),pri=o[0]<h[0]?o:h;return{q:'¿Qué pasó primero?',ok:pri[2],ops:mezcla([h[2],o[2]]),ex:`${pri[2]} (${pri[1]}). Lo otro fue en ${(pri===h?o:h)[1]}.`}}})});
  T.refs.forEach((x,i)=>it.push({id:`p:${r}:${i}`,r,t:'Referentes',mk:()=>({q:`¿Quién ${x[2]}?`,ok:x[0],ops:op(x[0],otros(T.refs,x,0)),ex:`${x[0]} (${x[1]}) ${x[2]}.`})}));
  T.persp.forEach((x,i)=>it.push({id:`v:${r}:${i}`,r,t:'Perspectivas',mk:()=>({q:`¿Qué perspectiva dice esto? ${x[1]}`,ok:x[0],ops:op(x[0],otros(T.persp,x,0)),ex:`${x[0]}: ${x[1]}`})}));
  T.conc.forEach((x,i)=>it.push({id:`c:${r}:${i}`,r,t:'Conceptos',mk:()=>({q:`¿Qué concepto es? ${x[1]}.`,ok:x[0],ops:op(x[0],otros(T.conc,x,0)),ex:`${x[0]}: ${x[1]}.`})}));
  const cs=CARTAS.filter(c=>c.p===r);
  cs.forEach(c=>it.push({id:`k:${c.id}`,r,t:'Cartas',carta:c.id,mk:()=>({q:`¿Qué carta enseña esto? «${c.k}»`,ok:c.n,ops:op(c.n,mezcla(cs.filter(y=>y!==c)).slice(0,3).map(y=>y.n)),ex:`Carta ${c.num}, «${c.n}»: ${c.k}`,abre:c.id})}));
  BANCO[r]=it;it.forEach(x=>ITEM[x.id]=x)});
MODULOS.forEach(m=>m.q.forEach((q,i)=>{const x={id:`m:${m.id}:${i}`,r:m.r,t:'Módulo '+m.n,mk:()=>({q:q[0],ok:q[1],ops:mezcla([q[1],...q[2]]),ex:q[3]})};BANCO[m.r].push(x);ITEM[x.id]=x}));
window.__banco=ITEM;
/* repaso espaciado: 1, 3, 7, 21 y 60 días */
const INT=[1,3,7,21,60];
function registra(id,ok,c,m){const x=ITEM[id],p=S.ik[id],d=hoy();
  const rt=!!(p&&p.lastOk&&aDia(d)-aDia(p.last)>=7);
  S.resp.push({i:id,r:x.r,ok,c,m,d,rt});
  const b=ok?Math.min(5,(p?p.b:0)+1):0;S.ik[id]={b,due:enDias(ok?INT[b-1]:1),last:d,lastOk:ok}}
const pendientes=()=>{const d=aDia(hoy());return Object.entries(S.ik).filter(([id,x])=>ITEM[id]&&aDia(x.due)<=d).sort((a,b)=>aDia(a[1].due)-aDia(b[1].due)).map(x=>ITEM[x[0]])};
/* estadística */
const wilson=(k,n)=>{if(!n)return[0,1];const z=1.96,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[Math.max(0,c-h),Math.min(1,c+h)]};
const fdn=x=>{const t=1/(1+.2316419*Math.abs(x)),y=.3989423*Math.exp(-x*x/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-y:y};
const pMejora=(k1,n1,k2,n2)=>{const p=(k1+k2)/(n1+n2),se=Math.sqrt(p*(1-p)*(1/n1+1/n2));return se?1-fdn((k2/n2-k1/n1)/se):1};
const aciertos=a=>a.filter(x=>x.ok).length;
function medida(r){const R=S.resp.filter(x=>x.r===r),dg=R.filter(x=>x.m==='diag'),ac=R.filter(x=>x.m==='tema'||x.m==='general').slice(-45),rt=R.filter(x=>x.rt),dom=BANCO[r].filter(x=>(S.ik[x.id]||{}).b>=3).length;
  let ver=null;
  if(dg.length&&ac.length){const k1=aciertos(dg),k2=aciertos(ac),p=pMejora(k1,dg.length,k2,ac.length),dif=k2/ac.length-k1/dg.length;
    ver=ac.length<20?['Faltan datos',`Llevas ${ac.length} respuestas de examen después del diagnóstico. Con menos de 20 cualquier cambio puede ser azar.`]:
      p<.05?['Mejora comprobada',`Subiste ${Math.round(dif*100)} puntos. Con estos datos, la probabilidad de que sea suerte es ${p<.001?'menor a 0.1 %':'de '+(p*100).toFixed(1)+' %'}.`]:
      dif>0?['Mejora probable',`Vas ${Math.round(dif*100)} puntos arriba, pero todavía podría ser azar (${(p*100).toFixed(0)} % de probabilidad). Unos exámenes más lo aclaran.`]:
      ['Sin mejora todavía','Tus resultados están igual o por debajo de tu punto de partida. Revisa los errores del último examen y la sección de historia.']}
  return {dg,ac,rt,dom,ver}}
function grafica(r){const ss=S.ses.filter(s=>s.r===r&&(s.m==='diag'||s.m==='tema')).slice(-10);if(!ss.length)return '';
  const W=320,H=130,x=i=>30+(ss.length===1?130:i*(280/(ss.length-1))),y=v=>10+(1-v)*100,b=S.base[r],c=RUTAS[r].c;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Aciertos por examen en ${RUTAS[r].n}">${[0,.5,1].map(v=>`<line x1="26" x2="314" y1="${y(v)}" y2="${y(v)}" stroke="#1D6356"/><text x="0" y="${y(v)+4}" fill="#A9CBBF" font-size="11">${v*100}%</text>`).join('')}
  ${b?`<line x1="26" x2="314" y1="${y(b.k/b.n)}" y2="${y(b.k/b.n)}" stroke="#A9CBBF" stroke-dasharray="4 4"/>`:''}
  ${ss.map((s,i)=>{const [lo,hi]=wilson(s.k,s.n);return `<line x1="${x(i)}" x2="${x(i)}" y1="${y(hi)}" y2="${y(lo)}" stroke="${c}" stroke-width="2"/><circle cx="${x(i)}" cy="${y(s.k/s.n)}" r="5" fill="${s.m==='diag'?'#0C3B33':c}" stroke="${c}" stroke-width="2.5"/>`}).join('')}
  <polyline fill="none" stroke="${c}" stroke-width="1.5" points="${ss.map((s,i)=>x(i)+','+y(s.k/s.n)).join(' ')}"/></svg>`}
function estadisticas(){
  const R=S.resp.filter(x=>x.m!=='diag'||1), cal=[2,1,0].map(c=>{const a=S.resp.filter(x=>x.c===c);return[a.length,aciertos(a)]});
  const sec=RK.map(r=>{const m=medida(r),b=S.base[r],ac=m.ac,[lo,hi]=wilson(aciertos(ac),ac.length),ens=S.ens.filter(x=>x.r===r);
    if(!b)return `<section class="zona pila" style="${col(r)}"><div class="fila entre"><h2>${RUTAS[r].n}</h2><span class="pill">Sin medir</span></div><p>Primero mide de dónde partes: 15 preguntas al azar, unos 5 minutos.</p><button class="b" data-a="examen" data-v="diag:${r}">Hacer el diagnóstico</button></section>`;
    return `<section class="zona pila" style="${col(r)}"><div class="fila entre"><h2>${RUTAS[r].n}</h2><span class="pill">${m.ver?m.ver[0]:'Falta un examen'}</span></div>
    <div class="kpi"><div><span class="sv ch">Punto de partida</span><b>${pct(b.k/b.n)}</b><span class="sv ch">${b.k} de ${b.n}, el ${b.d.slice(8)}/${b.d.slice(5,7)}</span></div><div><span class="sv ch">Ahora</span><b>${ac.length?pct(aciertos(ac)/ac.length):'—'}</b><span class="sv ch">${ac.length?`entre ${pct(lo)} y ${pct(hi)}`:'haz un examen del tema'}</span></div></div>
    ${grafica(r)}<p>${m.ver?m.ver[1]:'Haz un examen del tema para comparar con tu diagnóstico.'}</p>
    <p class="sv ch">Sabes de verdad ${m.dom} de ${BANCO[r].length} preguntas del tema (acertadas varias veces, con días de distancia).${m.rt.length?` Recuerdas ${pct(aciertos(m.rt)/m.rt.length)} de lo que repasas después de una semana o más (${m.rt.length} casos).`:''}${ens.length?` Prueba escrita: ${ens[ens.length-1].s} de 6${ens.length>1?`, la primera fue ${ens[0].s}`:''}.`:''}</p>
    <button class="b s" data-a="examen" data-v="tema:${r}">Examen de ${RUTAS[r].n}</button></section>`}).join('');
  const nc=['Seguro','Dudo','Adivino'];
  const calib=cal[0][0]+cal[1][0]+cal[2][0]>=10?`<section class="zona pila"><h2>¿Sabes lo que sabes?</h2><p class="sv">Cuántas aciertas según lo seguro que dijiste estar.</p>${cal.map((v,i)=>v[0]?`<div><div class="fila entre"><span>${nc[i]}</span><b>${pct(v[1]/v[0])} de ${v[0]}</b></div><div class="barra" style="--c:#F5BE26;margin-top:4px"><i style="width:${v[1]/v[0]*100}%"></i></div></div>`:'').join('')}<p>${cal[0][0]>=5&&cal[0][1]/cal[0][0]<.85?'Cuando dices «seguro» fallas más de lo que crees. Antes de contestar, pregúntate de dónde lo sabes.':cal[2][0]>=5&&cal[2][1]/cal[2][0]>.5?'Cuando dices que adivinas, aciertas más de la mitad: sabes más de lo que crees.':'Tu seguridad coincide bastante con lo que de verdad sabes. Esa es una habilidad en sí misma.'}</p></section>`:'';
  const arg=S.arg.length>=6?(()=>{const a=S.arg.slice(0,5),z=S.arg.slice(-5),m=v=>v.reduce((s,x)=>s+x.s,0)/v.length;return `<section class="zona pila"><h2>Cómo argumentas</h2><div class="kpi"><div><span class="sv ch">Primeras 5 respuestas</span><b>${m(a).toFixed(1)} de 4</b></div><div><span class="sv ch">Últimas 5</span><b>${m(z).toFixed(1)} de 4</b></div></div><p class="sv ch">Cuenta si das razón, caso concreto y matiz, y si evitas absolutos. Mide la forma, no si tienes razón.</p></section>`})():'';
  const rit=S.ritmo.length?`<section class="zona pila" style="${col('r')}"><h2>Precisión de ritmo</h2><div class="kpi"><div><span class="sv ch">Primera prueba</span><b>${S.ritmo[0].p} %</b><span class="sv ch">desvío ${S.ritmo[0].sd} ms</span></div><div><span class="sv ch">Última</span><b>${S.ritmo[S.ritmo.length-1].p} %</b><span class="sv ch">desvío ${S.ritmo[S.ritmo.length-1].sd} ms</span></div></div><p class="sv ch">Porcentaje de golpes a menos de 60 ms de tu propio pulso. El desvío mide qué tan parejo eres: entre más bajo, mejor. No penaliza el retraso fijo de bocinas o audífonos.</p></section>`:'';
  const ag=Object.entries(JUEGOS).map(([k,j])=>{const h=S.hist[k]||[];if(h.length<4)return '';const m=v=>v.reduce((s,x)=>s+x,0)/v.length,a=m(h.slice(0,3)),z=m(h.slice(-3));return `<div class="fila entre"><span>${j[0]}</span><b>${a.toFixed(1)} → ${z.toFixed(1)}</b></div>`}).join('');
  return `${sec}${practica()}${calib}${arg}${rit}${ag?`<section class="zona pila"><h2>Agilidad</h2><p class="sv ch">Promedio de tus primeras 3 rondas contra las últimas 3. En Dos atrás y Mostrador la dificultad sube contigo: mantener el puntaje ya es mejorar.</p>${ag}</section>`:''}
  <details><summary>Cómo se mide</summary><div class="pila ch" style="padding-bottom:16px"><p>Cada examen saca preguntas al azar de todo el tema, no solo de lo que ya estudiaste. Así la medición no se hace trampa.</p><p><b>Punto de partida</b> es tu diagnóstico. <b>Ahora</b> usa tus últimas 45 respuestas de examen. El rango («entre… y…») es donde probablemente está tu nivel real, con 95 % de confianza. Con pocas preguntas es ancho.</p><p><b>Mejora comprobada</b> aparece cuando la diferencia con tu diagnóstico difícilmente sería suerte (prueba de dos proporciones, menos de 5 % de probabilidad).</p><p><b>Saber de verdad</b> es acertar una pregunta tres veces seguidas, con días de distancia entre cada una.</p><p>Lo que no mide: si tus ideas son buenas, si rapeas con estilo o si ligas mejor. Eso se ve en tus escritos, en tus grabaciones y en las misiones de afuera.</p></div></details>`}

/* ── temas ── */
let sub='modulos';
function vTemas(){
  const f=filtro,T=SABER[f],cs=CARTAS.filter(c=>c.p===f),tb=[['modulos','Estudio'],['historia','Historia'],['hitos','Hitos'],['refs','Referentes'],['ideas','Ideas'],['cartas','Cartas']];
  let h=`<div class="pila gr"><div class="pila"><h1>Temas</h1><div class="tabs">${RK.map(k=>`<button class="tab" style="${col(k)}" data-a="filtro" data-v="${k}" aria-pressed="${k===f}">${RUTAS[k].n}</button>`).join('')}</div></div>
  <section class="pila" style="${col(f)}"><p>${T.intro}</p><div class="tabs">${tb.map(t=>`<button class="tab osc2" data-a="sub" data-v="${t[0]}" aria-pressed="${sub===t[0]}">${t[1]}</button>`).join('')}</div></section><div class="pila gr" style="${col(f)}">`;
  if(sub==='modulos')h+=`<p class="sv">Cinco módulos para aprender a fondo y practicar. Cada uno: lectura, ejemplo resuelto, práctica, preguntas, enseñar y un reto real.</p><div class="lista">${MODULOS.filter(m=>m.r===f).map((m,i)=>`<button data-a="mod" data-v="${m.id}"><span class="nmod">${i+1}</span><span><b>${m.n}</b><span class="sv">${m.meta}</span>${chips(m.id)}</span></button>`).join('')}</div>`;
  if(sub==='historia')h+=T.eras.map((e,i)=>`<section class="era pila" style="gap:8px"><p class="sv ch">${e[1]}</p><h2>${e[0]}</h2><p>${e[2]}</p><button class="lk sv" data-a="leido" data-v="${i}" aria-pressed="${!!S.leido[f+i]}">${S.leido[f+i]?'Leído':'Marcar como leído'}</button></section>`).join('');
  if(sub==='hitos')h+=`<ol class="linea">${T.hitos.map(x=>`<li><b>${x[1]}</b>${x[2]}</li>`).join('')}</ol>`;
  if(sub==='refs')h+=`<div class="pila">${T.refs.map(x=>`<section class="era"><h3>${x[0]}</h3><p class="sv ch">${x[1]}</p><p style="margin-top:4px">${may(x[2])}.</p></section>`).join('')}</div>`;
  if(sub==='ideas')h+=`<section class="pila"><h2>Perspectivas</h2><p class="sv">Formas distintas de explicar el mismo tema. Ninguna gana sola.</p>${T.persp.map(x=>`<div class="era"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</section><section class="pila"><h2>Conceptos clave</h2><dl class="dic">${T.conc.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}.</dd>`).join('')}</dl></section>`;
  if(sub==='cartas')h+=`<div class="reja">${cs.map(c=>`<div>${carta(c.id)}<p>${c.k}</p></div>`).join('')}</div>`;
  h+=`</div><section class="zona pila" style="${col(f)}"><h2>¿Ya lo sabes?</h2><p>${S.base[f]?'Un examen de 15 preguntas al azar dice si mejoraste desde tu diagnóstico.':'Antes de leer, haz el diagnóstico: así después puedes comprobar cuánto aprendiste.'}</p><button class="b" data-a="examen" data-v="${S.base[f]?'tema':'diag'}:${f}">${S.base[f]?'Examen de '+RUTAS[f].n:'Diagnóstico de '+RUTAS[f].n}</button></section></div>`;
  pinta(h)}
const vBaraja=()=>{sub='cartas';vTemas()};

/* ── evaluación ── */
const MODO={diag:'Diagnóstico',tema:'Examen',general:'Examen general',repaso:'Repaso'};
let EX=null;
function vExamen(){const sb=RK.filter(k=>!S.base[k]),pe=pendientes().length,ult=r=>{const s=S.ses.filter(x=>x.r===r&&x.m!=='repaso').pop();return s?` · último ${pct(s.k/s.n)}`:''};
  pinta(`<div class="pila gr"><div><h1>Evaluación</h1><p class="sv" style="margin-top:8px">Preguntas al azar, sin pistas ni respuestas hasta el final. Así se mide lo que sabes y no lo que recuerdas de hace un minuto.</p></div>
  ${sb.length?`<section class="zona pila"><h2>Diagnóstico inicial</h2><p>Contesta 15 preguntas de un tema antes de estudiarlo. Sacar poco está bien: es tu punto de partida y contra él se mide tu avance.</p><div class="fila">${sb.map(k=>`<button class="tab" style="${col(k)}" data-a="examen" data-v="diag:${k}">${RUTAS[k].n}</button>`).join('')}</div></section>`:''}
  <section class="zona pila"><h2>Repaso de hoy</h2><p>${pe?`Te tocan ${pe} ${pe===1?'pregunta':'preguntas'} que viste hace días. Recordar con espacio es lo que fija la memoria.`:'Nada pendiente. Las preguntas que contestes en exámenes y las cartas que termines regresan aquí con días de distancia.'}</p>${pe?'<button class="b" data-a="examen" data-v="repaso:">Repasar</button>':''}</section>
  <section class="pila"><h2>Exámenes</h2><div class="lista">${RK.filter(k=>S.base[k]).map(k=>`<button data-a="examen" data-v="tema:${k}" style="${col(k)}">${ico(CARTAS.find(c=>c.p===k).id)}<span><b>${RUTAS[k].n}</b><span class="sv">15 preguntas${ult(k)}</span></span></button>`).join('')}<button data-a="examen" data-v="general:" style="--c:#F3F6F1">${ico('h3')}<span><b>Examen general</b><span class="sv">20 preguntas, 4 de cada tema</span></span></button></div></section>
  <section class="pila"><h2>Pruebas de habilidad</h2><div class="lista"><button data-a="ensayo" data-v="${azar(RK)}" style="--c:#F3F6F1">${ico('a8')}<span><b>Prueba escrita</b><span class="sv">Una pregunta de desarrollo, calificada con rúbrica de 6 puntos.</span></span></button><button data-a="ritmo" style="${col('r')}">${ico('r1')}<span><b>Prueba de ritmo</b><span class="sv">Toca en cada golpe y mide tu precisión en milisegundos.</span></span></button></div></section></div>`)}
function empieza(modo,r){
  let it=modo==='general'?RK.flatMap(k=>mezcla(BANCO[k]).slice(0,4)):modo==='repaso'?pendientes().slice(0,8):mezcla(BANCO[r]).slice(0,15);
  if(!it.length)return toast('No hay preguntas pendientes');
  EX={modo,r:r||null,items:mezcla(it).map(x=>Object.assign({id:x.id,r:x.r,t:x.t},x.mk())),i:0,res:[],sel:null};L=null;scrollTo(0,0);vPregunta()}
function vPregunta(){const e=EX,x=e.items[e.i];
  pinta(`<header class="cab" style="${col(x.r)}"><div><button class="x" data-a="salExam" aria-label="Salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><b style="flex:1">${MODO[e.modo]}${e.r?' de '+RUTAS[e.r].n:''}</b><span>${e.i+1} de ${e.items.length}</span></div></header>
  <div class="pila entra" style="gap:14px;${col(x.r)}"><p class="sv ch">${RUTAS[x.r].n} · ${x.t}</p><h2>${x.q}</h2><div class="pila" style="gap:10px">${x.ops.map((o,k)=>`<button class="op" data-a="elige" data-v="${k}">${o}</button>`).join('')}</div><div id="conf" class="pila"></div></div>`,{lec:true})}
const A2={
  examen(v){const [m,r]=v.split(':');empieza(m,r)},
  elige(v,b){if(EX.listo)return;EX.sel=+v;b.parentNode.querySelectorAll('.op').forEach(o=>o.setAttribute('aria-pressed',o===b));
    $('#conf').innerHTML=`<p class="et">¿Qué tan seguro estás?</p><div class="fila" style="flex-wrap:nowrap">${['Seguro','Dudo','Adivino'].map((c,i)=>`<button class="op" style="text-align:center;padding:12px 4px" data-a="conf" data-v="${2-i}">${c}</button>`).join('')}</div>`},
  conf(v){const e=EX,x=e.items[e.i];if(e.listo)return;const ok=x.ops[e.sel]===x.ok;e.res.push({x,ok,c:+v,tu:x.ops[e.sel]});
    if(e.modo==='repaso'){e.listo=true;registra(x.id,ok,+v,'repaso');guarda();document.querySelectorAll('[data-a="elige"]').forEach(o=>{o.disabled=true;if(o.textContent===x.ok)o.classList.add('ok');else if(o.getAttribute('aria-pressed')==='true')o.classList.add('no')});
      $('#conf').innerHTML=`<div class="fb ${ok?'ok':'no'} entra"><b>${ok?'Correcto.':'No era.'}</b> ${x.ex}</div><button class="b a" style="background:var(--tinta);color:#fff" data-a="sigP">Siguiente</button>`}else A2.sigP()},
  sigP(){const e=EX;e.listo=false;e.sel=null;e.i++;if(e.i>=e.items.length)cierra();else{vPregunta();scrollTo(0,0)}},
  salExam(){const e=EX;if(e.modo!=='repaso'&&e.res.length&&!confirm('¿Salir? Este examen no se guardará.'))return;EX=null;ir(vista)},
  ensayo:v=>vEnsayo(v),ritmo:()=>vRitmo(),califica,
  sub(v){sub=v;vTemas()},leido(v){const k=filtro+v;if(S.leido[k])delete S.leido[k];else S.leido[k]=hoy();guarda();const y=scrollY;vTemas();scrollTo(0,y)},
  async claudeEns(){const t=($('#ens')||{}).value||'';toast(await copia(`Califica mi respuesta como profesor exigente. Dame calificación del 1 al 10, los errores de datos que encuentres, lo que le falta y una versión mejor del párrafo más débil.\n\nPregunta: ${ENS.q}\n\nMi respuesta:\n${t}`)?'Copiado. Pégalo en el chat':'No se pudo copiar')}
};
function cierra(){const e=EX,k=e.res.filter(x=>x.ok).length,n=e.res.length;
  if(e.modo!=='repaso'){e.res.forEach(x=>registra(x.x.id,x.ok,x.c,e.modo));S.ses.push({d:hoy(),m:e.modo,r:e.r,k,n});if(e.modo==='diag')S.base[e.r]={k,n,d:hoy()};guarda()}
  const [lo,hi]=wilson(k,n),b=e.r&&S.base[e.r],m=e.r&&e.modo==='tema'?medida(e.r):null,mal=e.res.filter(x=>!x.ok);
  pinta(`<div class="pila gr"><div class="pila"><p class="sv">${MODO[e.modo]}${e.r?' de '+RUTAS[e.r].n:''}</p><h1>${k} de ${n}</h1>
  ${e.modo==='repaso'?'<p>Lo que acertaste vuelve en más días; lo que fallaste, mañana.</p>':`<p>Tu nivel real probablemente está entre <b>${pct(lo)}</b> y <b>${pct(hi)}</b>.</p>`}
  ${e.modo==='diag'?'<p>Este es tu punto de partida. Ahora lee la historia y los hitos del tema, haz algunas cartas y vuelve en una o dos semanas.</p>':''}
  ${m&&m.ver?`<div class="zona pila" style="${col(e.r)}"><span class="pill" style="align-self:flex-start">${m.ver[0]}</span><p>Diagnóstico: ${pct(b.k/b.n)}. ${m.ver[1]}</p></div>`:''}</div>
  ${mal.length&&e.modo!=='repaso'?`<section class="pila"><h2>Lo que fallaste</h2>${mal.map(x=>`<div class="zona pila" style="gap:6px"><p class="sv ch">${x.x.q}</p><p>Dijiste: ${x.tu}</p><p><b>${x.x.ex}</b></p>${x.x.abre?`<button class="lk" data-a="abrir" data-v="${x.x.abre}">Abrir la carta</button>`:''}</div>`).join('')}</section>`:''}
  <div class="pila"><button class="b a" data-a="ir" data-v="yo">Ver mi avance</button><button class="b s a" data-a="ir" data-v="examen">Volver a evaluación</button></div></div>`);
  EX=null;vista='examen';scrollTo(0,0)}

/* prueba escrita */
let ENS=null;
function vEnsayo(r){ENS={r,q:azar(SABER[r].ensayos)};
  pinta(`<header class="cab" style="${col(r)}"><div><button class="x" data-a="ir" data-v="examen" aria-label="Salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><b style="flex:1">Prueba escrita · ${RUTAS[r].n}</b></div></header>
  <div class="pila entra" style="gap:16px;${col(r)}"><div class="tabs">${RK.map(k=>`<button class="tab osc" data-a="ensayo" data-v="${k}" aria-pressed="${k===r}">${RUTAS[k].n}</button>`).join('')}</div><h2>${ENS.q}</h2><p class="sv">Mínimo 60 palabras. Usa nombres, fechas o conceptos del tema: la rúbrica los busca.</p><textarea id="ens" style="min-height:220px" aria-label="Tu respuesta"></textarea><p class="sv ch" id="cuenta">0 palabras</p><button class="b a" style="background:var(--tinta);color:#fff" data-a="califica">Calificar</button><div id="res"></div></div>`,{lec:true});
  const t=$('#ens');t.oninput=()=>{$('#cuenta').textContent=(plano(t.value).match(/[a-z0-9ñ]+/g)||[]).length+' palabras'}}
function califica(){const t=$('#ens').value,T=SABER[ENS.r],s=plano(t),f=revisa(t);if(f.n<60)return toast(`Llevas ${f.n} palabras; el mínimo es 60`);
  const pal=w=>new RegExp('\\b'+plano(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(s);
  const dato=T.refs.some(x=>pal(x[0].split(' ').pop()))||T.hitos.some(h=>{const y=String(Math.abs(h[0]));return y.length>=3&&pal(y)}),con=[...T.conc,...T.persp].find(x=>pal(x[0]));
  const cr=[['Das razones, no solo opiniones',f.razon],['Aterrizas en un caso concreto',f.caso],['Reconoces un límite o matiz',f.matiz],['Evitas absolutos como «siempre» o «nadie»',!f.abs],['Usas un dato del tema: nombre o año',dato],['Usas un concepto o perspectiva del tema'+(con?` («${con[0]}»)`:''),!!con]],sc=cr.filter(x=>x[1]).length;
  S.ens.push({r:ENS.r,s:sc,d:hoy(),q:ENS.q});S.arg.push({r:ENS.r,s:f.s,d:hoy()});(S.sueltas=S.sueltas||[]).push({q:'Prueba escrita: '+ENS.q,t,f:hoy()});guarda();
  $('#res').innerHTML=`<div class="retro entra pila"><h2>${sc} de 6</h2><ul class="rub">${cr.map(x=>`<li class="${x[1]?'si':'no'}">${x[0]}</li>`).join('')}</ul><p class="sv ch">La rúbrica revisa la forma y si usas el tema; no sabe si tus datos son correctos. Para eso, pásaselo a Claude.</p><a class="op" href="https://claude.ai/new" target="_blank" rel="noopener" data-a="claudeEns" style="text-decoration:none;text-align:center">Copiar y abrir Claude</a></div>`}

/* prueba de ritmo: compara cada toque con el golpe más cercano */
function vRitmo(){
  pinta(`<header class="cab" style="${col('r')}"><div><button class="x" data-a="ir" data-v="examen" aria-label="Salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><b>Prueba de ritmo</b></div></header><div class="pila entra" style="gap:16px;${col('r')}"><h1 style="font-size:26px">Toca en cada golpe</h1><div id="reto" class="pila"></div></div>`,{lec:true});
  const el=$('#reto');
  arranca(el,'Suenan 9 compases a 90 bpm. El primero solo escúchalo; desde el segundo, toca el botón en cada golpe. Usa la bocina del teléfono o audífonos con cable: los bluetooth tienen retraso y empeoran el resultado.',async()=>{
    try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();await AC.resume()}catch(e){return toast('Este navegador no pudo abrir el audio')}
    const sp=60/90,t0=AC.currentTime+.4,N=36,taps=[];
    for(let b=0;b<N;b++){const t=t0+b*sp,o=AC.createOscillator(),g=AC.createGain();o.frequency.value=b%4?880:1320;g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.06);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.07)}
    el.innerHTML=`<p class="reloj" id="cp">Escucha</p><button id="tap" class="b a" style="min-height:220px;font-size:22px;background:var(--tinta);color:#fff;touch-action:manipulation;user-select:none;-webkit-user-select:none">Toca aquí</button>`;
    const tap=$('#tap');tap.addEventListener('pointerdown',e=>{e.preventDefault();taps.push(AC.currentTime);tap.style.background='#1D6356';setTimeout(()=>tap.style.background='',90)});
    const iv=setInterval(()=>{const b=Math.floor((AC.currentTime-t0)/sp);$('#cp').textContent=b<4?'Escucha':b<N?`Compás ${Math.floor(b/4)} de 8`:'Listo'},100);
    const fin=setTimeout(()=>{clearInterval(iv);const er=[];for(let b=4;b<N;b++){const t=t0+b*sp,c=taps.filter(x=>Math.abs(x-t)<sp/2).sort((a,z)=>Math.abs(a-t)-Math.abs(z-t))[0];if(c!=null)er.push((c-t)*1000)}
      const n=er.length,m=n?er.reduce((a,b)=>a+b,0)/n:0,sd=n>1?Math.sqrt(er.reduce((a,b)=>a+(b-m)**2,0)/(n-1)):0,p=Math.round(er.filter(x=>Math.abs(x-m)<60).length/32*100);
      if(n<16){el.innerHTML='<p class="fb no">Hubo muy pocos toques para medir. Intenta de nuevo tocando en cada golpe.</p><button class="op" style="text-align:center" data-a="ritmo">Otra vez</button>';return}
      const ant=S.ritmo[S.ritmo.length-1];S.ritmo.push({d:hoy(),p,sd:Math.round(sd),m:Math.round(m)});guarda();
      el.innerHTML=`<h2>${p} % de golpes parejos</h2><dl class="vals fb"><dt>Desvío (qué tan parejo)</dt><dd>${Math.round(sd)} ms</dd><dt>Tendencia</dt><dd>${Math.abs(m)<15?'a tiempo':m<0?`te adelantas ${Math.round(-m)} ms`:`te atrasas ${Math.round(m)} ms`}</dd><dt>Golpes tocados</dt><dd>${n} de 32</dd></dl><p>${ant?`La vez pasada: ${ant.p} % y ${ant.sd} ms de desvío.`:'Esta es tu primera medición.'} ${sd<30?'Muy parejo: eso es lo que hace que un flow se sienta firme.':'Para bajar el desvío, asiente con la cabeza en cada golpe antes de tocar.'}</p><button class="op" style="text-align:center" data-a="ritmo">Otra vez</button>`},(t0-AC.currentTime+N*sp+.6)*1000);
    limpiar=()=>{clearTimeout(fin);clearInterval(iv)}})}

/* ═════════ MÓDULOS DE ESTUDIO Y PRÁCTICA ═════════ */
const MOD=Object.fromEntries(MODULOS.map(m=>[m.id,m]));
const NIV=[['Conoce','Acertaste 2 de 3 preguntas'],['Practica','Hiciste la práctica guiada'],['Aplica','Reto real con 6 de 8 o más'],['Enseña','Explicaste el 75 % de las ideas']];
const mn=id=>S.mod[id]||(S.mod[id]={paso:0});
const niveles=id=>{const n=S.mod[id]||{};return [(n.qb||0)>=2,!!n.pr,(n.retos||[]).some(x=>x.s>=6),((n.en||{}).pct||0)>=.75]};
const chips=id=>`<span class="chips">${niveles(id).map((v,i)=>`<i class="${v?'si':''}" title="${NIV[i][0]}">${NIV[i][0]}</i>`).join('')}</span>`;
const sigMod=r=>MODULOS.filter(m=>m.r===r).find(m=>niveles(m.id).some(v=>!v));
const PM=['Lee','Ejemplo','Practica','Comprueba','Enseña','Reto'];
let MD=null;
function abreMod(id,p){MD=id;const n=mn(id);if(p!=null)n.paso=p;guarda();L=null;vMod();scrollTo(0,0)}
function vMod(){const m=MOD[MD],n=mn(MD),p=n.paso,lista=MODULOS.filter(x=>x.r===m.r),num=lista.indexOf(m)+1;let h='';
  if(p===0)h=`<p class="sv ch">${RUTAS[m.r].n} · módulo ${num} de ${lista.length}</p><h1>${m.n}</h1><div class="clave"><b>Al terminar podrás:</b> ${m.meta}</div>${m.lee.map(x=>`<section class="idea"><h3>${x[0]}</h3><p>${x[1]}</p></section>`).join('')}<div class="dato"><b>Para profundizar.</b> ${m.mas}</div>`;
  if(p===1)h=`<p class="sv ch">Ejemplo resuelto</p><h1>${m.ej[0]}</h1><ol class="pasosej">${m.ej[1].map(x=>`<li>${x}</li>`).join('')}</ol><p class="sv">Fíjate en el orden: así se ve el método aplicado por alguien que ya lo domina.</p>`;
  if(p===2)h=`<p class="sv ch">Práctica guiada · ${FORMATO[m.pr.t]}</p><h1 style="font-size:25px">${m.pr.p}</h1><div id="reto" class="pila"></div><button class="b a" style="background:var(--tinta);color:#fff;margin-top:8px" data-a="mprac">${n.pr?'Práctica hecha':'Terminé la práctica'}</button>`;
  if(p===3)h=`<p class="sv ch">Comprueba</p><h1>Tres preguntas</h1><p class="sv">Contesta sin volver a la lectura. Si fallas, vuelve después: estas preguntas también salen en tus exámenes y repasos.</p>${m.q.map((q,i)=>`<section class="pila" style="gap:8px" data-q="${i}"><h3>${i+1}. ${q[0]}</h3>${mezcla([q[1],...q[2]]).map(o=>`<button class="op" data-a="mq" data-v="${i}">${o}</button>`).join('')}<div></div></section>`).join('')}<div id="mqres" aria-live="polite"></div>`;
  if(p===4){const e=n.en||{};h=`<p class="sv ch">Enséñalo</p><h1>${m.en.p}</h1><p class="sv">Explicar a otro es la prueba más dura de que entendiste. Escribe como si le hablaras; la app revisa qué ideas clave cubriste.</p><textarea id="ent" style="min-height:170px" aria-label="Tu explicación">${esc(e.t)}</textarea><button class="b a" style="background:var(--tinta);color:#fff" data-a="menseña">Revisar mi explicación</button><div id="enres">${e.pct!=null?resEns(m,e.t):''}</div>
    <label class="fila" style="flex-wrap:nowrap;gap:10px;min-height:44px"><input type="checkbox" id="enp" ${e.persona?'checked':''} style="width:24px;height:24px;accent-color:var(--tinta)"> Se lo expliqué a una persona en vivo</label><div><label class="et" for="enq">¿Qué te preguntó o qué no entendió?</label><textarea id="enq" class="c">${esc(e.preg)}</textarea></div>`}
  if(p===5){const rs=n.retos||[];h=`<p class="sv ch">Reto en la vida real</p><h1>${m.reto.t}</h1><p>${m.reto.d}</p><ol class="pasosej">${m.reto.pasos.map(x=>`<li>${x}</li>`).join('')}</ol>
    <div><label class="et" for="rev">Evidencia: qué hiciste, cuándo y qué pasó</label><textarea id="rev" style="min-height:130px" placeholder="Mínimo 20 palabras. Sé concreto: nombres cambiados, fechas, números, frases textuales."></textarea></div>
    <h2>Califícate con honestidad</h2>${m.reto.rub.map((x,i)=>`<section class="pila" style="gap:6px"><h3>${x[0]}</h3><p class="sv ch">Logrado se ve así: ${x[1]}.</p><div class="fila" style="flex-wrap:nowrap" data-rub="${i}">${['No','A medias','Logrado'].map((t,k)=>`<button class="op" style="text-align:center;padding:10px 4px" data-a="mrub" data-v="${i}:${k}">${t}</button>`).join('')}</div></section>`).join('')}
    <button class="b a" style="background:var(--tinta);color:#fff" data-a="mreto">Guardar reto</button>
    ${rs.length?`<section class="pila"><h2>Tus intentos</h2>${rs.slice().reverse().map(x=>`<div class="nota"><b>${x.s} de 8 · ${x.d.slice(8)}/${x.d.slice(5,7)}</b>\n${esc(x.ev)}</div>`).join('')}</section>`:''}<p class="sv ch">Si lo haces otra vez más adelante, guarda un nuevo intento: así se ve si tu práctica mejora.</p>`}
  pinta(`<header class="cab" style="${col(m.r)}"><div><button class="x" data-a="msal" aria-label="Guardar y salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="pasos">${PM.map((x,i)=>`<button data-a="mpaso" data-v="${i}" class="${i<=p?'v':''}" aria-label="${x}" ${i===p?'aria-current="step"':''}><i></i></button>`).join('')}</div></div></header>
  <div class="pila entra" style="gap:18px;${col(m.r)}"><div class="fila entre ch sv" style="margin-bottom:-8px"><span>${PM[p]}</span>${chips(MD)}</div>${h}</div><footer class="pie"><div>${p?'<button class="b s" data-a="matras">Atrás</button>':''}<button class="b" data-a="msig">${p===5?'Terminar módulo':'Seguir'}</button></div></footer>`,{lec:true});
  if(p===2)reto($('#reto'),m.pr,n);
  if(p===4){const t=$('#ent'),pe=$('#enp'),q=$('#enq');t.oninput=()=>{(n.en=n.en||{}).t=t.value;guarda()};pe.onchange=()=>{(n.en=n.en||{}).persona=pe.checked;guarda()};q.oninput=()=>{(n.en=n.en||{}).preg=q.value;guarda()}}
  if(p===5)MD_RUB=[null,null,null,null]}
let MD_RUB=[];
function resEns(m,t){const s=plano(t||''),c=m.en.c.map(x=>[x[0],x[1].some(k=>s.includes(k))]),k=c.filter(x=>x[1]).length;
  return `<div class="retro entra pila"><h2>${k} de ${c.length} ideas</h2><ul class="rub">${c.map(x=>`<li class="${x[1]?'si':'no'}">${x[0]}</li>`).join('')}</ul><p>${k===c.length?'Cubriste todo. Ahora explícaselo a alguien en voz alta: lo que pregunte te dirá qué no quedó claro.':'Revisa la lectura en lo que falta y vuelve a explicarlo con tus palabras.'}</p><p class="sv ch">La app busca palabras clave, no entiende tu explicación. Una persona real es mejor juez.</p></div>`}
const A3={
  mod:v=>abreMod(v),mpaso:v=>{mn(MD).paso=+v;guarda();vMod();scrollTo(0,0)},matras(){const n=mn(MD);n.paso--;guarda();vMod();scrollTo(0,0)},
  msig(){const n=mn(MD);if(n.paso<5){n.paso++;guarda();vMod();scrollTo(0,0)}else{const m=MOD[MD];n.paso=0;guarda();MD=null;filtro=m.r;sub='modulos';ir('temas');toast(niveles(m.id).every(Boolean)?`Dominas «${m.n}»`:'Guardado. Te faltan niveles por cubrir')}},
  msal(){MD=null;ir(vista)},
  mprac(){mn(MD).pr=hoy();guarda();const y=scrollY;vMod();scrollTo(0,y);toast('Práctica registrada')},
  mq(v,b){const m=MOD[MD],i=+v,q=m.q[i],sec=b.closest('[data-q]');if(sec.dataset.hecho)return;sec.dataset.hecho=1;const ok=b.textContent===q[1];
    sec.querySelectorAll('.op').forEach(o=>{o.disabled=true;if(o.textContent===q[1])o.classList.add('ok')});if(!ok)b.classList.add('no');
    sec.lastElementChild.innerHTML=`<div class="fb ${ok?'ok':'no'} entra">${q[3]}</div>`;
    registra(`m:${MD}:${i}`,ok,-1,'modulo');const n=mn(MD);n._q=(n._q||0)+ok;n._r=(n._r||0)+1;
    if(n._r===3){n.qb=Math.max(n.qb||0,n._q);$('#mqres').innerHTML=`<div class="fb ${n._q>=2?'ok':''}"><b>${n._q} de 3.</b> ${n._q>=2?'Nivel «Conoce» logrado.':'Relee y vuelve a intentarlo: las preguntas cambian de orden.'}</div>`;n._q=n._r=0}guarda()},
  menseña(){const m=MOD[MD],t=$('#ent').value,n=mn(MD);if((plano(t).match(/[a-z0-9ñ]+/g)||[]).length<25)return toast('Explica con al menos 25 palabras');
    const s=plano(t),k=m.en.c.filter(x=>x[1].some(w=>s.includes(w))).length;n.en=Object.assign(n.en||{},{t,pct:k/m.en.c.length,d:hoy()});guarda();$('#enres').innerHTML=resEns(m,t)},
  mrub(v,b){const [i,k]=v.split(':').map(Number);MD_RUB[i]=k;b.parentNode.querySelectorAll('.op').forEach(o=>o.setAttribute('aria-pressed',o===b))},
  mreto(){const m=MOD[MD],ev=$('#rev').value.trim();if((plano(ev).match(/[a-z0-9ñ]+/g)||[]).length<20)return toast('Describe la evidencia con al menos 20 palabras');
    if(MD_RUB.some(x=>x==null))return toast('Califica los cuatro criterios');const s=MD_RUB.reduce((a,b)=>a+b,0),n=mn(MD);
    (n.retos=n.retos||[]).push({s,d:hoy(),ev,rub:MD_RUB.slice()});S.prac.push({r:m.r,m:m.id,s,d:hoy()});guarda();vMod();scrollTo(0,0);toast(s>=6?`${s} de 8: nivel «Aplica» logrado`:`${s} de 8. Repítelo cuando puedas`)}
};
function practica(){const filas=RK.map(r=>{const ms=MODULOS.filter(m=>m.r===r),lv=[0,1,2,3].map(i=>ms.filter(m=>niveles(m.id)[i]).length),pr=S.prac.filter(x=>x.r===r);
    const tr=pr.length>=4?(()=>{const a=pr.slice(0,2),z=pr.slice(-2),f=v=>v.reduce((s,x)=>s+x.s,0)/v.length;return ` Retos: primeros ${f(a).toFixed(1)}, últimos ${f(z).toFixed(1)} de 8.`})():pr.length?` ${pr.length} ${pr.length===1?'reto':'retos'}, último ${pr[pr.length-1].s} de 8.`:'';
    return `<div style="${col(r)}" class="pila" style="gap:6px"><div class="fila entre"><b>${RUTAS[r].n}</b><span class="sv ch">${ms.filter(m=>niveles(m.id).every(Boolean)).length} de 5 dominados</span></div><div class="niv">${NIV.map((x,i)=>`<div><span>${x[0]}</span><b>${lv[i]}/5</b></div>`).join('')}</div>${tr?`<p class="sv ch">${tr.trim()}</p>`:''}</div>`}).join('');
  return `<section class="zona pila"><h2>Práctica</h2><p class="sv ch">Cuatro niveles por módulo: conoces la teoría, la practicaste, la aplicaste en tu vida y la puedes enseñar. Los retos se califican con rúbrica de 8 puntos.</p>${filas}</section>`}

/* ── acciones ── */
const A={...A2,...A3,buscaAct(){ultRev=0;pideRev();const el=$('#ver');if(el)el.textContent='Buscando…'},leeHoy(v){S.leido[v]=hoy();guarda();vHoy();toast('Guardado. Mañana sigue la siguiente época')},verTema(v){filtro=v;sub='historia';ir('temas')},
  ir:v=>ir(v),nada(){},abrir:v=>{abrir(v);scrollTo(0,0)},filtro:v=>{filtro=v;vTemas()},tiempo:v=>{S.tiempo=+v;guarda();vHoy()},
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
/* actualizaciones: el service worker baja la versión nueva completa y avisa */
let VER=null,ultRev=0,reint=2e4;
const pideRev=()=>{const c=navigator.serviceWorker&&navigator.serviceWorker.controller;if(c&&Date.now()-ultRev>6e4){ultRev=Date.now();c.postMessage('revisa')}};
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{r.active&&r.active.postMessage('version');setTimeout(pideRev,1500)}).catch(()=>{});
  navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};
    if(d.tipo==='version'){VER=d.v;const el=$('#ver');if(el)el.textContent=verTxt()}
    if(d.tipo==='progreso'){const el=$('#ver');if(el)el.textContent=d.pausa?`Actualización en pausa (${d.hechos} de ${d.total}). Sigue cuando haya señal.`:`Bajando actualización: ${d.hechos} de ${d.total}`}
    if(d.tipo==='lista'){VER=d.v;if(d.nueva)aviso()}
    if(d.tipo==='revision'){if(d.estado==='sin-red'||d.estado==='incompleto'){setTimeout(()=>{ultRev=0;pideRev()},reint);reint=Math.min(reint*2,3e5)}else reint=2e4}
    if(d.tipo==='revision'&&$('#ver')){$('#ver').textContent=d.estado==='sin-red'?'Sin conexión: tu versión funciona igual.':d.estado==='al-dia'?'Tienes la versión más nueva.':verTxt()}});
  addEventListener('online',pideRev);document.addEventListener('visibilitychange',()=>{if(!document.hidden)pideRev()})}
function verTxt(){return VER?'Versión '+VER:'Preparando la app para usarla sin internet…'}
function aviso(){if($('#upd'))return;const d=document.createElement('button');d.id='upd';d.className='upd';d.textContent='Actualización lista. Toca para verla';d.onclick=()=>{guarda();location.reload()};document.body.appendChild(d)}
})();
