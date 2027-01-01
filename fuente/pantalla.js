import{LOC,FSA,COTAS,INF,ST,lvl,noof,fm,norm,reciente,actualizar,estadoDatos,frasesDe,tema,invita,TEMAS,responder,nombre,feo,paraVoz}from'./cerebro.js';
import{V,habla,ahorrar,croa,calla,audio,boca,cuidaAudio,reviveVoz}from'./agente.js';import{espera,luego,cada,para}from'./reloj.js';import{makeWorld}from'./nucleo/world.js';import{Peer}from'peerjs';import qrcode from'qrcode-generator';import{abrir}from'./relevo.js';
const $=q=>document.querySelector(q),lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('khd_'+k))??d}catch(e){return d}},guarda=(k,v)=>{try{localStorage.setItem('khd_'+k,JSON.stringify(v))}catch(e){}};
let world=null,aire=false,salta=false,ahora=null,auto=false,ahorro=!!lee('ahorro',false),kt=0,nid=1;const cola=[];
ahorrar(ahorro);
const AUTO=['resumen','rio','barrios','ciudad','localidades','cuidados'];
// ---------- lo que se ve ----------
const pon=(e,t)=>{e.textContent=t||''};
function pregunta(it){const b=$('#preg');if(!it||!it.q){b.classList.remove('on');return}pon($('#pn'),it.user||'Desde los comentarios');pon($('#pq'),it.q);$('#pq').className=it.q.length>62?'l':'';b.classList.add('on')}
function tar(t){const e=$('#tar');if(!t){e.classList.remove('on');return}e.className='on '+t.k;pon($('#ta'),t.t);pon($('#tb'),t.a);pon($('#tc'),t.b);pon($('#td'),t.c)}
const sub=(t,s)=>{pon($('#st'),t);pon($('#sf'),s?'Fuente: '+s:'');$('#sub').classList.toggle('on',!!t);$('#cta').classList.toggle('on',!t)};
let ci=0;const CTA=['Comentá tu localidad','Escribí tu barrio','Preguntá por el río','¿Va a llover? Preguntame'];setInterval(()=>{ci=(ci+1)%CTA.length;const e=$('#cta');e.style.opacity=0;setTimeout(()=>{pon(e.firstElementChild,CTA[ci]);e.style.opacity=''},350)},6500);
setInterval(()=>pon($('#hora'),new Date().toLocaleTimeString('es-AR',{timeZone:'America/Argentina/Cordoba',hour:'2-digit',minute:'2-digit',hour12:false})),1000);
// ---------- escenas ----------
const iris=$('#iris');let clave='hero',lugar=FSA;const cierra=async()=>{iris.classList.add('c');await espera(430)},abre=()=>iris.classList.remove('c');
const centra=(x,y)=>{world.st.vo=[innerWidth*x,innerHeight*y];world.corre(0)};
const nivel=()=>{const N=noof(ST[1]);return N?N.v:lvl(ST[1]).v};
async function ir(e){if(!world||!e)return;const k=e.v+(e.i??e.n??'');if(k===clave)return;clave=k;otraVista();const w=world;
 try{if(e.v==='loc'||e.v==='rio'){const id=e.v==='loc'?e.i:e.n;croa('salto');await cierra();w.casa();w.st.enRio=e.v==='rio';centra(0,.1);w.mapa(lugar);abre();await espera(350);w.hop(id);await espera(1250);if(e.v==='loc')w.late(id);w.zoom(id);await espera(950);await cierra();w.place(id);w.acerca(.74);centra(.13,.2);if(e.v==='rio'){const g=w.sc.children[w.sc.children.length-1];g.children[g.children.length-1].visible=false}lugar=id;await espera(60);abre();await espera(500)}
  else if(e.v==='barrio'||e.v==='ciudad'){await cierra();w.casa();const B=e.v==='barrio'&&w;w.st.vo=null;w.corre(0);const c=w.inu(B?{x:.5,z:-1.2,w:9,el:50,az:0}:{x:-3.3,z:3.4,w:4.4,el:22,az:-8,y:2.1},B?'barreras':'');c.foto(null,'hoy');c.sim(null);c.nivel(nivel(),true);c.hoy(`Río: ${fm(nivel())} m`);lugar=FSA;await espera(80);abre();if(B&&w.sitio(...e.p)){c.marca&&c.marca(e.n.replace(/ \(.*/,''),...e.p);w.encuadra(e.p,{t:innerHeight*.27,b:innerHeight*.45,l:0});w.st.vo=[innerWidth*.15,w.st.vo[1]];w.corre(0);w.salta(e.p[0]-.0042,e.p[1]);setTimeout(()=>{if(clave===k)w.frog.g.scale.setScalar(.4)},2600)}else centra(.03,.13);await espera(700)}
  else{await cierra();w.casa();centra(0,.15);w.go('hero');await espera(500);abre();await espera(900)}}catch(x){console.error(x);abre()}manos();otraVista()}
// ---------- la cámara en la mano ----------
// Un dedo gira, dos acercan y mueven, doble toque le mira la cara. Con el mouse: arrastrar, rueda y botón derecho. También se maneja desde el control.
const V3=()=>world.cam.position.clone();let meta=null,normal=null,toque=0,mov=0;
function manos(){const c=world&&world.ctl;if(!c)return;c.enabled=true;c.enablePan=true;c.enableZoom=true;c.enableRotate=true;c.screenSpacePanning=true;c.minDistance=.9;c.maxDistance=34;c.minPolarAngle=.12;c.maxPolarAngle=1.56;c.touches={ONE:0,TWO:2};c.mouseButtons={LEFT:0,MIDDLE:1,RIGHT:2}}
const guardaVista=()=>{if(!normal&&world)normal={p:V3(),t:world.ctl.target.clone(),e:world.frog.g.scale.x,vo:world.st.vo&&[...world.st.vo]}};
const pos=()=>meta?{p:meta.p.clone(),t:meta.t.clone()}:{p:V3(),t:world.ctl.target.clone()};
function camara(a){if(!world||!world.ctl.enabled&&!meta)return;manos();guardaVista();const{p,t}=pos(),v=p.clone().sub(t),F=world.frog.g,r=v.length();
 if(a==='vuelta'){F.scale.setScalar(normal.e);world.st.vo=normal.vo;world.corre(0);meta={p:normal.p.clone(),t:normal.t.clone(),fin:1};return}
 if(a==='grande'||a==='chico'){F.scale.setScalar(Math.max(.15,Math.min(3,F.scale.x*(a==='grande'?1.15:1/1.15))));return}
 if(a==='cara'){const s=F.scale.x,o=F.position.clone();o.y+=ALTO*s;const d=V3().set(Math.sin(F.rotation.y),.1,Math.cos(F.rotation.y));meta={t:o,p:o.clone().add(d.multiplyScalar(LEJOS*s))};world.st.vo=[0,innerHeight*.11];world.corre(0);return}
 if(a==='cerca'||a==='lejos')v.setLength(Math.max(.9,Math.min(34,r*(a==='cerca'?.82:1.22))));
 else{let th=Math.atan2(v.x,v.z),ph=Math.acos(Math.max(-1,Math.min(1,v.y/r)));if(a==='izq')th-=.3;if(a==='der')th+=.3;if(a==='arriba')ph-=.16;if(a==='abajo')ph+=.16;ph=Math.max(.14,Math.min(1.54,ph));v.set(r*Math.sin(ph)*Math.sin(th),r*Math.cos(ph),r*Math.sin(ph)*Math.cos(th))}
 meta={t,p:t.clone().add(v)}}
const ALTO=1.75,LEJOS=7.6;
function llevaCamara(dt){if(!meta||!world)return;const k=1-Math.exp(-dt*6),c=world.cam.position,t=world.ctl.target;c.lerp(meta.p,k);t.lerp(meta.t,k);if(c.distanceTo(meta.p)<.01&&t.distanceTo(meta.t)<.01){if(meta.fin)normal=null;meta=null}}
const otraVista=()=>{meta=null;normal=null};
addEventListener('pointerdown',e=>{if(!world||e.target.id!=='c')return;if(world.ctl.enabled)guardaVista();meta=null;mov=0;toque=toque||0},true);
addEventListener('pointermove',e=>{if(e.buttons)mov+=Math.abs(e.movementX)+Math.abs(e.movementY)},true);
addEventListener('pointerup',e=>{if(!aire||!world||e.target.id!=='c'||e.button)return;if(mov>14){toque=0;return}const t=Date.now();if(t-toque<330){toque=0;camara('cara')}else toque=t},true);
// ---------- hablar ----------
const trozos=t=>{const o=[];let c='';for(const w of t.split(' ')){if(c&&(c+' '+w).length>78||c.length>44&&/[,:;.!?]$/.test(c)){o.push(c);c=w}else c=c?c+' '+w:w}if(c.length<14&&o.length)o[o.length-1]+=' '+c;else o.push(c);return o};
let tsub=[];function subtitula(t,src){tsub.forEach(para);const L=trozos(t.replace(/\[[^\]]*\]/g,'').trim());let a=0;tsub=L.map(x=>{const id=luego(()=>sub(x,src),a*66);a+=x.length+(/[.!?]$/.test(x)?7:3);return id})}
async function toca(it){ahora=it;salta=false;informa();pregunta(it);const t=$('#tema');pon(t,it.titulo||'');t.classList.toggle('on',!!it.titulo);const F=world&&world.frog;
 for(const s of ahorro&&it.app||it.segs){if(salta)break;tar(s.tar);if(F){F.mood=s.mood==='grave'?.35:s.mood==='duda'?.6:1}const viaja=ir(s.esc);if(!s.esc||clave==='hero'){const ms=croa(s.mood);if(F)F.croak=ms/1000}
  const M=it.textual||s.literal?{tipo:'TEXTUAL',datos:s.txt}:it.q?{tipo:'PREGUNTA',quien:it.user,q:it.q,datos:s.txt}:{tipo:'TEMA',q:it.titulo||'presentación',datos:s.txt};
  await Promise.all([viaja,habla(M,(x,f)=>{if(F)F.talk=1;it.dicho=x;subtitula(f||x,s.src);informa()})]);tsub.forEach(para);if(F){F.talk=0;F.amp=null;F.mood=1}sub('');await espera(250)}
 ahora=null;informa();if(!cola.length)await espera(it.q?1200:200);pregunta(null);t.classList.remove('on');if(!cola.length)tar(null)}
