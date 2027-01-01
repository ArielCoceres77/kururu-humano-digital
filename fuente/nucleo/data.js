import LOC0 from './loc.json';import INF0 from './inundacion.json';
const fix={'Pirane':'Pirané','Pilagas':'Pilagás','Laishi':'Laishí','Ramon Lista':'Ramón Lista'};
export const LOC=LOC0.map(l=>({n:l[0],la:l[1],lo:l[2],d:fix[l[3]]||l[3]}));
export const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
// Medidores del INA/Prefectura. Valores guardados: consultados el 25/12/2026, para que haya algo sin conexión.
const D0='2026-12-';const ser=(a)=>a.map((v,i)=>[D0+String(10+i).padStart(2,'0'),v]);
export const ST=[
 {id:55,n:'Puerto Pilcomayo',zona:'Clorinda',rio:'Paraguay',la:-25.3667,lo:-57.65,al:5.35,ev:6,s:ser([6.39,6.55,6.86,7.03,7.2,7.53,7.73,7.94,8.09,8.39,8.66,8.83,8.99,9.13,9.24])},
 {id:57,n:'Puerto Formosa',zona:'Formosa capital',rio:'Paraguay',la:-26.1833,lo:-58.1833,al:7.8,ev:8.3,s:ser([6.6,6.74,6.9,7.08,7.27,7.54,7.77,8,8.2,8.56,8.78,9.06,9.3,9.54,9.76])},
 {id:58,n:'Puerto Bermejo',zona:'desembocadura, lado chaqueño',rio:'Paraguay',la:-26.9263,lo:-58.5062,al:6.5,ev:7,s:ser([5.7,5.8,5.87,5.98,6.06,6.45,6.63,6.75,6.93,7.31,7.52,7.72,7.86,8,8.13])}];
// Río Paraná, aguas arriba y abajo de donde recibe al Paraguay
export const PA=[
 {id:19,n:'Corrientes',zona:'aguas abajo de la confluencia',rio:'Paraná',al:6.5,ev:7,s:ser([6.07,6.07,6.12,6.19,6.29,6.68,6.9,7.2,7.51,7.8,7.95,7.99,8.08,8.13,8.13])},
 {id:20,n:'Barranqueras',zona:'Chaco',rio:'Paraná',al:6,ev:6.5,s:ser([5.98,5.97,5.99,6.11,6.3,6.56,6.75,7.04,7.31,7.58,7.7,7.78,7.85,7.9,7.91])},
 {id:18,n:'Paso de la Patria',zona:'frente a la confluencia',rio:'Paraná',al:6.5,ev:7,s:ser([6.14,6.15,6.22,6.3,6.5,6.92,7.21,7.55,7.94,8.27,8.49,8.58,8.63,8.67,8.66])}];
export const YA={n:'Yacyretá',s:ser([24900,25800,26800,27500,32600,38000,39700,39000,38400,37900,34800,37200,35900,36800,37100])};
const TODOS=[...ST,...PA];TODOS.forEach(s=>{s.saved=true});
export const QUIET=[{id:2046,n:'El Colorado',rio:'Bermejo'},{id:1978,n:'Misión La Paz',rio:'Pilcomayo'}];
export const FLOW=[
 {k:'Bermejo',n:'Bermejo en El Colorado',la:-26.334,lo:-59.362,q:null},
 {k:'Pilcomayo',n:'Pilcomayo en Misión La Paz',la:-22.378,lo:-62.523,q:null}];
