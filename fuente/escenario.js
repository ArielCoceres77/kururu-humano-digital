import{LOC,FSA,W,INF,ST,lvl,noof,fm,actualizar,estadoDatos,frasesDe,tema,invita,TEMAS,nombre}from'./cerebro.js';
import{V,di,croa,prepara,calla,voces,audio}from'./voz.js';import{abrir,limpiaCodigo,uid}from'./canal.js';import{makeWorld}from'./nucleo/world.js';
const $=q=>document.querySelector(q),espera=ms=>new Promise(r=>setTimeout(r,ms)),lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('khd_'+k))??d}catch(e){return d}},guarda=(k,v)=>{try{localStorage.setItem('khd_'+k,JSON.stringify(v))}catch(e){}};
const SES=uid();let world=null,canal=null,aire=false,cede=false,salta=false,mudo=false,ahora=null,rec=[],conex=0;
const cola=[];let rel={on:true,pausa:12,temas:['resumen','rio','localidades','ciudad','barrios','cuidados'],...lee('rel',{})},kt=0;
// ---------- pantalla ----------
const pon=(e,t)=>{e.textContent=t||''};
function pregunta(it){const b=$('#preg');if(!it||!it.q){b.classList.remove('on');return}pon($('#pn'),it.user||'Desde los comentarios');pon($('#pq'),it.q);$('#pq').className=it.q.length>62?'l':'';b.classList.add('on')}
function tar(t){const e=$('#tar');if(!t){e.classList.remove('on');return}e.className='on '+t.k;pon($('#ta'),t.t);pon($('#tb'),t.a);pon($('#tc'),t.b);pon($('#td'),t.c)}
const sub=(t,s)=>{pon($('#st'),t);pon($('#sf'),s?'Fuente: '+s:'');$('#sub').classList.toggle('on',!!t);$('#cta').classList.toggle('on',!t)};
let ci=0;const CTA=['Comentá tu localidad','Escribí tu barrio','Preguntá por el río','¿Va a llover? Preguntame'];setInterval(()=>{ci=(ci+1)%CTA.length;const e=$('#cta');e.style.opacity=0;setTimeout(()=>{pon(e.firstElementChild,CTA[ci]);e.style.opacity=''},350)},6500);
setInterval(()=>pon($('#hora'),new Date().toLocaleTimeString('es-AR',{timeZone:'America/Argentina/Cordoba',hour:'2-digit',minute:'2-digit',hour12:false})),1000);
// ---------- escenas ----------
const iris=$('#iris');let clave='hero',lugar=FSA;const cierra=async()=>{iris.classList.add('c');await espera(430)},abre=()=>iris.classList.remove('c');
// corre la imagen para que el sapo quede en el espacio libre: x a la izquierda, y hacia arriba (fracción de la pantalla)
const centra=(x,y)=>{world.st.vo=[innerWidth*x,innerHeight*y];world.corre(0)};
const nivel=()=>{const N=noof(ST[1]);return N?N.v:lvl(ST[1]).v};
async function ir(e){if(!world||!e)return;const k=e.v+(e.i??e.n??'');if(k===clave)return;clave=k;const w=world;
 try{if(e.v==='loc'||e.v==='rio'){const id=e.v==='loc'?e.i:e.n;croa('salto');await cierra();w.casa();w.st.enRio=e.v==='rio';centra(0,.1);w.mapa(lugar);abre();await espera(350);w.hop(id);await espera(1250);if(e.v==='loc')w.late(id);w.zoom(id);await espera(950);await cierra();w.place(id);w.acerca(.74);w.ctl.enabled=false;centra(.13,.2);if(e.v==='rio'){const g=w.sc.children[w.sc.children.length-1];g.children[g.children.length-1].visible=false}lugar=id;await espera(60);abre();await espera(650)}
  else if(e.v==='barrio'||e.v==='ciudad'){await cierra();w.casa();const B=e.v==='barrio'&&w;w.st.vo=null;w.corre(0);const c=w.inu(B?{x:.5,z:-1.2,w:9,el:50,az:0}:{x:-3.3,z:3.4,w:4.4,el:22,az:-8,y:2.1},B?'barreras':'');c.foto(null,'hoy');c.sim(null);c.nivel(nivel(),true);c.hoy(`Río: ${fm(nivel())} m`);lugar=FSA;await espera(80);abre();if(e.v==='barrio'&&w.sitio(...e.p)){c.marca&&c.marca(e.n.replace(/ \(.*/,''),...e.p);w.encuadra(e.p,{t:innerHeight*.27,b:innerHeight*.45,l:0});w.st.vo=[innerWidth*.15,w.st.vo[1]];w.corre(0);w.salta(e.p[0]-.0042,e.p[1]);setTimeout(()=>{if(clave===k)w.frog.g.scale.setScalar(.4)},2600)}else centra(.03,.13);w.ctl.enabled=false;await espera(900)}
  else{await cierra();w.casa();centra(0,.15);w.go('hero');await espera(500);abre();await espera(900)}}catch(x){console.error(x);abre()}}
// ---------- hablar ----------
// Subtítulos de a pedazos cortos, repartidos en lo que dura la frase
const trozos=t=>{const o=[];let c='';for(const w of t.split(' ')){if(c&&(c+' '+w).length>78||c.length>44&&/[,:;]$/.test(c)){o.push(c);c=w}else c=c?c+' '+w:w}if(c.length<14&&o.length)o[o.length-1]+=' '+c;else o.push(c);return o};
const subtitula=(t,src,ms)=>{const L=trozos(t),n=t.length;let a=0;return L.map(x=>{const id=setTimeout(()=>sub(x,src),ms*a/n);a+=x.length+1;return id})};
async function dice(s,cortable){tar(s.tar);const P=frasesDe(s.txt);prepara(P[0]);const F=world&&world.frog;await ir(s.esc);if(salta||cortable&&cede)return;if(F)F.mood=s.mood==='grave'?.35:s.mood==='duda'?.6:1;if(!mudo){const ms=croa(s.mood);if(F)F.croak=ms/1000;await espera(Math.min(ms,650))}
 for(let i=0;i<P.length;i++){if(salta||mudo||cortable&&cede)break;prepara(P[i+1]);let T=[];await di(P[i],ms=>{T=subtitula(P[i],s.src,ms);if(F)F.talk=1});T.forEach(clearTimeout);if(F)F.talk=0;await espera(120)}if(F)F.mood=1}
async function toca(it){ahora=it;salta=false;cede=false;informa();pregunta(it);pon($('#tema'),it.titulo||'');$('#tema').classList.toggle('on',!!it.titulo&&!it.q);
 for(const s of it.segs){if(salta||mudo||it.relleno&&cede)break;await dice(s,!!it.relleno)}sub('');ahora=null;if(!cola.length)await espera(it.q?1400:300);pregunta(null);$('#tema').classList.remove('on');if(!cola.length)tar(null);informa()}
async function bucle(){let sigue=0,n=0;for(;;){await espera(150);if(!aire||mudo)continue;if(cola.length){const it=cola.shift();await toca(it);sigue=Date.now()+Math.min(6000,rel.pausa*1000);continue}
  if(!rel.on||!rel.temas.length||Date.now()<sigue)continue;const id=rel.temas[kt++%rel.temas.length],t=TEMAS.find(x=>x.id===id);let segs=[];try{segs=await tema(id)}catch(e){console.error(e)}if(cola.length)continue;if(!segs.length){sigue=Date.now()+800;if(++n>rel.temas.length){sigue=Date.now()+15000;n=0}continue}n=0;await toca({id:uid(),relleno:true,titulo:/presenta|despedida/.test(id)?'':t.n,segs:[...segs,invita()]});sigue=Date.now()+rel.pausa*1000}}
// ---------- órdenes del panel ----------
const okSeg=s=>s&&typeof s.txt==='string'&&s.txt.length<4000;
function orden(m){if(m.t==='hola'){informa();return}if(m.ses!==SES)return;rec=[...rec.slice(-15),m.i];
 if(m.t==='decir'&&Array.isArray(m.segs)&&m.segs.length&&m.segs.every(okSeg)){const it={id:m.i,user:String(m.user||'').slice(0,24),q:String(m.q||'').slice(0,400),titulo:String(m.titulo||'').slice(0,60),segs:m.segs.slice(0,8)};if(cola.length<20){m.ya?cola.unshift(it):cola.push(it)}if(!ahora||ahora.relleno)pregunta(it);cede=true;if(m.corta)para()}
 else if(m.t==='tema'){const t=TEMAS.find(x=>x.id===m.id);if(t)tema(m.id).then(segs=>{if(segs.length){cola.push({id:m.i,titulo:t.n,segs});cede=true}informa()})}
 else if(m.t==='relleno'){rel={on:!!m.on,pausa:Math.max(0,Math.min(120,+m.pausa||0)),temas:(m.temas||[]).filter(x=>TEMAS.some(t=>t.id===x))};guarda('rel',rel);if(!rel.on)cede=true}
 else if(m.t==='saltar')para();else if(m.t==='vaciar')cola.length=0;else if(m.t==='quitar'){const k=cola.findIndex(x=>x.id===m.id);if(k>=0)cola.splice(k,1)}
 else if(m.t==='mudo'){mudo=!!m.on;if(mudo)para()}else if(m.t==='actualizar')refresca();else if(m.t==='casa'){cola.push({id:m.i,segs:[],titulo:''});ir({v:'hero'})}
 informa()}
const para=()=>{salta=true;calla()};
function informa(){canal&&canal.enviar({t:'estado',ses:SES,aire,mudo,rec,rel,ahora:ahora&&{id:ahora.id,user:ahora.user,q:ahora.q,titulo:ahora.titulo,rel:!!ahora.relleno},cola:cola.map(c=>({id:c.id,user:c.user,q:(c.q||c.titulo||'').slice(0,80)})),datos:estadoDatos(),voz:V.modo==='gem'?V.ultimo||'Voz Puck, Gemini':'Voz del navegador',d3:!!world})}
setInterval(informa,5000);
const refresca=()=>actualizar().then(()=>{if(world&&!ahora&&clave==='hero')world.data(FSA);informa()});setInterval(refresca,6e5);
// ---------- preparación ----------
function pintaVoces(){const s=$('#vnav'),L=voces();s.replaceChildren(...L.map(v=>new Option(`${v.name} (${v.lang})`,v.name)));if(!L.length)s.add(new Option('No hay voces en español en este navegador',''));const g=lee('nav','');if(L.some(v=>v.name===g))s.value=g;V.nav=s.value}
if(window.speechSynthesis){pintaVoces();speechSynthesis.onvoiceschanged=pintaVoces}
$('#cod').value=lee('codigo','');$('#gk').value=lee('gem','');$('#vm').value=lee('vmodo','nav');const vm=()=>{const g=$('#vm').value==='gem';$('#cajag').hidden=!g;V.modo=g?'gem':'nav';V.clave=$('#gk').value.trim()};$('#vm').onchange=vm;$('#gk').oninput=vm;vm();$('#vnav').onchange=()=>{V.nav=$('#vnav').value;guarda('nav',V.nav)};
$('#prueba').onclick=async()=>{audio();vm();const b=$('#prueba');b.disabled=true;await di('¡Croá! Soy Kururú. ¿Cómo está tu localidad?',()=>{});b.disabled=false;pon($('#pv'),V.modo==='gem'?V.ultimo:'')};
async function conecta(){const c=limpiaCodigo($('#cod').value),e=$('#ce');if(!c){pon(e,'El código tiene 12 letras y números. Copialo del panel.');return}$('#cod').value=c;guarda('codigo',c);canal&&canal.cerrar();pon(e,'Conectando…');canal=await abrir(c,'escenario',orden,(n)=>{conex=n;pon(e,n?`Conectado (${n} ${n===1?'vía':'vías'}). Ya podés verlo en el panel.`:'Sin conexión con el panel. Reintento solo.')});informa();setTimeout(informa,2500)}
$('#con').onclick=conecta;if($('#cod').value)conecta();
$('#zona').onchange=e=>document.body.classList.toggle('zonas',e.target.checked);
$('#ir').onclick=async()=>{audio();vm();guarda('gem',$('#gk').value.trim());guarda('vmodo',$('#vm').value);guarda('nav',V.nav);try{speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(' '),{volume:0}))}catch(e){}document.body.classList.add('aire');document.body.classList.remove('zonas');aire=true;if(top===self&&innerHeight>innerWidth&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});if(world){world.frog.wave=3}try{await navigator.wakeLock.request('screen')}catch(e){}informa();if(!cola.length&&rel.on)cola.push({id:uid(),titulo:'',segs:await tema('presenta')})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&aire)navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})});
addEventListener('keydown',e=>{if(e.key==='Escape'&&aire){aire=false;para();document.body.classList.remove('aire');informa()}});
document.fonts.ready.then(()=>{try{world=makeWorld($('#c'),()=>{});centra(0,.15);world.ctl.enabled=false;world.data(FSA);let l=0;const f=n=>{requestAnimationFrame(f);if(document.hidden||window.__stop){l=n;return}const dt=Math.min(.05,(n-l)/1000||.016);l=n;world.step(dt)};requestAnimationFrame(f)}catch(e){console.error(e);document.body.classList.add('no3d')}refresca();bucle()});
window.__e={get world(){return world},cola,ir,get ahora(){return ahora},get rel(){return rel},V,SES,get aire(){return aire},tarjeta:tar,pregunta,sub};
