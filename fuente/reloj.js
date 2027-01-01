// Reloj que no se frena cuando la ventana queda tapada o en otra pestaña (los temporizadores comunes sí se frenan).
let w=null,n=1;const F=new Map;
try{w=new Worker(URL.createObjectURL(new Blob(["const T={};onmessage=e=>{const[c,i,m]=e.data;if(c==='t')T[i]=setTimeout(()=>{delete T[i];postMessage(i)},m);else if(c==='i')T[i]=setInterval(()=>postMessage(i),m);else{clearTimeout(T[i]);clearInterval(T[i]);delete T[i]}}"],{type:'text/javascript'})));w.onmessage=e=>{const f=F.get(e.data);if(!f)return;if(f.una)F.delete(e.data);f.f()};w.onerror=()=>{w=null}}catch(e){w=null}
export const luego=(f,ms)=>{if(!w)return setTimeout(f,ms);const i=n++;F.set(i,{f,una:1});w.postMessage(['t',i,ms]);return'w'+i};
export const cada=(f,ms)=>{if(!w)return setInterval(f,ms);const i=n++;F.set(i,{f});w.postMessage(['i',i,ms]);return'w'+i};
export const para=i=>{if(typeof i==='string'){i=+i.slice(1);F.delete(i);w&&w.postMessage(['x',i])}else if(i!=null){clearTimeout(i);clearInterval(i)}};
export const espera=ms=>new Promise(r=>luego(r,ms));