export const MODELS=[['ecmwf_ifs025','ECMWF','Europa'],['gfs_seamless','GFS','Estados Unidos'],['icon_seamless','ICON','Alemania'],['gem_seamless','GEM','Canadá'],['meteofrance_seamless','Météo-France','Francia'],['ukmo_seamless','Met Office','Reino Unido']];
export const W={now:null,at:0,models:{},modelsFor:null};
export const status={ina:'espera',clima:'espera',caudal:'espera',modelos:'espera'};
// Informe de inundación: se carga a mano (inundacion.json) y se vuelve a pedir al abrir, sin tocar el programa
export let INF=INF0;const fi=o=>o.fecha+(o.hora||'');
// Manda el INA: la lectura de Prefectura se usa solo si es de un día que el INA todavía no publicó
export function aplicaInf(){const S=INF.serie||{},R={57:S.ina,55:S.ina55},esI=t=>t.length===10||/T00:00/.test(t);for(const id in INF.medidas){const s=TODOS.find(x=>x.id==id);if(!s)continue;const I=s.s.filter(x=>esI(x[0]));for(const[d,v]of R[id]||[])if(!I.some(x=>x[0].slice(0,10)===d))I.push([d+'T00:00',v]);I.sort((a,b)=>a[0]<b[0]?-1:1);const u=I[I.length-1][0].slice(0,10),M=INF.medidas[id].filter(x=>x[0].slice(0,10)>u);s.s=[...I,...M];s.px=M.length?INF.medidasFuente:''}for(const id of['57','55']){const s=TODOS.find(x=>x.id==id),q=INF.prono;if(q&&q[id]&&(!s.p||!s.p.r||(s.p.e||'')<q.e))s.p={r:q[id],e:q.e}}}
const APP=['https://arielcoceres77.github.io/kururu/inundacion.json','https://raw.githubusercontent.com/ArielCoceres77/kururu/main/inundacion.json'];status.informe='espera';
export async function loadInf(){let ok=false;for(const u of APP){try{const j=await get(u+'?t='+Date.now(),9000);if(j&&j.barrios){ok=true;if(fi(j)>=fi(INF))INF=j;break}}catch(e){}}status.informe=ok?'ok':'error';aplicaInf()}
const LS='kururu_hd1';
const save=()=>{try{localStorage.setItem(LS,JSON.stringify({ll:W.ll,now:W.now,at:W.at,st:TODOS.map(s=>({s:s.s,t:s.t,p:s.p})),fl:FLOW.map(f=>({q:f.q,t:f.t}))}))}catch(e){}};
try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j){W.now=j.now;W.at=j.at;W.ll=j.ll||null;j.st&&j.st.forEach((o,i)=>{if(TODOS[i]&&o.s&&o.s.length&&o.s[o.s.length-1][0]>=TODOS[i].s[TODOS[i].s.length-1][0])TODOS[i].s=o.s;if(o.p)TODOS[i].p=o.p});j.fl&&j.fl.forEach((o,i)=>Object.assign(FLOW[i],o))}}catch(e){}
async function get(u,ms=20000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}
const iso=d=>d.toLocaleDateString('sv-SE',{timeZone:'America/Argentina/Cordoba'});
const day=n=>iso(new Date(Date.now()+n*864e5));
const ina=id=>`https://alerta.ina.gob.ar/pub/datos/datos&timeStart=${day(-15)}&timeEnd=${day(1)}&siteCode=${id}&varId=2&format=json`;
// Pronóstico oficial de altura del INA. La API da 5 valores por día sin rotular: se muestran como rango (menor a mayor).
const KNOWN={55:[1525,312],57:[3127,312],19:[1540,289],20:[3523,289]};
const findSer=o=>{if(!o||typeof o!=='object')return null;if(o.seriesid&&o.calid)return o;for(const k in o){const r=findSer(o[k]);if(r)return r}return null};
async function prono(s){if(!KNOWN[s.id])return;let k=KNOWN[s.id];try{const o=findSer((await get(`https://alerta.ina.gob.ar/pub/datos/seriesProno&siteCode=${s.id}&varId=2&format=json`)));if(o)k=[o.seriesid,o.calid]}catch(e){}
 try{const j=await get(`https://alerta.ina.gob.ar/pub/datos/datosProno&timeStart=${day(0)}&timeEnd=${day(16)}&seriesId=${k[0]}&calId=${k[1]}&siteCode=${s.id}&varId=2&format=json`);const m={};(j.data||[]).forEach(r=>{const v=parseFloat(r.valor),d=String(r.timestart).slice(0,10);if(isFinite(v))(m[d]=m[d]||[]).push(v)});
  const r=Object.keys(m).sort().map(d=>{const a=m[d].sort((x,y)=>x-y);return[d,a[0],a[a.length>>1],a[a.length-1]]});if(r.length)s.p={r,e:String((j.responseHeader||{}).forecastdate||'').slice(0,10)}}catch(e){}}