let sigue=0;async function bucle(){for(;;){await espera(120);if(!aire)continue;if(cola.length){const it=cola.shift();try{await toca(it)}catch(e){console.error(e);ahora=null;pregunta(null);tar(null);sub('');informa()}sigue=Date.now()+8000;continue}if(!auto||Date.now()<sigue)continue;await ponTema(AUTO[kt++%AUTO.length],1);if(!cola.length)sigue=Date.now()+1500}}
async function ponTema(id,delAuto){const t=TEMAS.find(x=>x.id===id);if(!t)return;try{const S=await tema(id);if(S.length&&!(delAuto&&(!auto||cola.length)))cola.push({id:nid++,titulo:/presenta|despedida/.test(id)?'':t.n,segs:S.slice(0,2)})}catch(e){console.error(e)}informa()}
// ---------- control remoto, igual que en el acto ----------
let cod=lee('cod','');if(!/^[a-z0-9]{6}$/.test(cod)){const A='abcdefghjkmnpqrstuvwxyz23456789';cod=[...crypto.getRandomValues(new Uint8Array(6))].map(x=>A[x%A.length]).join('');guarda('cod',cod)}
const loc=new URLSearchParams(location.search).get('peer'),OP=loc&&/^\d+$/.test(loc)?{host:'localhost',port:+loc,path:'/',debug:0}:{debug:0},urlC=new URL('control.html',location.href.split(/[?#]/)[0]).href;
{const q=qrcode(0,'M');q.addData(urlC+'#'+cod);q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:6,margin:2,scalable:true});pon($('#cod'),cod.toUpperCase());pon($('#urlc'),urlC.replace('https://',''))}
const red=t=>pon($('#red'),t);
// La pantalla atiende por dos caminos a la vez: directo (PeerJS) y por relevo cifrado. Cada orden trae un número: se contesta siempre y se cumple una sola vez.
let peer=null,tp=0,armado=0,conns=[],rel=null,relV=0;const hechas=new Set,LUG=()=>JSON.stringify({type:'lugares',L:lugares(),T:TEMAS.map(t=>({id:t.id,n:t.n}))});
const rl={open:true,send:t=>rel&&rel.enviar({d:t})},viva=c=>c.open&&Date.now()-c.visto<12000,hay=()=>conns.some(viva)||Date.now()-relV<15000;
const manda=o=>{const s=JSON.stringify(o),D=conns.filter(viva);D.forEach(c=>{try{c.send(s)}catch(e){}});if(!D.length&&Date.now()-relV<25000)rl.send(s)};
function recibe(t,c){let d;try{d=typeof t==='string'?JSON.parse(t):t}catch(e){return}c===rl?relV=Date.now():c.visto=Date.now();pinta();const r=o=>{try{c.send(JSON.stringify(o))}catch(e){}};
 if(d.c==='hello'){c.send(LUG());r(estado());return}if(d.c==='ping'){if(c===rl||d.p)r({type:'pong'});return}
 if(d.i){r({type:'ok',i:d.i});if(hechas.has(d.i))return;hechas.add(d.i);if(hechas.size>300)hechas.delete(hechas.values().next().value)}
 if(!aire&&d.c!=='cam'&&d.c!=='fin'&&d.c!=='ahorro'&&d.c!=='quitar')alAire(true);orden(d,c).catch(e=>console.error(e))}
const pinta=()=>{const h=hay();document.body.classList.toggle('ctl',h);red(h?'✓ Control conectado':!navigator.onLine?'Sin internet':peer&&peer.open||rel?'Listo. Abrí el control y conectalo.':'Conectando…')};
function arranca(){para(tp);armado=Date.now();try{peer&&peer.destroy()}catch(e){}conns=[];const p=peer=new Peer('kururuhd-'+cod,OP),otra=ms=>{if(peer===p){para(tp);tp=luego(()=>peer===p&&arranca(),ms)}};
 p.on('open',pinta);p.on('connection',c=>{c.visto=Date.now();c.on('open',()=>{conns.push(c);recibe('{"c":"hello"}',c)});c.on('data',d=>recibe(d,c));const f=()=>{conns=conns.filter(x=>x!==c);pinta()};c.on('close',f);c.on('error',f)});
 p.on('disconnected',()=>luego(()=>{try{peer===p&&!p.destroyed&&p.disconnected&&p.reconnect()}catch(e){otra(1500)}},1000));
 p.on('error',e=>{const t=e&&e.type;if(/unavailable-id|network|server-error|socket/.test(t||''))otra(t==='unavailable-id'?5000:3000)})}
let relN=0;async function abreRel(){const n=++relN;try{rel&&rel.cerrar()}catch(e){}rel=null;try{const r=await abrir(cod,'pantalla',m=>n===relN&&recibe(m.d,rl));if(n!==relN)return r.cerrar();rel=r;pinta()}catch(e){}}
// Al volver de TikTok (u otra aplicación) se rehace lo que el sistema haya cortado.
let fuera=0,mira=Date.now();function vuelve(ms){if(ms<2500)return;audio();reviveVoz();if(!conns.some(c=>c.open&&Date.now()-c.visto<5000))arranca();if(Date.now()-relV>5000||ms>10000)abreRel();refresca();despierta();revisa3d();informa()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){fuera=Date.now();informa()}else vuelve(Date.now()-(fuera||Date.now()))});
addEventListener('pageshow',e=>{if(e.persisted)vuelve(9999)});addEventListener('online',()=>vuelve(9999));
cada(()=>{const t=Date.now(),salto=t-mira;mira=t;if(salto>6000)return vuelve(salto);if(aire)cuidaAudio();$('#son').classList.toggle('on',aire&&V.mudo&&!ahorro);pinta();if(!conns.some(viva)&&t-armado>(peer&&peer.open&&!peer.disconnected?90000:15000))arranca()},1500);
const estado=()=>{const d=estadoDatos();return{type:'state',s:{aire,auto,ahorro,tapada:document.hidden,mudo:aire&&!ahorro&&V.mudo,ahora:ahora&&{user:ahora.user,q:ahora.q,t:ahora.titulo,dicho:ahora.dicho||''},cola:cola.map(c=>({id:c.id,t:(c.user?c.user+': ':'')+(c.q||c.titulo||'Texto tuyo')})),voz:V.estado,datos:`Informe ${d.inf} · Río ${d.rio} m`}}};
function informa(){manda(estado())}
cada(informa,2500);
const corto=n=>n.replace(/ \(.*/,'');
function lugares(){const B=INF.barrios.map(b=>({n:corto(b.n),e:b.c==='agua'&&b.f?reciente(b.f)?2:1:0})),y=new Set(B.map(b=>norm(b.n)));for(const c of COTAS)if(!y.has(norm(c[0]))){y.add(norm(c[0]));B.push({n:c[0],e:0})}return{b:B.sort((a,b)=>b.e-a.e||a.n.localeCompare(b.n,'es')),l:LOC.map(l=>({n:l.n,e:INF.lugares.some(x=>x.n===l.n&&reciente(x.f))?2:0}))}}
const dist=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let k=1;k<=b.length;k++)c[k]=Math.min(p[k]+1,c[k-1]+1,p[k-1]+(a[i-1]!==b[k-1]));p=c}return p[b.length]};
const COM=new Set('como esta estan barrio agua aca villa lote santa virgen hola buenas buenos dias noches tardes kururu zona cuando donde hay llueve lluvia llover mismo sapo para tiempo hace'.split(' '));
function parecidos(q){const P=norm(q).split(' ').filter(w=>w.length>3&&!COM.has(w));if(!P.length)return[];const{b,l}=lugares();return[...b.map(x=>({n:x.n,b:1})),...l].map(x=>{const N=norm(x.n).split(' ').filter(w=>w.length>3&&!COM.has(w));return{x,d:N.length?Math.min(...N.flatMap(n=>P.map(w=>dist(w,n)/Math.max(w.length,n.length)))):1}}).filter(o=>o.d>0&&o.d<=.3).sort((a,b)=>a.d-b.d).slice(0,4).map(o=>({n:o.x.n,b:o.x.b}))}
async function orden(m,c){const avisa=(t,mal)=>c.open&&c.send(JSON.stringify({type:'aviso',t,mal}));
 if(m.c==='hello')informa();
 else if(m.c==='q'){const q=String(m.q||'').trim().slice(0,400),u=nombre(m.u);if(!q)return;const r=await responder(q,'');if(r.aviso&&r.tipo!=='ayuda'&&!m.igual){const P=parecidos(q);if(P.length||r.tipo==='barrio?')return c.send(JSON.stringify({type:'duda',q,u:m.u||'',P}))}
  const raro=r.tipo==='nada'&&r.aviso,it={id:nid++,user:u,q:feo(q)?'':q,app:raro&&/\b(robot|inteligencia artificial|ia|de verdad|sos real|persona real|humano|quien sos|quien te (hizo|creo))\b/.test(norm(q))?[{...r.segs[0],txt:'Soy Kururú, un personaje hecho con inteligencia artificial. Me creó el profesor Ariel Cóceres, de El Colorado. Preguntame por el río, por el tiempo o por tu barrio.'}]:r.segs,segs:(raro?[{txt:'',src:'',mood:'ok',esc:null,tar:null}]:r.segs).map(s=>({...s,literal:r.tipo==='ayuda'}))};if(r.tipo==='ayuda'){cola.unshift(it);avisa('Parece un pedido de ayuda. Avisale también por privado: 911 o 103.',true)}else{cola.push(it);avisa('Kururú ya la tiene')}
  if(ahora&&!ahora.q&&!ahora.textual){salta=true;calla()}informa()}
 else if(m.c==='txt'){const t=String(m.t||'').trim().slice(0,1500);if(t){cola.push({id:nid++,textual:true,segs:[{txt:t,src:'',mood:'ok',esc:null,tar:null}]});avisa('Kururú ya lo tiene');informa()}}
 else if(m.c==='tema'){await ponTema(m.id);if(ahora&&!ahora.q&&!ahora.textual){salta=true;calla()}avisa('Va el tema')}
 else if(m.c==='cam')camara(m.a);
 else if(m.c==='fin'){aire=false;auto=false;cola.length=0;salta=true;calla();guarda('aire',0);document.body.classList.remove('aire');informa()}
 else if(m.c==='cortar'){salta=true;calla()}else if(m.c==='auto'){auto=!auto;sigue=0;if(!auto&&ahora&&!ahora.q&&!ahora.textual&&!cola.length){salta=true;calla()}informa()}
 else if(m.c==='ahorro'){ahorro=!!m.v;guarda('ahorro',ahorro);if(ahorro&&ahora){cola.unshift(ahora);salta=true;calla()}ahorrar(ahorro);avisa(ahorro?'Modo ahorrar: habla como la app original':'Volvió el humano digital');informa()}
 else if(m.c==='quitar'){const k=cola.findIndex(x=>x.id===m.id);if(k>=0)cola.splice(k,1);informa()}}
