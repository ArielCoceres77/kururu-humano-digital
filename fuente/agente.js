// La voz y el cerebro de Kururú: agente conversacional de ElevenLabs, por WebSocket y sin micrófono.
// Se conecta solo mientras habla (cada minuto conectado gasta créditos) y se cierra a los 12 segundos de silencio.
import{paraVoz,frasesDe}from'./cerebro.js';import{luego,cada,para}from'./reloj.js';
export const AGENTE='agent_4201mb8xx93bew9961r4x3xqzvn5';
const loc=new URLSearchParams(location.search).get('voz'),URL0=loc&&/^ws:\/\/localhost:\d+$/.test(loc)?loc:'wss://api.elevenlabs.io/v1/convai/conversation';
export const V={estado:'lista',mudo:false};
let ac,an,gan,dat,ws=null,hz=16000,fin=0,src=[],turno=null,ocio=0;
let reloj0=-1,quieto=0;
export function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();gan=ac.createGain();an=ac.createAnalyser();an.fftSize=512;dat=new Float32Array(512);gan.connect(an);an.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{});return ac}
// Cuando TikTok toma el sonido del teléfono, el audio de la página puede quedar clavado. Se vigila y, si no avanza, se arma de nuevo.
export function cuidaAudio(){if(!ac)audio();const anda=ac.state==='running'&&ac.currentTime!==reloj0;reloj0=ac.currentTime;if(anda){quieto=0;V.mudo=false;return}quieto++;ac.resume().catch(()=>{});if(quieto>=2){V.mudo=true;if(quieto%4===2&&!src.length){try{ac.close()}catch(e){}ac=null;reloj0=-1;audio()}}}
export const reviveVoz=()=>{if(!turno)cierra()};
export function boca(){if(!ac||!src.length)return null;an.getFloatTimeDomainData(dat);let s=0;for(const x of dat)s+=x*x;return Math.min(1,Math.sqrt(s/dat.length)*6)}
// croadas de la app
function cro(t,f0,d,v,up=1.28){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';o2.type='square';for(const[x,k]of[[o,1],[o2,.5]]){x.frequency.setValueAtTime(f0*k,t);x.frequency.linearRampToValueAtTime(f0*k*up,t+d*.42);x.frequency.linearRampToValueAtTime(f0*k*.82,t+d)}f.type='bandpass';f.frequency.setValueAtTime(520,t);f.frequency.linearRampToValueAtTime(980,t+d*.45);f.frequency.linearRampToValueAtTime(480,t+d);f.Q.value=2.4;l.frequency.value=36;lg.gain.value=v*.55;l.connect(lg).connect(g.gain);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.035);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);lg.gain.setValueAtTime(v*.55,t+d*.7);lg.gain.linearRampToValueAtTime(0,t+d);o.connect(f);o2.connect(f);f.connect(g);g.connect(ac.destination);for(const x of[o,o2,l]){x.start(t);x.stop(t+d+.02)}}
const CRO={ok:[[0,122,.26,.3],[.32,138,.3,.3]],lluvia:[[0,128,.22,.3],[.26,150,.22,.3]],grave:[[0,82,.5,.34,1.08]],duda:[[0,112,.36,.28,1.75]],salto:[[0,120,.25,.25,1.6]]};
export const croa=k=>{const n=CRO[k]||CRO.ok;try{audio();if(ac.state!=='running')return 300;const t=ac.currentTime+.03;n.forEach(x=>cro(t+x[0],...x.slice(1)))}catch(e){}return Math.max(...n.map(x=>x[0]+x[2]))*1000+60};
// ---------- conexión ----------
const cierra=()=>{para(ocio);if(ws){const w=ws;ws=null;try{w.close(1000)}catch(e){}}};
const descansa=()=>{para(ocio);ocio=luego(()=>{if(!turno)cierra()},12000)};
function conecta(){if(ws&&ws.lista&&ws.readyState===1&&Date.now()-ws.ult<20000)return Promise.resolve(true);cierra();return new Promise(ok=>{let w;try{w=ws=new WebSocket(`${URL0}?agent_id=${AGENTE}`,['convai'])}catch(e){return ok(false)}const to=luego(()=>{ok(false);cierra()},7000);w.ult=Date.now();
 w.onopen=()=>w.send(JSON.stringify({type:'conversation_initiation_client_data'}));
 w.onclose=e=>{para(to);if(ws===w)ws=null;if(e.code!==1000)V.estado='ElevenLabs cortó: '+(e.reason||e.code).toString().slice(0,90);ok(false);if(turno)turno.corte()};
 w.onmessage=e=>{let m;w.ult=Date.now();try{m=JSON.parse(e.data)}catch(x){return}
  if(m.type==='ping')w.send(JSON.stringify({type:'pong',event_id:m.ping_event.event_id}));
  else if(m.type==='conversation_initiation_metadata'){para(to);hz=+(/(\d+)/.exec(m.conversation_initiation_metadata_event.agent_output_audio_format||'')||[,16000])[1];w.lista=true;V.estado='Voz de ElevenLabs';ok(true)}
  else if(m.type==='audio'&&turno&&m.audio_event.audio_base_64)turno.audio(m.audio_event.audio_base_64);
  else if(m.type==='agent_response'&&turno)turno.texto(m.agent_response_event.agent_response);
  else if(m.type==='agent_response_complete'&&turno)turno.completo=true}})}
function suena(b64){const r=atob(b64),n=r.length>>1,b=ac.createBuffer(1,n,hz),f=b.getChannelData(0);for(let i=0;i<n;i++){const v=r.charCodeAt(2*i)|r.charCodeAt(2*i+1)<<8;f[i]=(v>32767?v-65536:v)/32768}const s=ac.createBufferSource();s.buffer=b;s.connect(gan);const t=Math.max(ac.currentTime+.08,fin);s.start(t);fin=t+b.duration;src.push(s);s.onended=()=>{src=src.filter(x=>x!==s)}}
const silencio=()=>{src.forEach(s=>{try{s.stop()}catch(e){}});src=[];fin=0};
const numeros=t=>(paraVoz(t).match(/\d+/g)||[]);
// Le pasa un mensaje al agente y lo hace sonar. Primero espera el texto entero y compara los números con los datos: si aparece uno que no estaba, no suena.
function turnoAgente(msg,base,alTexto){return new Promise(async ok=>{if(!await conecta())return ok('falla');if(corte)return ok('cortado');const B=new Set(numeros(base)),buf=[];let txt='',abierto=false,ult=Date.now(),dur=0,ini=0;
 const sale=r=>{para(iv);if(turno===T)turno=null;silencio();descansa();ok(r)};
 const T=turno={audio(a){ult=Date.now();dur+=a.length*.75/2/hz;abierto?suena(a):buf.push(a)},texto(t){txt=t||'';const raro=numeros(txt).filter(x=>!B.has(x));if(base&&raro.length){V.estado='Frené un número que no estaba en los datos';cierra();return sale('raro')}abierto=true;ini=Date.now();audio();fin=ac.currentTime+.05;buf.splice(0).forEach(suena);alTexto(txt)},corte(){txt&&src.length?0:sale(corte?'cortado':'falla')}};
 const t0=Date.now(),iv=cada(()=>{if(corte)return sale('cortado');if(!txt&&Date.now()-t0>9000)return sale('falla');if(txt&&Date.now()-ult>(T.completo?250:1300)&&(ac.currentTime>fin+.12||Date.now()-ini>dur*1000+1500))return sale('ok');if(txt&&Date.now()-t0>90000)sale('ok');if(ws&&ws.readyState===1&&Date.now()%5000<110)ws.send(JSON.stringify({type:'user_activity'}))},100);
 if(ws)ws.send(JSON.stringify({type:'user_message',text:msg}))})}
// ---------- modo ahorrar y respaldo: la voz del navegador, como en la app original (no gasta créditos) ----------
const syn=window.speechSynthesis;const voz=()=>{const p=v=>(/es[-_]AR/i.test(v.lang)?100:/es[-_](419|MX|US|UY|PY)/i.test(v.lang)?40:10)+(/natural|online/i.test(v.name)?30:0);return syn?syn.getVoices().filter(v=>/^es/i.test(v.lang)).sort((a,b)=>p(b)-p(a))[0]:null};syn&&syn.getVoices();
async function respaldo(t,alTexto){for(const f of frasesDe(t)){if(corte)return;alTexto(t,f);const est=Math.max(1200,f.length*74);await new Promise(r=>{let to;const z=()=>{para(to);r()};calla2=z;const v=voz();if(!v){to=luego(z,est);return}const u=new SpeechSynthesisUtterance(paraVoz(f));u.voice=v;u.lang=v.lang;u.pitch=.72;u.rate=1.03;u.onend=z;u.onerror=()=>{para(to);to=luego(z,est)};window.__u=u;try{syn.resume&&syn.resume()}catch(e){}syn.speak(u);to=luego(()=>{syn.cancel();z()},est*1.9+1800)})}}
let corte=false,calla2=null;export const calla=()=>{corte=true;silencio();syn&&syn.cancel();calla2&&calla2();if(turno)cierra()};
let ahorro=false;const normal=()=>{V.estado=voz()?'Modo ahorrar, no gasta créditos':'Modo ahorrar. Este equipo no tiene voz en español: van solo los subtítulos'};
export const ahorrar=x=>{ahorro=x;if(x){cierra();normal()}else V.estado='Voz de ElevenLabs'};
/** tipo: PREGUNTA, TEMA o TEXTUAL. datos: texto verificado. Devuelve cuando terminó de hablar. */
export async function habla({tipo,quien='',q='',datos},alTexto){corte=false;if(ahorro){normal();return respaldo(datos||'Ese dato no lo tengo, y prefiero no inventar.',alTexto)}const D=paraVoz(datos),M=tipo==='TEXTUAL'?`TEXTUAL: ${D}`:tipo==='TEMA'?`TEMA: ${q}\nDATOS VERIFICADOS: ${D}`:`PREGUNTA${quien?' de '+quien:''}: «${q.replace(/[«»]/g,'')}»\nDATOS VERIFICADOS: ${D||'no hay datos sobre esto; si pregunta por el tiempo, los ríos o un lugar, decí que no lo tenés'}`;
 const base=D+' '+q+' 911 103 106 107';let r=await turnoAgente(M,base,alTexto);if(corte)return;if(r==='raro')r=await turnoAgente(`TEXTUAL: ${D}`,base,alTexto);if(corte||r==='ok'||r==='cortado')return;V.estado+=' · sigo con la voz del navegador';await respaldo(D||'Ese dato no lo tengo, y prefiero no inventar.',alTexto)}
