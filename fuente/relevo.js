// Segundo camino entre el control y la pantalla, para las redes donde la conexión directa (PeerJS) no pasa. Los mensajes viajan cifrados (AES-GCM) con una clave que sale del código de sala.
// Pasan por servidores públicos de mensajería (MQTT); sin el código no se pueden leer ni falsificar.
import mqtt from'mqtt';
const loc=new URLSearchParams(location.search).get('broker');
export const BROKERS=loc&&/^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(loc)?[loc]:['wss://mqtt.eclipseprojects.io:443/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const nuevoCodigo=()=>{const a=[];while(a.length<12){const b=crypto.getRandomValues(new Uint8Array(1))[0];if(b<AB.length*8)a.push(AB[b%AB.length])}return a.join('').replace(/(.{4})(?=.)/g,'$1-')};
export const limpiaCodigo=s=>{const c=String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length===12&&[...c].every(x=>AB.includes(x))?c.replace(/(.{4})(?=.)/g,'$1-'):''};
const b64=u=>{let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const uid=()=>b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/]/g,'x');
export async function abrir(codigo,rol,alRecibir,alEstado){
 const te=new TextEncoder,td=new TextDecoder,base=await crypto.subtle.importKey('raw',te.encode(codigo.replace(/-/g,'')),'PBKDF2',false,['deriveBits']);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('kururu-humano-digital-v1'),iterations:250000},base,384));
 const key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),sala=[...bits.slice(32)].map(x=>x.toString(16).padStart(2,'0')).join('');
 const sale=rol==='panel'?'p':'e',entra=rol==='panel'?'e':'p',T=x=>`kururuhd/${sala}/${x}`,vistos=new Set,C=[];let bc=null,vivo=true;
 const llega=async(txt)=>{try{const[a,b]=String(txt).split('.');const d=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(a),additionalData:te.encode(entra)},key,un64(b))));if(!d.i||vistos.has(d.i)||!vivo)return;vistos.add(d.i);if(vistos.size>800)vistos.delete(vistos.values().next().value);alRecibir(d)}catch(e){}};
 const n=()=>alEstado&&alEstado(C.filter(c=>c.connected).length,C.length);
 if(!/[?&]solored/.test(location.search))try{bc=new BroadcastChannel('kururuhd-'+sala);bc.onmessage=e=>{if(e.data&&e.data.r===entra)llega(e.data.t)}}catch(e){}
 for(const u of BROKERS)try{const c=mqtt.connect(u,{clientId:'khd'+uid(),clean:true,keepalive:30,reconnectPeriod:5000,connectTimeout:10000});c.on('connect',()=>{c.subscribe(T(entra),{qos:1});n()});c.on('close',n);c.on('error',()=>{});c.on('message',(t,m)=>llega(td.decode(m)));C.push(c)}catch(e){}
 return{async enviar(o){const i=o.i||uid(),iv=crypto.getRandomValues(new Uint8Array(12)),t=b64(iv)+'.'+b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(sale)},key,te.encode(JSON.stringify({...o,i})))));bc&&bc.postMessage({r:sale,t});C.forEach(c=>c.connected&&c.publish(T(sale),t,{qos:1}));return i},
  cerrar(){vivo=false;bc&&bc.close();C.forEach(c=>c.end(true))}}}