export const pron=s=>{if(!s.p||!s.p.r)return null;const h=day(0);const r=s.p.r.filter(x=>x[0]>=h);if(!r.length)return null;return{r,e:s.p.e}};
export async function loadRivers(){let ok=0;await Promise.all(TODOS.map(prono));
 try{const j=await get(ina(88).replace('varId=2','varId=4'));const a=(j.data||[]).map(r=>[String(r.timestart).slice(0,10),parseFloat(r.valor)]).filter(r=>isFinite(r[1])).sort((a,b)=>a[0]<b[0]?-1:1);if(a.length)YA.s=a}catch(e){}
 await Promise.all(TODOS.map(async s=>{try{const j=await get(ina(s.id));const a=(j.data||[]).map(r=>[String(r.timestart).slice(0,16).replace(' ','T'),parseFloat(r.valor)]).filter(r=>isFinite(r[1])).sort((a,b)=>a[0]<b[0]?-1:1);if(a.length){s.s=a;s.saved=false;s.t=Date.now();ok++}}catch(e){}}));
 await Promise.all(QUIET.map(async s=>{try{const j=await get(ina(s.id));const a=(j.data||[]).map(r=>[String(r.timestart).slice(0,16).replace(' ','T'),parseFloat(r.valor)]).filter(r=>isFinite(r[1])).sort((a,b)=>a[0]<b[0]?-1:1);s.s=a.length?a:null}catch(e){s.s=null}}));
 aplicaInf();status.ina=ok===TODOS.length?'ok':ok?'parcial':'error';save()}
export async function loadFlow(){let ok=0;await Promise.all(FLOW.map(async f=>{try{const la=[],lo=[];for(const a of[-.05,0,.05])for(const b of[-.05,0,.05]){la.push((f.la+a).toFixed(3));lo.push((f.lo+b).toFixed(3))}
 const j=await get(`https://flood-api.open-meteo.com/v1/flood?latitude=${la}&longitude=${lo}&daily=river_discharge&past_days=7&forecast_days=16`);
 let best=null,m=-1;(Array.isArray(j)?j:[j]).forEach(o=>{const v=o.daily.river_discharge;const x=Math.max(...v.filter(y=>y!=null));if(x>m){m=x;best=o}});
 if(best&&m>20){f.q=best.daily.time.map((t,i)=>[t,best.daily.river_discharge[i]]).filter(r=>r[1]!=null);f.t=Date.now();ok++}else f.q=null}catch(e){}}));status.caudal=ok===2?'ok':ok?'parcial':'error';save()}
export async function loadWeather(){try{const j=await get(`https://api.open-meteo.com/v1/forecast?latitude=${LOC.map(l=>l.la)}&longitude=${LOC.map(l=>l.lo)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&forecast_days=15&timezone=America%2FArgentina%2FCordoba`);
 W.now=j.map(o=>({c:o.current,d:o.daily}));W.at=Date.now();status.clima='ok';save()}catch(e){status.clima=W.now?'guardado':'error'}}
// Lluvia en la ciudad de Formosa: lo caído en tres días (estimado por el modelo), lo que se espera en tres días y el chaparrón más fuerte en cuatro horas
export async function loadLluvia(){try{const j=await get('https://api.open-meteo.com/v1/forecast?latitude=-26.1849&longitude=-58.1731&hourly=precipitation&past_days=3&forecast_days=4&timezone=America%2FArgentina%2FCordoba');const h=j.hourly,ah=new Date().toLocaleString('sv-SE',{timeZone:'America/Argentina/Cordoba'}).slice(0,13).replace(' ','T');let i=h.time.findIndex(t=>t.slice(0,13)===ah);if(i<0)return;const p=h.precipitation.map(x=>x||0),su=(a,b)=>p.slice(Math.max(0,a),b).reduce((x,y)=>x+y,0);let mx=0,k=i;for(let q=i;q<i+69;q++){const v=su(q,q+4);if(v>mx+.05){mx=v;k=q}}W.ll={cayo:su(i-72,i),viene:su(i,i+72),mx,en:h.time[k],at:Date.now()};save()}catch(e){}}
export async function loadModels(i){const l=LOC[i];const out={};W.modelsFor=null;await Promise.all(MODELS.map(async([m])=>{try{const j=await get(`https://api.open-meteo.com/v1/forecast?latitude=${l.la}&longitude=${l.lo}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&forecast_days=15&timezone=America%2FArgentina%2FCordoba&models=${m}`);out[m]=j.daily}catch(e){}}));
 try{const j=await get(`https://api.open-meteo.com/v1/forecast?latitude=${l.la}&longitude=${l.lo}&hourly=temperature_2m,precipitation_probability,precipitation&forecast_days=15&timezone=America%2FArgentina%2FCordoba`);W.hour=j.hourly}catch(e){W.hour=null}W.models=out;W.modelsFor=i;const n=Object.keys(out).length;status.modelos=n===6?'ok':n?'parcial':'error'}
