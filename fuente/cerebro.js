// El cerebro de Kururú en vivo: usa el mismo de la app (nucleo/brain.js) y arma respuestas y temas para decir al aire.
import{LOC,ST,PA,FLOW,W,INF,status,norm,wmo,icon,lvl,noof,fm,fd,reciente,sinNov,loadInf,loadRivers,loadFlow,loadWeather,loadLluvia,loadModels,rioInfo,dateAt}from'./nucleo/data.js';
import{answer,findPlace,findBarrio,findCalle,findCota,cotaDe,cotaTxt,barTxt,calleTxt,pideAltos,altosTxt,pideCuenca,cuencaTxt,cuenca,esBaja,bajaTxt,bajaSrc,isWeather,rioTxt,rioSrc,remTxt,stTxt,SAFE,m2}from'./nucleo/brain.js';
import COTAS from'./nucleo/cotas.json';
import{ORDEN}from'./nucleo/lugares.js';import{FR}from'./nucleo/frases.js';
export{COTAS,LOC,W,INF,status,norm,lvl,ST,noof,fm,fd,reciente};
export const FSA=LOC.findIndex(l=>l.n==='Formosa');
const esp=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
// ---------- datos en tiempo real ----------
let rAt=0,busy=null;
export const actualizar=()=>busy||(busy=Promise.allSettled([loadInf(),loadWeather(),loadLluvia(),loadRivers(),loadFlow()]).then(()=>{busy=null;rAt=Date.now()}));
export const alDia=async()=>{if(Date.now()-rAt>6e5)await esp(actualizar(),9000)};
let mP={};const modelos=async i=>{if(W.modelsFor===i&&Date.now()-(mP[i]||0)<18e5)return;await esp(loadModels(i).then(()=>{mP[i]=Date.now()}),7000)};
// ---------- texto ----------
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const limpia=t=>t.replace('En Puerto Pilcomayo,','En la zona de Clorinda, en Puerto Pilcomayo,').replace(/\s*\([^()]*https?:[^()]*\)/g,'').replace(/https?:\S+/g,'').replace(' Tocá un río y te doy el detalle.',' Preguntame por uno y te doy el detalle.').replace('Te dejo el botón para abrirlas.','Están en la página del Servicio Meteorológico.').replace(/ Revisá la conexión y tocá actualizar\./g,' Probá de nuevo en un ratito.').replace(/ Tocá actualizar y probá de nuevo\./g,' Probá de nuevo en un ratito.').replace(/ +/g,' ').replace(/ ([.,])/g,'$1').trim();
// Cómo se dice en voz alta: fechas, porcentajes y abreviaturas
export const paraVoz=t=>t.replace(/\b(\d{1,2})\/(\d{1,2})\b/g,(x,d,m)=>MES[m-1]?`${+d} de ${MES[m-1]}`:x).replace(/N°\s*/g,'número ').replace(/(\d)\s*%/g,'$1 por ciento').replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/[«»*_#]/g,'').replace(/\p{Extended_Pictographic}/gu,'');
export const frasesDe=t=>(t.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+(?:[.!?](?=\S)[^.!?]*)*[.!?]*$/g)||[t]).map(x=>x.trim()).filter(Boolean);
// Con gente inundada no van los chistes: se sacan las frases de humor sobre lluvia, y todas en los lugares complicados
const HUMOR=['lluvia','tormenta','canto'],TODO=Object.keys(FR).filter(k=>!['cuidado','dato','llegada','hola','pregunta','gracias','nose','vuelta'].includes(k));
const serio=(t,todo)=>{for(const k of todo?TODO:HUMOR)for(const f of FR[k]||[])if(!f.includes('{'))t=t.replace(' '+f,'');return t};
const duele=i=>LOC[i].n==='Formosa'||INF.lugares.some(l=>l.n===LOC[i].n);
const y=L=>L.join(', ').replace(/, ([^,]*)$/,' y $1');
const INS=/\b(put[oa]s?|puta|mierda|pelotud\w*|bolud\w*|forr[oa]s?|concha\w*|pij\w*|verga\w*|culo\w*|trol[oa]s?|cag\w*|garch\w*|sorete\w*|negr[oa]s? de|hdp|hijo de|chot\w*|mogolic\w*|poronga\w*|teta\w*|sexo|porno\w*|nazi\w*|hitler)\b/i;
export const feo=t=>INS.test(norm(t));
export const nombre=n=>{n=String(n||'').replace(/^@/,'').normalize('NFKC').replace(/[^\p{L}\p{M} ]/gu,' ').replace(/\s+/g,' ').trim();if(n.length<2||feo(n))return'';n=n.split(' ')[0].slice(0,16);return n[0].toUpperCase()+n.slice(1).toLowerCase()};
// ---------- tarjetas de datos ----------
const tClima=(n,c,at)=>({k:'clima',t:n,a:Math.round(c.temperature_2m)+'°',b:`${icon(c.weather_code,c.is_day)} ${wmo(c.weather_code)}`,c:`Sensación ${Math.round(c.apparent_temperature)}°`});
const EST=['Debajo de alerta','En nivel de alerta','Sobre evacuación'];
const tRio=(s,n)=>{const N=noof(s),l=lvl(s);return{k:'rio'+l.st,t:n||`Río ${s.rio} en ${s.id===55?'Clorinda':s.n.replace('Puerto ','')}`,a:fm(N?N.v:l.v)+' m',b:EST[(N?N.v:l.v)>=s.ev?2:(N?N.v:l.v)>=s.al?1:0],c:`Medido el ${fd(N?N.t:l.when)}`}};
export const tarjeta=e=>{if(!e)return null;if(e.v==='loc'){const w=W.now&&W.now[e.i];return w?tClima(LOC[e.i].n,w.c):null}if(e.v==='rio'){if(e.n==='Paraguay')return tRio(ST[1]);if(e.n==='Paraná')return tRio(PA[0]);const x=rioInfo(e.n);return x.dir?{k:'mod',t:'Río '+e.n,a:{sube:'▲ Sube',baja:'▼ Baja',estable:'● Igual'}[x.dir]||'–',b:`${x.c5>0?'+':''}${x.c5} % en 5 días`,c:'Estimación, no medición'}:null}return null};
const S=(txt,src='',esc=null,mood='ok',tar)=>({txt:limpia(txt),src:src.replace(/\s*\([^()]*https?:[^()]*\)/g,'').replace(/https?:\S+/g,'').trim(),esc,mood,tar:tar===undefined?tarjeta(esc):tar});
const sB=b=>S(`${/^(Avenida|Estaci|Isla|Centro|Circuito|Lote|La Chan)/.test(b.n)?'':'Barrio '}${b.n.replace(/ \(.*/,'')}. ${barTxt(b)} ${cotaDe(b.n)?cotaTxt(cotaDe(b.n)):''}`,b.t?b.s||'':'Informe de Kururú',b.p?{v:'barrio',p:b.p,n:b.n}:{v:'ciudad'},'grave',{k:reciente(b.f)&&b.c==='agua'?'rio2':'mod',t:'Barrio '+b.n.replace(/ \(.*/,''),a:'',b:reciente(b.f)?b.r||'Con información':'Sin noticias recientes',c:b.f?`Último dato: ${fd(b.f)}`:'Ciudad de Formosa'});
const iLug=n=>{const k=LOC.findIndex(l=>l.n===n);return k>=0?{v:'loc',i:k}:{v:'rio',n:'Paraguay'}};
// adónde va la gente de cada localidad: se dice siempre con su fecha
const adon=l=>l.ad?` ${/^(Evacuados|Mojón)/.test(l.n)?'':'Adónde va la gente: '}${l.ad.t} ${l.ad.f!==l.f||!reciente(l.f)?`Ese dato es del ${fd(l.ad.f)}.`:''}`:'';
const sAd=l=>S(`${l.rn||l.n}. ${l.ad.t} Es información del ${fd(l.ad.f)}: puede haber cambiado.`,l.ad.s,iLug(l.n),'grave',{k:'rio2',t:l.rn||l.n,a:'',b:'Adónde va la gente',c:`Dato del ${fd(l.ad.f)}`});
const centros=()=>S(INF.centros||'Para saber a qué centro ir, llamá al 911.','Gobierno de Formosa y Algo Está Pasando',{v:'ciudad'},'grave',{k:'rio2',t:'Centros de evacuados',a:'',b:'Llamá al 911',c:'Antes de ir'});
const sL=l=>S(reciente(l.f)?`${l.rn||l.n}. ${l.t}${l.ev?' '+l.ev:''} Es información del ${fd(l.f)}: puede haber cambiado.${adon(l)}`:`${l.rn||l.n}. ${sinNov(l.f)}${adon(l)}`,l.s||'',iLug(l.n),'grave',{k:'rio2',t:l.rn||l.n,a:'',b:reciente(l.f)?l.r||'':'Sin noticias recientes',c:`Último dato: ${fd(l.f)}`});
export const AYUDA='Si el agua avanza o corrés peligro, no esperes una respuesta por acá: llamá al 911 o a Defensa Civil, 103. Prefectura es el 106 y emergencia médica, el 107. No cruces agua en movimiento, ni a pie ni en auto.';
const sA=()=>S(AYUDA,'Defensa Civil',null,'grave',{k:'rio2',t:'Emergencias',a:'911',b:'Defensa Civil 103',c:'Prefectura 106 · Médica 107'});
const sSt=s=>S(stTxt(s,0,true),`INA y Prefectura, medido el ${fd((noof(s)||{}).t||lvl(s).when)}`,s.id===55?iLug('Clorinda'):{v:'rio',n:'Paraguay'},'grave',tRio(s));
const barAgua=()=>INF.barrios.filter(b=>b.c==='agua'&&reciente(b.f));
const resumen=()=>{const L=INF.lugares.filter(l=>l.g==='grave'&&reciente(l.f)),B=barAgua(),V=INF.barrios.filter(b=>b.c==='agua'&&b.f&&!reciente(b.f)).length;return S(`${stTxt(ST[1]).split('. ').slice(0,1).join('')}. ${B.length?`En la ciudad de Formosa tengo reportes de ayer o de hoy de ${B.length} ${B.length===1?'barrio':'barrios'} con problemas por el agua${V?`, y de otros ${V} en los días anteriores`:''}. `:'No tengo reportes nuevos de barrios con agua. '}${L.length?`Fuera de la capital, lo más complicado está en ${y(L.map(l=>l.n))}. `:''}Preguntame por tu barrio o tu localidad y te digo lo que sé.`,`Informe de Kururú del ${fd(INF.fecha)}`,{v:'ciudad'},'grave',tRio(ST[1]))};
// ---------- localidades que no están en la app: se buscan por nombre ----------
const geo={};
async function busca(q){let s=norm(q);const m=s.match(/(?:\b(?:en|desde|de|soy de|vivo en|aca en|esta|para|por)\b )((?:[a-z0-9]+ ?){1,5})$/);if(!m)return null;const NO=/^(el|la|los|las|mi|tu|hoy|manana|aca|aqui|ahi|casa|barrio|zona|lugar|tiempo|clima|rio|agua|ustedes|vos|bien|mal|todo|dia|noche|tarde|favor|semana|lluvia|calor|kururu)\b/;
 let c=m[1].trim().split(/ (?:hoy|manana|ahora|como|cual|cuanto|cuando|hay|por favor|esta|va|se|con|y|que|a la|el|gracias)\b/)[0].trim();if(c.length<4||NO.test(c)&&!/^(el|la|los|las) \w{4,}/.test(c)||/^(la|el) (zona|casa|barrio|rio|agua|lluvia|semana|noche|tarde|ciudad|provincia|tormenta|inundacion)/.test(c))return null;if(c in geo)return geo[c];
 try{const g=await esp(fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(c)}&count=20&language=es&format=json`).then(r=>r.json()),6000);const PR={Formosa:5,Chaco:4,Corrientes:3};
  const L=(g&&g.results||[]).filter(r=>/^(AR|PY)$/.test(r.country_code)&&norm(r.name)===c).sort((a,b)=>(PR[b.admin1]||0)-(PR[a.admin1]||0)||(b.population||0)-(a.population||0));if(!L.length)return geo[c]=null;const r=L[0];
  return geo[c]={n:r.name,pr:r.country_code==='PY'?'Paraguay':r.admin1===r.name?'':r.admin1,la:r.latitude,lo:r.longitude}}catch(e){return null}}
async function sExtra(g){const j=await esp(fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g.la}&longitude=${g.lo}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=2&timezone=America%2FArgentina%2FCordoba`).then(r=>r.json()),7000);const c=j.current,d=j.daily;
 return S(`En ${g.n}${g.pr?', '+g.pr:''}, hay ${Math.round(c.temperature_2m)} grados y está ${wmo(c.weather_code)}. La sensación es de ${Math.round(c.apparent_temperature)}. Para mañana, máxima de ${Math.round(d.temperature_2m_max[1])} y ${d.precipitation_probability_max[1]} por ciento de probabilidad de lluvia. De ríos y barrios de ahí no tengo un reporte.`,'Open-Meteo',null,c.weather_code>=50?'lluvia':'ok',tClima(g.n,c))}