const refresca=()=>actualizar().then(()=>{if(world&&!ahora&&clave==='hero')world.data(FSA);manda(JSON.parse(LUG()));informa()}).catch(()=>{});cada(refresca,6e5);
// ---------- arranque ----------
const despierta=()=>navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{});
const completa=()=>{if(top===self&&innerHeight>innerWidth&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})};
// «al aire» queda guardado 4 horas: si el teléfono recarga la página en pleno vivo, vuelve sola y no muestra el código
function alAire(solo){aire=true;guarda('aire',Date.now());document.body.classList.add('aire');if(!solo){audio();try{speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(' '),{volume:0}))}catch(e){}completa()}if(world)world.frog.wave=3;despierta();informa()}
$('#ir').onclick=()=>alAire();if(Date.now()-lee('aire',0)<144e5)alAire(true);
cada(()=>{if(aire)guarda('aire',Date.now())},60000);
addEventListener('keydown',e=>{if((e.key==='q'||e.key==='Q')&&aire)orden({c:'fin'},rl)});
// un toque en cualquier parte devuelve el sonido y la pantalla completa
addEventListener('pointerdown',()=>{if(!aire)return;audio();V.mudo=false;$('#son').classList.remove('on');completa()});
function arma3d(){try{world=makeWorld($('#c'),()=>{});centra(0,.15);manos();world.data(FSA);clave='hero';document.body.classList.remove('no3d')}catch(e){console.error(e);world=null;document.body.classList.add('no3d')}}
// si el teléfono le saca la placa de video a la página, se arma el sapo de nuevo
let roto=0;const oye3d=()=>$('#c').addEventListener('webglcontextlost',e=>{e.preventDefault();roto=Date.now();luego(revisa3d,1200)},{once:true});
function revisa3d(){if(!roto||document.hidden)return;roto=0;const v=$('#c'),c=document.createElement('canvas');c.id='c';v.replaceWith(c);iris.classList.remove('c');arma3d();oye3d()}
let l=0;const f=n=>{requestAnimationFrame(f);if(!world||roto||document.hidden||window.__stop){l=n;return}if(n-l<30)return;const dt=Math.min(.05,(n-l)/1000||.016);l=n;if(world.frog.talk){const a=boca();world.frog.amp=a==null?null:a}llevaCamara(dt);try{world.step(dt)}catch(e){roto=1;luego(revisa3d,1000)}};
document.fonts.ready.then(()=>{arma3d();oye3d();requestAnimationFrame(f)});arranca();abreRel();refresca();bucle();
window.__e={camara,get conns(){return conns},get peer(){return peer},vuelve,get aire(){return aire},get world(){return world},cola,ir,get ahora(){return ahora},V,cod,tarjeta:tar,pregunta,sub,lugares,parecidos,responder};