export const wmo=c=>c==null?'sin dato':c===0?'despejado':c<3?'algo nublado':c===3?'nublado':c<50?'con niebla':c<58?'con llovizna':c<68?'con lluvia':c<78?'con aguanieve':c<83?'con chaparrones':c<95?'con chaparrones fuertes':'con tormenta';
export const icon=(c,d=1)=>c==null?'·':c===0?(d?'☀️':'🌙'):c<3?'⛅':c===3?'☁️':c<50?'🌫️':c<83?'🌧️':'⛈️';
export const lvl=s=>{const a=s.s[s.s.length-1],p=s.s[s.s.length-2];
 let dl=null;if(p){for(let i=s.s.length-2;i>=0;i--){const h=(new Date(a[0])-new Date(s.s[i][0]))/36e5;if(h>=20){if(h<=30)dl=a[1]-s.s[i][1];break}}}
 const age=Math.round((new Date(iso(new Date())+'T00:00')-new Date(a[0].slice(0,10)+'T00:00'))/864e5);
 return{v:a[1],when:a[0],d:dl,age,st:a[1]>=s.ev?2:a[1]>=s.al?1:0}};
export const flow=f=>{if(!f.q||f.q.length<5)return null;const h=day(0);let i=f.q.findIndex(r=>r[0]>=h);if(i<0)return null;const now=f.q[i][1],b=f.q[Math.max(0,i-3)][1],e=f.q[Math.min(f.q.length-1,i+5)][1];const r=(x,y)=>x>y*1.1?'sube':x<y*.9?'baja':'se mantiene';const z=f.q[i+10];return{now,past:r(now,b),next:r(e,now),far:z?r(z[1],now):null,q:f.q,i}};
export const fm=(v,d=2)=>v.toFixed(d).replace('.',',');
export const fd=s=>{const[y,m,d]=s.slice(0,10).split('-');return`${+d}/${+m}`};
export const dn=(s,i)=>i===0?'Hoy':i===1?'Mañana':['dom','lun','mar','mié','jue','vie','sáb'][new Date(s+'T12:00').getDay()];
export const VB=r=>r.past===r.next?{sube:'sube y seguiría subiendo',baja:'baja y seguiría bajando','se mantiene':'se mantiene estable'}[r.past]:`ahora ${r.past} y en cinco días ${{sube:'estaría más alto',baja:'estaría más bajo','se mantiene':'seguiría parecido'}[r.next]}`;
export const dateAt=i=>day(i);
// Noticias: solo de hoy o de ayer. Lo anterior no se cuenta, pero el lugar sigue marcado con la fecha de su último dato
export const reciente=f=>!!f&&f.slice(0,10)>=day(-1);
export const sinNov=f=>`No tengo noticias de hoy ni de ayer: la última es del ${fd(f)}. Eso no quiere decir que el agua se haya ido.`;
// Marca que pasa Ariel: va primero, como no oficial. Con of:1 ya la publicó Prefectura y se nombra así. Sale cuando hay una oficial más nueva
export const noof=s=>{const n=(INF.noof||{})[s.id];return n&&reciente(n.t)&&n.t>s.s[s.s.length-1][0]?n:null};
export const dow=(s)=>['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][new Date(s+'T12:00').getDay()];
export const longd=i=>{const s=day(i);const[y,m,d]=s.split('-');return i===0?'hoy':i===1?'mañana':`el ${dow(s)} ${+d}${m!==day(0).slice(5,7)?' de '+MES[m-1]:''}`};

// Estado de ánimo del sapo según el tiempo real del lugar
export function animo(i){const w=W.now&&W.now[i];if(!w)return'feliz';const c=w.c,t=c.temperature_2m,a=c.apparent_temperature,k=c.weather_code;const h=+new Date().toLocaleString('en-GB',{timeZone:'America/Argentina/Cordoba',hour:'2-digit',hour12:false})%24;
 if(k>=95)return'tormenta';if(k>=50)return'lluvia';if(t>=38||a>=40)return'calorazo';if(t>=32||a>=35)return'calor';if(t<=14)return'frio';if(c.wind_gusts_10m>=50)return'viento';if(k>=45)return'niebla';if(h>=1&&h<5)return'sueno';return'feliz'}

// Fechas con nombre. Las que dependen de la Pascua se calculan para cualquier año.
const pad=n=>String(n).padStart(2,'0');const isoD=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
function pascua(y){const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return new Date(y,(n/31|0)-1,n%31+1,12)}
const mas=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
const FE=[[/ (ano nuevo|primero de enero|1ro de enero) /,'Año Nuevo',y=>new Date(y,0,1,12)],[/ (fin de ano|nochevieja|ultimo dia del ano|despedida del ano) /,'el último día del año',y=>new Date(y,11,31,12)],[/ reyes /,'el Día de Reyes',y=>new Date(y,0,6,12)],[/ nochebuena /,'Nochebuena',y=>new Date(y,11,24,12)],[/ navidad /,'Navidad',y=>new Date(y,11,25,12)],[/ carnaval(es)? /,'Carnaval',y=>mas(pascua(y),-48)],[/ viernes santo /,'el Viernes Santo',y=>mas(pascua(y),-2)],[/ (domingo de )?pascuas? /,'el Domingo de Pascua',y=>pascua(y)],[/ (semana santa|jueves santo) /,'el Jueves Santo',y=>mas(pascua(y),-3)],[/ dia del trabajador /,'el Día del Trabajador',y=>new Date(y,4,1,12)]];
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
export const largo=s=>{const[y,m,d]=s.split('-');return`${new Date(s+'T12:00').toLocaleDateString('es-AR',{weekday:'long'})} ${+d} de ${MES[m-1]} de ${y}`};
const falta=s=>Math.round((new Date(s+'T12:00')-new Date(day(0)+'T12:00'))/864e5);
// Devuelve {iso, n: nombre, f: días que faltan} para una fiesta o una fecha dicha con día y mes
export function fecha(q){const s=' '+norm(q)+' ';const hoy=day(0),Y=+hoy.slice(0,4);for(const[r,n,f]of FE)if(r.test(s)){let d=isoD(f(Y));if(d<hoy)d=isoD(f(Y+1));return{iso:d,n,f:falta(d)}}
 let m=s.match(new RegExp(`(\\d{1,2}|primero) (?:de |del )?(${MES.join('|')})(?: (?:de |del )?(\\d{4}))?`));if(m){const d=m[1]==='primero'?1:+m[1],k=MES.indexOf(m[2]);let y=m[3]?+m[3]:Y;let x=isoD(new Date(y,k,d,12));if(!m[3]&&x<hoy)x=isoD(new Date(y+1,k,d,12));return{iso:x,n:'',f:falta(x)}}
 m=s.match(/ (?:el|dia|del) (?:dia )?(\d{1,2}) /);if(m&&+m[1]>=1&&+m[1]<=31&&!/ (dias|grados|metros|horas) /.test(s.slice(m.index+m[0].length-1,m.index+m[0].length+8))){for(let i=0;i<62;i++){const x=day(i);if(+x.slice(8)===+m[1])return{iso:x,n:'',f:i}}}return null}
export const parte=(q)=>{const s=' '+norm(q)+' ';if(/ (a|por|de|esta) la madrugada | madrugada /.test(s))return[0,6,'a la madrugada'];if(/ (a|por|de) la manana | temprano | esta manana /.test(s))return[6,12,'a la mañana'];if(/ siesta /.test(s))return[12,17,'a la siesta'];if(/ (la|esta) tarde | tardecita /.test(s))return[13,20,'a la tarde'];if(/ (la|esta) noche | nochecita /.test(s))return[20,24,'a la noche'];return null};
export function franja(i,d,p){const h=W.hour;if(!h||W.modelsFor!==i)return null;const a=d*24+p[0],b=d*24+p[1];const pr=h.precipitation_probability.slice(a,b).filter(v=>v!=null),t=h.temperature_2m.slice(a,b).filter(v=>v!=null),mm=h.precipitation.slice(a,b).reduce((x,y)=>x+(y||0),0);return t.length?{pr:pr.length?Math.max(...pr):null,lo:Math.min(...t),hi:Math.max(...t),mm}:null}

// Qué va a hacer cada río. Paraguay: pronóstico oficial del INA. Bermejo y Pilcomayo: modelo de caudal.
export const RIOS={Paraguay:{lim:'Límite con Paraguay',loc:'Formosa'},Bermejo:{lim:'Límite con Chaco',loc:'El Colorado'},Pilcomayo:{lim:'Límite con Paraguay, al norte',loc:'El Potrillo'},'Paraná':{lim:'No toca Formosa, pero la afecta',loc:'Herradura'}};
export function rioInfo(n){if(n==='Paraguay'||n==='Paraná'){const P=(n==='Paraguay'?[ST[1],ST[0]]:[PA[0],PA[1]]).map(s=>{const p=pron(s),l=lvl(s);if(!p)return{s,l};const m=p.r.map(x=>x[2]);if(n==='Paraná'){m.unshift(l.v)}const rr=n==='Paraná'?[[l.when.slice(0,10),l.v,l.v,l.v],...p.r]:p.r;let k=0;m.forEach((v,i)=>{if(v>m[k])k=i});const u=m.length-1;const gira=k>0&&k<u&&m[k]-m[u]>.04;return{s,l,p,u:rr[u],pico:rr[k],k,dir:gira&&m[u]<l.v?'pico':m[u]-m[0]>.05?'sube':m[u]-m[0]<-.05?'baja':'estable',gira}});const a=P[0];return{n,ofi:true,P,dir:a.dir||(a.l.d==null?null:a.l.d>.01?'sube':a.l.d<-.01?'baja':'estable'),sin:!a.p}}
 const f=FLOW.find(x=>x.k===n);const r=flow(f);if(!r)return{n,dir:null};const q=r.q.slice(r.i),v=q.map(x=>x[1]);const c=(i)=>Math.round((v[Math.min(i,v.length-1)]/v[0]-1)*100);let mx=0,mn=0;v.forEach((x,i)=>{if(x>v[mx])mx=i;if(x<v[mn])mn=i});const c5=c(5);return{n,q,v,c5,c10:v.length>10?c(10):null,mx,mn,pmx:c(mx),pmn:c(mn),dir:c5>8?'sube':c5<-8?'baja':'estable',ayer:r.past,en:d=>d<v.length?c(d):null}}
export const RD={sube:['▲','Va a crecer'],baja:['▼','Va a bajar'],estable:['●','Se mantiene'],pico:['◆','Llega al pico y después baja']};

// Efecto de remanso: qué tan alto está el Paraná y hacia dónde va
export function remanso(){const x=rioInfo('Paraná'),a=x.P[0];const y=YA.s,u=y[y.length-1],b=y[Math.max(0,y.length-6)];return{x,a,alto:a.l.st,frena:a.l.st>=1,dir:x.dir,ya:u?{v:u[1],f:u[0],d:u[1]-b[1]}:null}}
export const ESTUDIOS=[
 ['https://www.ina.gov.ar/archivos/alerta/hidro30_05_2019_1.pdf','INA, informe hidrológico, 30 de mayo de 2019','Atribuye parte de la suba en Formosa al remanso del Paraná.'],
 ['https://www.ina.gov.ar/archivos/alerta/hidro15_12_14.pdf','INA, informe hidrológico, 14 de diciembre de 2015','Suma la crecida propia del Paraguay y el remanso del Paraná.'],
 ['https://consensus.app/papers/details/w:6f58211b-8855-47b1-8218-17f82d0ef89f/?utm_source=claude_desktop','Camilloni y Barros, 2003. Journal of Hydrology','Unos dos tercios de las mayores crecidas en Corrientes ocurrieron con El Niño.'],
 ['https://consensus.app/papers/details/w:4f3e279a-816f-4df5-9e87-8b75d000835f/?utm_source=claude_desktop','Petry y otros, 2025. Communications Earth & Environment','El Niño aumenta más de 120 % la probabilidad de crecidas en la Cuenca del Plata.'],
 ['https://consensus.app/papers/details/w:a5cf85b3-b6f5-41c0-9146-72c6349acd4e/?utm_source=claude_desktop','Fleischmann y otros, 2020. Hydrological Sciences Journal','Reconstruye las grandes inundaciones de 1983, con el Paraguay alto durante meses.']];

aplicaInf();