// ---------- entender un comentario ----------
const PREG=/\?|\b(como|cuando|cuanto|cuantos|donde|que|va|van|hay|llueve|llov\w*|lluvia|rio|altura|agua|pronostico|clima|tiempo|grados|temperatura|calor|frio|inund\w*|crec\w*|baj\w*)\b/;
const URG=/^ (s o s|sos|sos ayuda|s o s ayuda) $| (auxilio|socorro|atrapad\w+|rescat\w+|nos ahogamos) | (necesit\w+|pido|piden|pedimos|manden) (\w+ )?(ayuda|bote|canoa|lancha|evacu\w+|rescate) | (estoy|estamos|quedamos|quede|esta|estan) (\w+ )?(atrapad\w+|aislad\w+) | (me|nos) (estoy |estamos |esta |estan )?inund\w+ | (entra|entro|entrando|esta entrando|metio|subio) (el )?agua (en|a) (mi|la|nuestra|las|mis) | agua (ya )?(entro|entra|esta entrando) (en|a) (mi|la|nuestra|casa) /;
const CLI=/ (temperatura|calor|frio|grados|clima|tiempo|viento|humedad|sensacion|llov\w*|lluv\w*|llueve|tormenta|pronostico) /,RIO=/ (rio|rios|altura|parana|paraguay|bermejo|pilcomayo|yacyreta|hidrometro|remanso) /;
// Nombre completo de barrio, el más largo que aparezca: así «Villa Belgrano» no es General Belgrano ni «San Juan Bautista» es San Juan.
// Los de una sola palabra (Centro, Norte, Libertad) piden que diga «barrio».
const sinP=n=>norm(n.replace(/ \(.*/,''));
function exacto(n){const dice=/ barrio /.test(n);let m=null;for(const[k,L]of[['b',INF.barrios.map(b=>[b.n,b])],['c',COTAS.map(c=>[c[0],c])]])for(const[x,o]of L){const z=sinP(x);if(n.includes(' '+z+' ')&&(dice||z.includes(' '))&&(!m||z.length>m.z.length))m={k,z,o}}return m&&!LOC.some(l=>norm(l.n).includes(m.z)&&n.includes(' '+norm(l.n)+' ')&&norm(l.n)!==m.z)&&(dice||!LOC.some(l=>norm(l.n)===m.z))?m:null}
export function detecta(q){const n=' '+norm(q)+' ',ex=exacto(n);let p=findPlace(q);if(ex&&p>=0&&!n.includes(' '+norm(LOC[p].n)+' '))p=-1;const fuera=p>=0&&p!==FSA;const D=(tipo,clave,seguro=true)=>({tipo,clave,seguro:seguro&&!feo(q)&&q.length<=220&&!/https?:|www\.|\d{7,}/i.test(q),p});
 if(URG.test(n))return D('ayuda','ayuda');
 const ng=n.replace(/ herraduras /,' herradura ');const lg=INF.lugares.find(l=>[l.n,l.rn,...(l.k||[])].some(x=>x&&ng.includes(' '+norm(x)+' ')));
 if(/ (evacuad\w*|evacuan|evacuaron|albergues?|refugi\w*|autoevacu\w*) /.test(n)||/ (adonde|a donde|donde) (\w+ ){0,2}(van|fueron|van yendo|estan yendo|llevan|llevaron|trasladan|se va) /.test(n)){if(lg&&lg.ad)return D('van',lg.n);if(!ex&&!(p>=0&&p!==FSA))return D('centros','centros');if(!ex&&p>=0)return D('inuLoc',LOC[p].n)}
 if(lg&&/ puerto pilcomayo /.test(n)&&!/ (altura|metros|mide|nivel|marca|cuanto) /.test(n))return D('lugar',lg.n);const suelto=!CLI.test(n)&&!isWeather(q)&&!RIO.test(n);
 if(!fuera){const c=findCalle(q);if(c)return D('calle',c.n);if(ex&&!(lg&&lg.n!=='Formosa')&&(!(CLI.test(n)||RIO.test(n))||/ (barrio|agua|inund\w*) /.test(n)&&!CLI.test(n)))return{...D(ex.k==='b'?'barrio':'cota',ex.o.n||ex.o[0]),o:ex.o};const b=!(lg&&lg.n!=='Formosa')&&findBarrio(q);if(b&&!(CLI.test(n)&&!/ (barrio|agua|inund\w*) /.test(n)))return D('barrio',b.n);if(/ barrio /.test(n)&&!RIO.test(n)&&!CLI.test(n)){const k=findCota(q);return k?D('cota',k[0]):D('barrio?','',false)}if(pideAltos(q))return D('altos',pideAltos(q))}
 if(pideCuenca(q))return D('cuenca','cuenca');if(esBaja(q))return D('baja','baja');
 if(lg&&suelto)return D('lugar',lg.n);
 if(/ (inundac\w*|inundad\w*|inunda|crecida|creciente) /.test(n)&&!RIO.test(n))return fuera?D('inuLoc',LOC[p].n):D('resumen','resumen');
 if(RIO.test(n)||/ (corrientes|barranqueras) /.test(n)&&p<0&&!CLI.test(n))return D('rio',(['paraguay','parana','bermejo','pilcomayo','yacyreta'].find(x=>n.includes(' '+x+' '))||'paraguay')+(p>=0?LOC[p].n:''));
 if(p>=0)return D(isWeather(q)?'pron':'loc',LOC[p].n+(isWeather(q)?'·p':''),p!==FSA||PREG.test(norm(q)));
 if(isWeather(q)||CLI.test(n))return D('clima?','',false);if(/ (hola|buenas|buen dia|buenos dias|buenas noches|buenas tardes|saludos) /.test(n))return D('saludo','saludo',false);return D('nada','',false)}
// Arma la respuesta completa. Devuelve {segs, tipo, aviso}
export async function responder(q,quien=''){await alDia();const d=detecta(q),N=nombre(quien),R=(segs,aviso='')=>{segs=[].concat(segs);if(N)segs[0]={...segs[0],txt:(d.tipo==='ayuda'?`${N}, atención. `:[`¡Hola, ${N}! `,`Te cuento, ${N}. `,`Gracias por preguntar, ${N}. `][Math.random()*3|0])+segs[0].txt};return{segs,tipo:d.tipo,aviso,clave:d.clave}};
 const A=async(i,qq=q)=>{if(isWeather(qq))await modelos(i);const a=answer(qq,i);const rv=['Paraguay','Bermejo','Pilcomayo','Paraná'].find(x=>norm(qq).includes(norm(x)));const esc=d.tipo==='rio'?(rv?{v:'rio',n:rv}:LOC[i].n==='El Colorado'?{v:'rio',n:'Bermejo'}:LOC[i].n==='Clorinda'?{v:'loc',i}:{v:'rio',n:'Paraguay'}):{v:'loc',i};return S(serio(a.text,duele(i)),a.src,esc,a.mood,d.tipo==='rio'&&!rv&&LOC[i].n==='Clorinda'?tRio(ST[0]):undefined)};
 switch(d.tipo){
  case'ayuda':return R(sA(),'Pide ayuda: además de Kururú, avisale vos por privado que llame al 911 o al 103.');
  case'calle':{const c=findCalle(q);return R(S(reciente(c.f)?`${c.n}. ${calleTxt(c)}`:`${c.n}. ${sinNov(c.f)}`,c.s||'',{v:'ciudad'},'grave',{k:'rio2',t:c.n,a:'',b:reciente(c.f)?c.r||c.e:'Sin noticias recientes',c:`Último dato: ${fd(c.f)}`}))}
  case'barrio':return R(sB(d.o||findBarrio(q)));
  case'cota':{const c=d.o||findCota(q);return R(S(`Del barrio ${c[0]} no tengo un reporte de agua en mi informe. Eso no quiere decir que esté seco. ${cotaTxt(c)} Ante cualquier duda, Defensa Civil: 103.`,'GEFOR; informe de Kururú',{v:'barrio',p:c[1]&&Array.isArray(c[1])?c[1]:[c[1],c[2]],n:c[0]},'duda',{k:'mod',t:'Barrio '+c[0],a:'',b:'Sin reporte de agua',c:'No quiere decir que esté seco'}))}
  case'altos':return R(S(altosTxt(pideAltos(q)),'GEFOR',{v:'ciudad'},'duda',null));
  case'cuenca':return R(S(cuencaTxt(),'Meteorología de Paraguay e INA',{v:'rio',n:'Paraguay'},'duda'));
  case'baja':return R(S(bajaTxt(q),bajaSrc(),{v:'rio',n:/parana/.test(norm(q))?'Paraná':'Paraguay'},'duda'));
  case'lugar':return R(sL(INF.lugares.find(l=>l.n===d.clave)));
  case'van':return R(sAd(INF.lugares.find(l=>l.n===d.clave)));
  case'centros':return R(centros());
  case'inuLoc':{const w=await A(d.p,'tiempo en '+d.clave);return R({...w,txt:`De ${d.clave} no tengo un reporte de inundación en mi informe. Eso no quiere decir que no haya agua: si ves que avanza, llamá al 103. ${serio(w.txt,true)}`,src:'Informe de Kururú y Open-Meteo'})}
  case'resumen':return R(resumen());
  case'barrio?':return R(S('De ese barrio todavía no tengo un reporte. Eso no quiere decir que esté seco. Si ves que el agua avanza, llamá a Defensa Civil, 103.','',{v:'ciudad'},'duda',null),'No reconocí el barrio. Fijate cómo está escrito, o si es de otra localidad.');
  case'loc':{const a=await A(d.p);if(d.p===FSA){const s=stTxt(ST[1]).split('. ');a.txt+=` ${s[0]}.`;a.src='Open-Meteo, INA y Prefectura'}return R(a)}
  case'pron':case'rio':return R(await A(d.p>=0?d.p:FSA));
  default:{const g=await busca(q);if(g){try{return{...R(await sExtra(g)),tipo:'extra',clave:g.n,seguro:true}}catch(e){}}
   if(d.tipo==='clima?')return R(await A(FSA),'No nombró una localidad que conozca: contesto por Formosa capital.');
   if(d.tipo==='saludo')return{segs:[S(`¡Hola${N?', '+N:''}! Bienvenido, bienvenida. Contame de qué localidad o de qué barrio sos, y te digo cómo está.`)],tipo:'saludo',aviso:''};
   const a=answer(q,FSA);const no=/Probá con: /.test(a.text);return R(S(no?'Esa no la sé, y prefiero no inventar. Preguntame por el tiempo de tu localidad, por los ríos o por tu barrio.':a.text,a.src,null,'duda',null),no?'No entendí la pregunta. Podés escribir vos la respuesta.':/ (gracias|chau|croa|quien sos) /.test(' '+norm(q)+' ')?'':'No nombró un lugar que conozca. Fijate si esta respuesta sirve.')}}}
// ---------- temas para hablar mientras llega la gente ----------
const INV=['Comentá tu localidad y te digo cómo está el tiempo ahora.','¿De qué barrio sos? Escribilo en los comentarios y te cuento qué sé.','Preguntame lo que quieras del tiempo o de los ríos. Estoy en vivo.','¿Va a llover en tu pueblo? Dejame el nombre y lo miro.','Si tenés familia en otra localidad, preguntame por ellos también.','Escribime tu barrio. Si no tengo el dato, te lo digo: yo no invento.','Compartí el vivo con alguien que tenga el río cerca.','¿Querés saber cuándo baja el agua? Preguntame en los comentarios.'];let iv=0;
export const invita=()=>S(INV[iv++%INV.length],'',null,'ok',null);
const rota={};const gira=(k,L,n)=>{if(!L.length)return[];const a=rota[k]||0;rota[k]=(a+n)%L.length;return Array.from({length:Math.min(n,L.length)},(_,i)=>L[(a+i)%L.length])};
const CUI=['Cortá la luz y el gas antes de que entre el agua.','Poné los documentos y los remedios en una bolsa cerrada.','Salí temprano, de día si podés, y avisá a dónde vas.','Llevá a los animales, o soltalos en una zona alta.','No toques cables ni postes mojados.'];
export const TEMAS=[
 {id:'presenta',n:'Presentación',d:'Quién es y cómo preguntarle',g:()=>[S('¡Croá! Soy Kururú, el sapo que mira el cielo y los ríos de Formosa. Soy un personaje hecho con inteligencia artificial, y los datos que te doy tienen fuente y fecha. Escribime tu localidad o tu barrio, y te contesto en vivo.','',{v:'hero'})]},
 {id:'resumen',n:'Inundación: resumen',d:'Ciudad y localidades más complicadas',g:()=>[resumen()]},
 {id:'rio',n:'Altura del Paraguay',d:'Formosa y Clorinda, con pronóstico',g:()=>[sSt(ST[1]),sSt(ST[0])]},
 {id:'baja',n:'¿Cuándo baja el agua?',d:'Paraguay y Paraná',g:()=>[S(bajaTxt('cuando baja el rio'),bajaSrc(),{v:'rio',n:'Paraguay'},'duda')]},
 {id:'localidades',n:'Localidades con agua',d:'Clorinda, Herradura y otras',g:()=>gira('lug',INF.lugares.filter(l=>reciente(l.f)||l.ad),2).map(sL)},
 {id:'evacuados',n:'Adónde van los evacuados',d:'Localidad por localidad',g:()=>gira('ev',[...INF.lugares.filter(l=>l.ad).map(sAd),centros()],2)},
 {id:'barrios',n:'Barrios con agua',d:'De a dos, va rotando',g:()=>gira('bar',barAgua(),2).map(sB)},
 {id:'accesos',n:'Avenidas y accesos',d:'Cortes informados',g:()=>gira('cal',(INF.calles||[]).filter(c=>reciente(c.f)),2).map(c=>S(`${c.n}. ${calleTxt(c)}`,c.s||'',{v:'ciudad'},'grave',{k:'rio2',t:c.n,a:'',b:c.r||c.e,c:`Dato del ${fd(c.f)}`}))},
 {id:'defensas',n:'Defensas y barreras',d:'Lo último de cada una',g:()=>gira('def',(INF.barreras||[]).filter(b=>b.h&&b.h[0]&&reciente(b.h[0].f)),1).map(b=>S(`Barrera de ${b.n.replace(/ \(.*/,'')}. ${b.h[0].t} ${b.x||''} Es información del ${fd(b.h[0].f)}: puede haber cambiado.`,b.h[0].s||'',b.p?{v:'barrio',p:b.p,n:b.n}:{v:'ciudad'},'grave',{k:'rio2',t:'Barrera '+b.n.replace(/ \(.*/,''),a:'',b:b.e==='duda'?'Con dudas':'Informada',c:`Dato del ${fd(b.h[0].f)}`}))},
 {id:'ciudad',n:'Tiempo en Formosa capital',d:'Ahora y mañana',g:async()=>{await modelos(FSA);const a=answer('tiempo en Formosa',FSA),b=answer('va a llover mañana en Formosa',FSA);return[S(serio(a.text,true),a.src,{v:'loc',i:FSA},a.mood),S(serio(b.text,true),b.src,{v:'loc',i:FSA},b.mood)]}},
 {id:'recorrido',n:'Recorrido por la provincia',d:'De a tres localidades',g:()=>gira('rec',ORDEN,3).map(n=>{const i=LOC.findIndex(l=>l.n===n),a=answer('tiempo en '+n,i);return S(serio(a.text,duele(i)),a.src,{v:'loc',i},a.mood)})},
 {id:'lluvia',n:'Lluvia de los próximos días',d:'Formosa capital, una semana',g:async()=>{await modelos(FSA);const a=answer('va a llover en los proximos 7 dias en Formosa',FSA);return[S(serio(a.text,true),a.src,{v:'loc',i:FSA},a.mood)]}},
 {id:'parana',n:'Cómo frena el Paraná',d:'El efecto tapón, explicado',g:()=>[S(remTxt(),'INA, informes hidrológicos',{v:'rio',n:'Paraná'},'duda')]},
 {id:'bermejo',n:'Bermejo y Pilcomayo',d:'Estimación de un modelo',g:()=>['Bermejo','Pilcomayo'].map(n=>S(rioTxt(n),rioSrc(n),{v:'rio',n},'duda'))},
 {id:'cuenca',n:'De dónde viene el agua',d:'Río arriba, en Paraguay',g:()=>{const c=cuenca();return c&&!c.vieja?[S(cuencaTxt(),'Meteorología de Paraguay e INA',{v:'rio',n:'Paraguay'},'duda')]:[]}},
 {id:'cuidados',n:'Qué hacer si el agua se acerca',d:'Consejos y teléfonos',g:()=>[S('Si el agua se acerca, hacé esto. '+gira('cui',CUI,3).join(' '),'Consejos de cuidado',null,'grave',null),sA()]},
 {id:'despedida',n:'Despedida',d:'Para cerrar el vivo',g:()=>[S('Me voy saltando. Gracias por acompañarme, por los comentarios y por compartir. Los datos cambian todo el tiempo: ante cualquier duda, llamá a Defensa Civil, 103. Cuidate, cuidá a los tuyos, y nos vemos en el próximo vivo. ¡Croá!','',{v:'hero'})]}];
export const tema=async id=>{const t=TEMAS.find(x=>x.id===id);if(!t)return[];await alDia();return(await t.g()).filter(s=>s&&s.txt)};
// Hechos para el borrador con Gemini: solo puede usar esto
export const hechos=()=>[`Fecha: ${dateAt(0)}. Informe de inundación del ${INF.fecha} ${INF.hora||''}.`,...ST.map(s=>stTxt(s)),rioTxt('Paraná'),rioTxt('Bermejo'),rioTxt('Pilcomayo'),bajaTxt('cuando baja el rio'),...(W.now?LOC.map((l,i)=>{const c=W.now[i].c;return`${l.n}: ${Math.round(c.temperature_2m)} grados, ${wmo(c.weather_code)}, sensación ${Math.round(c.apparent_temperature)}.`}):[]),...INF.lugares.filter(l=>reciente(l.f)).map(l=>limpia(`${l.n} (${fd(l.f)}): ${l.t}`)),...barAgua().map(b=>limpia(`Barrio ${b.n} (${fd(b.f)}): ${b.t}`)),...(INF.calles||[]).filter(c=>reciente(c.f)).map(c=>limpia(`${c.n} (${fd(c.f)}): ${c.t}`)),limpia(INF.centros||''),AYUDA].join('\n');
export const estadoDatos=()=>({ina:status.ina,clima:status.clima,informe:status.informe,inf:`${fd(INF.fecha)} ${INF.hora||''}`.trim(),climaAt:W.at,rio:fm((noof(ST[1])||{v:lvl(ST[1]).v}).v)});
