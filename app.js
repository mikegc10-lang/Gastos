(() => {
'use strict';
const LLAVE='baraja-aprender-v1', $=s=>document.querySelector(s), app=$('#app');
const C=Object.fromEntries(CARTAS.map((c,i)=>[c.id,Object.assign(c,{num:i+1})]));
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const azar=a=>a[Math.random()*a.length|0];
const base=()=>({v:1,hechas:{},notas:{},enlaces:[],misiones:{},obras:{},gym:{},actual:null,tiempo:15});
let S=base();
try{const g=JSON.parse(localStorage.getItem(LLAVE));if(g&&g.v)S=Object.assign(base(),g)}catch(e){}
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
let L=null;
function abrir(id,paso){L=id;S.actual=id;const n=nota(id);if(paso!=null)n.paso=paso;else if(S.hechas[id])n.paso=0;guarda();vLec()}
function vLec(){
  const c=C[L],n=nota(L),p=n.paso,r=RUTAS[c.p];let h='';
  const ta=(k,et,ph='',cl='')=>`<div><label class="et" for="t_${k}">${et}</label><textarea id="t_${k}" class="${cl}" data-k="${k}" placeholder="${ph}">${esc(n[k])}</textarea></div>`;
  if(p===0)h=`<div class="mano" style="grid-template-columns:1fr 1.15fr">${carta(L,'nada')}<h1 style="font-size:26px">${c.q}</h1></div><p class="sv">Responde antes de leer. Al final vas a ver si sigues pensando igual.</p>${c.op.map((o,i)=>`<button class="op" data-a="pos" data-v="${i}" aria-pressed="${n.pos===i}">${o}</button>`).join('')}`;
  if(p===1)h=`<h1>${c.k}</h1>${c.i.map(x=>`<section class="idea"><h3>${x[0]}</h3><p>${x[1]}</p></section>`).join('')}<div class="dato"><b>Dato curioso.</b> ${c.d}</div>`;
  if(p===2)h=`<h1>Reto</h1><p>${c.g.p}</p><div id="reto" class="pila"></div>`;
  if(p===3)h=`<h1>Dos lentes</h1><p>Las dos tienen algo de razón. ¿Cuál te cuesta más rebatir?</p>${c.l.map((x,i)=>`<button class="lente" data-a="lente" data-v="${i}" aria-pressed="${n.lente===i}">${x}</button>`).join('')}${n.lente!=null?`<div class="entra">${ta('critica','Ahora busca su punto débil','¿Qué da por hecho? ¿A quién deja fuera? ¿En qué caso falla?')}</div>`:''}`;
  if(p===4){const b=C[c.b[0]];h=`<h1>Puente</h1><div class="duo">${carta(L,'nada')}${carta(b.id,'nada')}</div><p style="font-size:19px">${c.b[1]}</p>${ta('puente','Tu conexión','Una frase basta')}${S.hechas[b.id]?'':`<p class="sv ch">Aún no ves «${b.n}». Mejor: contesta con lo que traes y compara cuando llegues a ella.</p>`}`}
  if(p===5)h=`<h1>Cierre</h1><p>Al inicio, a «${c.q}» dijiste: <b>${n.pos!=null?c.op[n.pos]:'nada todavía'}</b>. ¿Y ahora?</p><div class="fila">${['Sigo igual','Cambié','Se complicó'].map((o,i)=>`<button class="op" style="flex:1;min-width:30%;text-align:center;padding:12px 8px;width:auto" data-a="fin" data-v="${i}" aria-pressed="${n.fin===i}">${o}</button>`).join('')}</div>
    ${ta('cierre',c.c,'Esta respuesta es solo para ti')}
    <section class="dato"><b>Misión fuera de la pantalla.</b> ${c.m}</section>
    <section class="idea"><h3>Para seguir</h3><p>${c.r}</p></section>
    <section class="idea pila" style="gap:8px"><h3>Con alguien más</h3><button class="op" data-a="compartir">Mandarle esta pregunta a alguien</button><button class="op" data-a="debatir">Copiar mis respuestas para debatirlas con Claude</button></section>`;
  pinta(`<header class="cab" style="${col(c.p)}"><div><button class="x" data-a="cerrar" aria-label="Guardar y salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="pasos">${PASOS.map((x,i)=>`<button data-a="paso" data-v="${i}" class="${i<=p?'v':''}" aria-label="${x}" ${i===p?'aria-current="step"':''}><i></i></button>`).join('')}</div></div></header>
  <div class="pila entra" style="gap:18px;${col(c.p)}">${h}</div><footer class="pie"><div>${p?'<button class="b s" data-a="atras">Atrás</button>':''}<button class="b" data-a="sigue">${p===5?(S.hechas[L]?'Guardar cambios':'Quedarme con la carta'):'Seguir'}</button></div></footer>`,{lec:true});
  if(p===2)reto($('#reto'),c.g,n)}
const irPaso=p=>{nota(L).paso=p;guarda();vLec();scrollTo(0,0)};
function terminar(){
  const c=C[L],n=nota(L),b=c.b[0],nueva=!S.hechas[L];
  if(nueva)S.hechas[L]={f:hoy(),t:Date.now()};
  const t=(n.puente||'').trim(), ya=S.enlaces.find(e=>e.o===L);
  if(t){if(ya)ya.t=t;else S.enlaces.push({a:L,b,t,f:hoy(),o:L})}
  S.actual=null;n.paso=0;guarda();const id=L;L=null;history.replaceState(null,'',location.pathname);ir(nueva?'mesa':'baraja');toast(nueva?`«${C[id].n}» ya es tuya`:'Cambios guardados')}

/* ── retos ── */
function reto(el,g,n){({cla:rCla,ord:rOrd,esc:rEsc,crono:rCrono,beat:rBeat,calc:rCalc,marco:rMarco})[g.t](el,g,n)}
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
const JUEGOS={regla:['Cambio de regla','Lee la palabra o di su color. La regla cambia sin avisar.','r4'],falacia:['Caza trampas','¿Qué truco esconde este argumento?','h7'],diablo:['Abogado del diablo','Defiende lo que no piensas durante 90 segundos.','h5'],doble:['Doble fondo','Una palabra, dos sentidos, una sola frase.','v3'],vuelo:['Palabra al vuelo','Rapea sobre el ritmo con palabras que no elegiste.','r6']};
function vGym(){pinta(`<div class="pila gr"><div><h1>Agilidad mental</h1><p class="sv" style="margin-top:8px">Rondas de uno a dos minutos. Sin rachas ni castigos: juega cuando quieras despertar.</p></div><div class="lista">${Object.entries(JUEGOS).map(([k,j])=>`<button data-a="juego" data-v="${k}" style="${col(C[j[2]].p)}">${ico(j[2])}<span><b>${j[0]}</b><span class="sv">${j[1]}${S.gym[k]?` Tu mejor ronda: ${S.gym[k]}.`:''}</span></span></button>`).join('')}</div></div>`)}
function juego(k){
  const j=JUEGOS[k];L=null;pinta(`<header class="cab" style="${col(C[j[2]].p)}"><div><button class="x" data-a="cerrar" aria-label="Salir"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><b>${j[0]}</b></div></header><div class="pila entra" style="gap:18px;${col(C[j[2]].p)}"><h1 style="font-size:26px">${j[1]}</h1><div id="reto" class="pila"></div></div>`,{lec:true});scrollTo(0,0);
  const el=$('#reto');
  if(k==='vuelo')return rBeat(el,{bpm:82,words:1,x:['La palabra cambia cada dos compases.','Si te trabas, describe lo que ves hasta el siguiente 1.']});
  if(k==='falacia'){const l=mezcla(FALACIAS).slice(0,6);let i=0,ok=0;const d=()=>{if(i>=l.length){marca(k,ok);el.innerHTML=`<h2>${ok} de ${l.length}</h2><p>Ahora lo difícil: ¿cuál de estas usaste tú esta semana?</p><button class="op" style="text-align:center">Otra ronda</button>`;el.querySelector('button').onclick=()=>juego(k);return}
      const x=l[i],o=mezcla([x[1],...x[2]]);el.innerHTML=`<p class="sv ch">${i+1} de ${l.length}</p><h2>${x[0]}</h2>${o.map(q=>`<button class="op">${q}</button>`).join('')}<div></div>`;const bs=[...el.querySelectorAll('.op')];bs.forEach(b=>b.onclick=()=>{if(bs[0].disabled)return;const bien=b.textContent===x[1];ok+=bien;if(!bien)b.classList.add('no');bs.forEach(q=>{q.disabled=true;if(q.textContent===x[1])q.classList.add('ok')});el.lastElementChild.innerHTML='<button class="op" style="text-align:center">Siguiente</button>';el.lastElementChild.firstChild.onclick=()=>{i++;d()}})};return d()}
  if(k==='regla'){const R=Object.values(RUTAS);const tin={'Arte':'#C2410C','Humanidad':'#2449C0','Rap':'#8A6400','Negocios':'#6636C4','Vínculos':'#BE1F68'};let pt=0,err=0,fin=0,t=0,n=0,regla=0,cada=3;
    const fz=()=>{clearInterval(t);marca(k,pt);el.innerHTML=`<h2>${pt} aciertos, ${err} errores</h2><p>Cada cambio de regla cuesta tiempo. Ese costo es el mismo que pagas al brincar entre pendientes.</p><button class="op" style="text-align:center">Otra ronda</button>`;el.querySelector('button').onclick=()=>juego(k)};
    const d=()=>{if(n++%cada===0&&n>1){regla=1-regla;cada=2+(Math.random()*3|0)}const a=azar(R),b=azar(R.filter(x=>x!==a)),bien=regla?b:a;el.querySelector('#z').innerHTML=`<div class="fb" style="text-align:center;font-weight:700;background:${regla?'#14201D':'#E1E9E2'};color:${regla?'#fff':'#14201D'}">${regla?'Toca el COLOR':'Toca lo que DICE'}</div><div class="pal" style="color:${tin[b.n]};margin:14px 0">${a.n}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${R.map(x=>`<button class="op" style="text-align:center;border-color:${tin[x.n]};border-width:4px"><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="7" fill="${tin[x.n]}"/></svg> ${x.n}</button>`).join('')}</div>`;
      el.querySelectorAll('#z .op').forEach((q,i)=>q.onclick=()=>{if(R[i]===bien)pt++;else{err++;toast('Era '+bien.n)}el.querySelector('#pt').textContent=pt;d()})};
    el.innerHTML=`<p>Tienes 45 segundos. A veces tocas lo que la palabra dice y a veces el color en que está escrita.</p><button class="b" style="background:var(--tinta);color:#fff">Empezar</button>`;
    el.querySelector('button').onclick=()=>{fin=Date.now()+45000;el.innerHTML='<div class="fila entre"><span class="reloj">45</span><b><span id="pt">0</span> aciertos</b></div><div id="z"></div>';d();t=setInterval(()=>{const q=Math.ceil((fin-Date.now())/1000);if(q<=0)return fz();el.querySelector('.reloj').textContent=q},200)};limpiar=()=>clearInterval(t);return}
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
  cerrar(){L=null;history.replaceState(null,'',location.pathname);ir(vista)},paso:v=>irPaso(+v),atras(){irPaso(nota(L).paso-1)},sigue(){const n=nota(L);n.paso===5?terminar():irPaso(n.paso+1)},
  pos:v=>{nota(L).pos=+v;guarda();irPaso(1)},lente:v=>{nota(L).lente=+v;guarda();const y=scrollY;vLec();scrollTo(0,y)},
  fin(v,b){nota(L).fin=+v;guarda();b.parentNode.querySelectorAll('.op').forEach(o=>o.setAttribute('aria-pressed',o===b))},
  azarPar(){repartir();ir('mesa')},cambia(){repartir();vMesa()},unir(){const t=$('#tx').value.trim();if(!t)return toast('Escribe la relación primero');S.enlaces.push({a:par[0],b:par[1],q:par[2],t,f:hoy()});par=null;guarda();vMesa();toast('Cartas unidas')},
  juego,juegoAzar(){juego(azar(Object.keys(JUEGOS)))},mision:v=>{S.misiones[v]=hoy();guarda();const y=scrollY;vYo();scrollTo(0,y);toast('Bien. Lo de afuera es lo que cuenta')},respaldo,
  async compartir(){const c=C[L],url=location.origin+location.pathname+'#'+L,text=`${c.q}\n\n${c.op.join(' / ')}\n\n¿Tú qué dices y por qué?`;if(navigator.share){try{await navigator.share({title:c.n,text,url})}catch(e){}}else toast(await copia(text+'\n'+url)?'Pregunta copiada':'No se pudo copiar')},
  async debatir(){const c=C[L],n=nota(L);const t=`Quiero debatir una lección. No me des la razón: encuentra el hueco más grande de mi razonamiento, dame el mejor contraargumento y termina con una pregunta difícil.\n\nTema: ${RUTAS[c.p].n}, «${c.n}». ${c.k}\nPregunta: ${c.q}\nMi postura inicial: ${n.pos!=null?c.op[n.pos]:'sin respuesta'}\nArgumento que me costó rebatir: ${n.lente!=null?c.l[n.lente]:'sin elegir'}\nMi crítica: ${n.critica||'-'}\n${c.b[1]}\nMi respuesta: ${n.puente||'-'}\n${c.c}\nMi respuesta: ${n.cierre||'-'}`;toast(await copia(t)?'Copiado. Pégalo en Claude':'No se pudo copiar')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.k&&L&&t.tagName==='TEXTAREA'){nota(L)[t.dataset.k]=t.value;guarda()}else if(t.dataset.obra!=null){S.obras[t.dataset.obra]=t.value;guarda()}});
document.addEventListener('change',async e=>{if(e.target.id!=='sube'||!e.target.files[0])return;try{const d=JSON.parse(await e.target.files[0].text()),ob=x=>x&&typeof x==='object'&&!Array.isArray(x);if(d.v!==1||!ob(d.hechas)||!ob(d.notas)||!Array.isArray(d.enlaces))throw 0;d.enlaces=d.enlaces.filter(x=>C[x.a]&&C[x.b]);if(vistas().length&&!confirm('Esto reemplaza lo que tienes en este teléfono. ¿Seguir?'))return;S=Object.assign(base(),d);guarda();vYo();toast('Respaldo restaurado')}catch(x){toast('Ese archivo no es un respaldo de la baraja')}});
const enlace=()=>{const id=location.hash.slice(1);if(C[id]){abrir(id,0);scrollTo(0,0);return true}};
addEventListener('hashchange',enlace);
if(!enlace())ir('hoy');
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
