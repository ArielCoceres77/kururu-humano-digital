import * as T from 'three';
const C=h=>new T.Color(h);
const BACK=C('#7a4a20'),BACK2=C('#4f2d14'),CREAM=C('#ecd2a0'),PINK=C('#d9896c');
function hash(x,y,z){const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
function noise(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);const f=t=>t*t*(3-2*t);const u=f(x-i),v=f(y-j),w=f(z-k);const L=(a,b,t)=>a+(b-a)*t;
 return L(L(L(hash(i,j,k),hash(i+1,j,k),u),L(hash(i,j+1,k),hash(i+1,j+1,k),u),v),L(L(hash(i,j,k+1),hash(i+1,j,k+1),u),L(hash(i,j+1,k+1),hash(i+1,j+1,k+1),u),v),w)}
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:0,envMapIntensity:.75});
// colorea: belly(p)->0..1 crema
function paint(g,belly,bump=.018){const p=g.attributes.position,c=new Float32Array(p.count*3),t=new T.Color();g.computeVertexNormals();const n=g.attributes.normal;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const b=belly(x,y,z);const m=noise(x*3+9,y*3,z*3),m2=noise(x*8,y*8+4,z*8);
  t.copy(BACK).lerp(BACK2,smooth(.45,.8,m)*.85).lerp(C('#a86e35'),smooth(.55,.85,m2)*.5);t.lerp(CREAM,b);if(b>.5)t.lerp(BACK,smooth(.68,.85,m2)*.25);
  c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b;
  const d=(noise(x*11,y*11,z*11)-.5)*bump*(1.3-b);p.setXYZ(i,x+n.getX(i)*d,y+n.getY(i)*d,z+n.getZ(i)*d)}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return g}
function ell(rx,ry,rz,belly=()=>0,seg=40,bump){const g=new T.SphereGeometry(1,seg,Math.round(seg*.75));g.scale(rx,ry,rz);return new T.Mesh(paint(g,belly,bump),skin)}
function limb(a,b,r1,r2,belly=()=>0){const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B);const g=new T.SphereGeometry(1,22,26);const p=g.attributes.position;const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()),v=new T.Vector3();
 for(let i=0;i<p.count;i++){const y=p.getY(i);const up=y>0;const r=up?r2:r1;const k=Math.abs(y);// capsula conica continua
  let yy,rr;if(k<.55){const t=(y/.55+1)/2;yy=t*L;rr=r1+(r2-r1)*t}else{const a=(k-.55)/.45*Math.PI/2;yy=(up?L:0)+(up?1:-1)*Math.sin(a)*r;rr=r*Math.cos(a)}
  const h=Math.hypot(p.getX(i),p.getZ(i))||1;v.set(p.getX(i)/h*rr,yy,p.getZ(i)/h*rr).applyQuaternion(q).add(A);p.setXYZ(i,v.x,v.y,v.z)}
 return new T.Mesh(paint(g,belly,.03),skin)}
function hand(n,len,spread,web){const g=new T.Group();const pal=()=>.5;const p=ell(.17,.075,.17,pal,18);g.add(p);
 for(let i=0;i<n;i++){const a=(i-(n-1)/2)*spread;const L=len*(1-.14*Math.abs(i-(n-1)/2));const e=[Math.sin(a)*L,0,Math.cos(a)*L];g.add(limb([Math.sin(a)*.08,0,Math.cos(a)*.08],e,.062,.045,pal));const t=ell(.068,.055,.068,pal,12);t.position.set(...e);g.add(t)}
 if(web){const s=new T.Shape();s.moveTo(0,0);for(let i=0;i<n;i++){const a=(i-(n-1)/2)*spread;s.lineTo(Math.sin(a)*len*.72,Math.cos(a)*len*.72);if(i<n-1){const b=a+spread/2;s.lineTo(Math.sin(b)*len*.55,Math.cos(b)*len*.55)}}s.lineTo(0,0);const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:'#b98046',side:2,roughness:.5}));m.rotation.x=Math.PI/2;g.add(m)}
 return g}
function warts(parent,n,pick,s0,s1){const g=new T.SphereGeometry(1,10,8),m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.4,color:'#fff'}),n);const M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
 for(let i=0;i<n;i++){const [p,nn]=pick(i);const s=s0+(s1-s0)*Math.pow(Math.random(),2.2);q.setFromUnitVectors(up,nn);M.compose(p,q,new T.Vector3(s,s*.62,s));m.setMatrixAt(i,M);m.setColorAt(i,C(['#6a3b18','#8f5a28','#b57d42','#4d2a12'][i%4]))}parent.add(m)}
function onEll(r,ok){return()=>{for(;;){const u=new T.Vector3().randomDirection();if(!ok(u))continue;const p=new T.Vector3(u.x*r[0],u.y*r[1],u.z*r[2]);const n=new T.Vector3(u.x/r[0],u.y/r[1],u.z/r[2]).normalize();return[p,n]}}}
export function makeFrog(){
 const R=new T.Group(),bodyG=new T.Group(),head=new T.Group();R.add(bodyG);
 const br=[1.16,1.08,1.05];
 const body=ell(...br,(x,y,z)=>smooth(-.05,.42,z-.25*Math.max(0,y)+.1-Math.abs(x)*.28),64);body.position.set(0,1.02,-.12);bodyG.add(body);
 const wg=new T.Group();wg.position.copy(body.position);bodyG.add(wg);warts(wg,130,onEll(br,u=>u.z<.12&&u.y>-.45),.03,.115);
 // cabeza
 head.position.set(0,1.92,.12);bodyG.add(head);
 const hr=[1.02,.66,.92],K=.34;const lift=x=>K*Math.pow(Math.abs(x)/hr[0],2.2);
 function half(top){const g=new T.SphereGeometry(1,64,24,0,Math.PI*2,top?0:Math.PI/2,Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const fr=smooth(-.3,.5,z);const Y=y*(top?hr[1]*.92:hr[1]*.78);p.setXYZ(i,x*hr[0],Y+lift(x*hr[0])*fr*(1-Math.abs(y)*.9),z*hr[2]*(top?1+.05*(1-y):1.0))}
  return new T.Mesh(paint(g,top?(x,y,z)=>smooth(.3,-.02,y-lift(x))*smooth(-.1,.55,z)*.8:()=>.93,.012),skin)}
 const up=half(true);up.material=skin;head.add(up);
 const hw=new T.Group();head.add(hw);warts(hw,34,onEll([hr[0],hr[1]*.92,hr[2]],u=>u.y>.35&&u.z<.35),.02,.06);
 const inside=new T.MeshStandardMaterial({color:'#7c1f22',roughness:.55,side:2});
 function disc(dy){const g=new T.CircleGeometry(1,48);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const fr=smooth(-.3,.5,z);p.setXYZ(i,x*hr[0]*.965,lift(x*hr[0])*fr+dy,z*hr[2]*.965)}g.computeVertexNormals();return new T.Mesh(g,inside)}
 head.add(disc(.015));
 const jawP=new T.Group();jawP.position.set(0,0,-.55);head.add(jawP);const jaw=new T.Group();jaw.position.set(0,0,.55);jawP.add(jaw);
 jaw.add(half(false),disc(-.015));
 function lip(dy,z0,col){const pts=[];for(let i=0;i<=40;i++){const a=-Math.PI*.44+Math.PI*.88*i/40;const x=Math.sin(a)*hr[0]*z0,z=Math.cos(a)*hr[2]*z0;pts.push(new T.Vector3(x,lift(x)*smooth(-.3,.5,Math.cos(a))+dy,z))}return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.036,8),new T.MeshStandardMaterial({color:col,roughness:.42}))}
 head.add(lip(.012,1.03,'#c99456'));jaw.add(lip(-.012,.99,'#e3bd84'));
 const ton=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshStandardMaterial({color:'#dd7a78',roughness:.38}));ton.scale.set(.5,.1,.5);ton.position.set(0,.05,.3);jaw.add(ton);
 // cachetes y narinas
 for(const s of[-1,1]){const ch=new T.Mesh(new T.SphereGeometry(.17,20,14),new T.MeshStandardMaterial({color:'#d48b62',roughness:.5}));ch.scale.set(.55,.8,.8);ch.position.set(s*.93,.31,.36);head.add(ch);
  const no=new T.Mesh(new T.SphereGeometry(.03,10,8),new T.MeshStandardMaterial({color:'#2a120a',roughness:.8}));no.scale.set(1.2,.8,.6);no.position.set(s*.13,.35,.79);head.add(no);
  const par=ell(.16,.12,.32,()=>.45,20);par.position.set(s*.72,.38,-.35);par.rotation.y=-s*.4;head.add(par)}
 // ojos
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;const x=cv.getContext('2d');x.fillStyle='#fdfaf2';x.fillRect(0,0,512,256);
 const y0=0,iris=66,pup=39;for(let i=0;i<512;i++){const l=.75+.35*Math.random();const g=x.createLinearGradient(0,pup,0,iris);g.addColorStop(0,`rgb(${250*l|0},${196*l|0},${38*l|0})`);g.addColorStop(.6,`rgb(${205*l|0},${128*l|0},22)`);g.addColorStop(1,'#4a230c');x.fillStyle=g;x.fillRect(i,pup-2,1,iris-pup+2)}
 x.fillStyle='#0c0705';x.fillRect(0,0,512,pup);
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const em=new T.MeshStandardMaterial({map:tx,roughness:.08,envMapIntensity:.9});
 const eyes=[],lids=[];
 for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.52,.62,.3);head.add(e);const so=ell(.37,.37,.35,()=>.1,28);so.position.z=-.09;e.add(so);
  const ball=new T.Group();const g=new T.SphereGeometry(.31,40,28);g.rotateX(Math.PI/2);const m=new T.Mesh(g,em);ball.add(m);ball.position.z=.09;e.add(ball);
  const hl=new T.Mesh(new T.SphereGeometry(.042,10,8),new T.MeshBasicMaterial({color:'#fff'}));hl.position.set(.09,.13,.355);e.add(hl);
  const lg=paint(new T.SphereGeometry(.345,28,14,0,Math.PI*2,0,Math.PI/2),()=>.15,.006);const lid=new T.Mesh(lg,skin);lid.position.z=.08;e.add(lid);
  const rim=new T.Mesh(new T.TorusGeometry(.305,.035,8,36),new T.MeshStandardMaterial({color:'#a2683a',roughness:.45}));rim.position.z=.1;e.add(rim);
  eyes.push(ball);lids.push(lid);e.rotation.y=s*.16}
 // saco vocal
 const sac=new T.Mesh(new T.SphereGeometry(1,30,20),new T.MeshStandardMaterial({color:'#f0d6a6',roughness:.35}));sac.position.set(0,1.42,.62);sac.scale.setScalar(.4);bodyG.add(sac);
 // patas
 const inb=()=>.12;
 for(const s of[-1,1]){const th=ell(.42,.52,.72,()=>.05,30);th.position.set(s*1.06,.5,-.2);th.rotation.y=s*.25;R.add(th);const tw=new T.Group();tw.position.copy(th.position);tw.rotation.copy(th.rotation);R.add(tw);warts(tw,24,onEll([.42,.52,.72],u=>u.x*s>.1&&u.y>-.2),.025,.07);
  const f=hand(5,.52,.33,true);f.position.set(s*1.12,.07,.55);f.rotation.y=s*.5;R.add(f)}
 const pl=new T.Group();pl.add(limb([-.86,1.32,.42],[-1.0,.72,.82],.27,.2,inb),limb([-1.0,.72,.82],[-.8,.12,1.08],.2,.13,inb));const h1=hand(4,.36,.42);h1.position.set(-.79,.06,1.16);h1.rotation.y=-.25;pl.add(h1);pl.children.forEach(o=>{o.position.x+=.86;o.position.y-=1.32;o.position.z-=.42});const plP=new T.Group();plP.position.set(-.86,1.32,.42);plP.add(pl);{const w=new T.Group();warts(w,16,()=>{const t=Math.random()*.8,a=Math.random()*3.1+1.6;const c=new T.Vector3(-.86-.14*t,1.32-.6*t,.42+.4*t),n=new T.Vector3(Math.cos(a),.15,-Math.sin(a)*.6).normalize();return[c.add(n.clone().multiplyScalar(.24-.05*t)),n]},.025,.055);pl.add(w);w.position.set(.86,-1.32,-.42)}R.add(plP);
 const arm=new T.Group();arm.position.set(.88,1.34,.42);arm.add(limb([0,0,0],[.36,-.36,.26],.26,.18,inb));const fore=new T.Group();fore.position.set(.36,-.36,.26);arm.add(fore);fore.add(limb([0,0,0],[.2,.52,.22],.18,.12,inb));const h2=hand(4,.36,.42);h2.position.set(.23,.62,.24);h2.rotation.set(-Math.PI/2+.15,0,0);h2.rotation.order='XYZ';const hw2=new T.Group();hw2.add(h2);fore.add(hw2);R.add(arm);
 // --- estados de ánimo según el tiempo ---
 const lm=(c,r=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,side:2});
 // paraguas de camalote
 const par=new T.Group();par.position.set(1.44,1.62,.95);{const top=new T.Vector3(-1.0,2.15,-.62);par.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.05,-.45,.03),new T.Vector3(0,.3,0),new T.Vector3(-.35,1.3,-.25),top]),20,.055,8),lm('#6fa648')));
  const lf=new T.Group();lf.position.copy(top);lf.rotation.z=.1;par.add(lf);const g=new T.CircleGeometry(1.75,56);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y)/1.75,a=Math.atan2(y,x);const nt=Math.exp(-Math.pow((a-Math.PI/2)/.16,2))*.35;const k=1-nt*r;p.setXYZ(i,x*k,-r*r*.42+Math.sin(a*9)*.045*r,y*k)}g.computeVertexNormals();
  const g2=new T.RingGeometry(.01,1.75,56,7);const q=g2.attributes.position;const col=new Float32Array(q.count*3);for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),r=Math.hypot(x,y)/1.75,a=Math.atan2(y,x);const k=1-Math.exp(-Math.pow((a-Math.PI/2)/.16,2))*.35*r;q.setXYZ(i,x*k,-r*r*.42+Math.sin(a*9)*.045*r,y*k);const c=C('#4f9a3c').lerp(C('#86c25a'),Math.pow(Math.abs(Math.cos(a*4.5)),8)*.8);col.set([c.r,c.g,c.b],i*3)}g2.setAttribute('color',new T.BufferAttribute(col,3));g2.computeVertexNormals();lf.add(new T.Mesh(g2,new T.MeshStandardMaterial({vertexColors:true,side:2,roughness:.35})));
  const fl=new T.Group();fl.position.y=.02;lf.add(fl);for(let i=0;i<6;i++){const m=new T.Mesh(new T.SphereGeometry(.2,10,8),lm(i===0?'#8f6fd0':'#b79be0',.6));const a=i*Math.PI/3;m.scale.set(.75,.22,1.35);m.position.set(Math.sin(a)*.24,.2,Math.cos(a)*.24);m.rotation.set(-.55,a,0,'YXZ');fl.add(m)}const ye=new T.Mesh(new T.SphereGeometry(.1,10,8),lm('#f6d24a'));ye.position.y=.24;fl.add(ye)}par.visible=false;R.add(par);
 const drips=[];for(let i=0;i<14;i++){const m=new T.Mesh(new T.SphereGeometry(.045,8,6),new T.MeshStandardMaterial({color:'#cfeaf2',roughness:.1,transparent:true,opacity:.85}));m.scale.y=1.7;m.userData={a:i/14*6.283,k:Math.random()};par.add(m);drips.push(m)}
 // transpiración
 const sw=[];for(let i=0;i<9;i++){const m=new T.Mesh(new T.SphereGeometry(.062,10,8),new T.MeshStandardMaterial({color:'#bfe6f5',roughness:.08,transparent:true,opacity:.9}));m.scale.set(1,1.5,.8);const a=[-1.15,1.15,-.55,.6,-1.4,1.4,0,-.85,.9][i];m.userData={a,k:i*.37%1};m.visible=false;head.add(m);sw.push(m)}
 // pantalla de palma y tereré, en la mano
 const held=new T.Group();held.position.set(.23,.66,.36);fore.add(held);const fan=new T.Group();{const h=new T.Mesh(new T.CylinderGeometry(.035,.04,.8,8),lm('#8a5a30'));h.position.y=.05;fan.add(h);for(let i=0;i<11;i++){const a=(i-5)*.2;const m=new T.Mesh(new T.ConeGeometry(.12,.95,4),lm(i%2?'#d9c07a':'#c4a65c',.8));m.scale.z=.16;m.position.set(Math.sin(a)*.62,.42+Math.cos(a)*.62,0);m.rotation.z=Math.PI-a;fan.add(m)}}held.add(fan);
 const ter=new T.Group();{const g=new T.Mesh(new T.CylinderGeometry(.17,.1,.5,16),lm('#4a3020',.35));g.position.y=.12;const rm=new T.Mesh(new T.TorusGeometry(.17,.025,8,20),lm('#d8d8d4',.2));rm.rotation.x=Math.PI/2;rm.position.y=.37;const y=new T.Mesh(new T.CylinderGeometry(.155,.155,.02,14),lm('#7d9a3c'));y.position.y=.36;const bo=new T.Mesh(new T.CylinderGeometry(.018,.018,.55,6),lm('#e4e4e0',.2));bo.position.set(-.05,.55,-.03);bo.rotation.z=.28;ter.add(g,rm,y,bo);const ic=new T.Mesh(new T.BoxGeometry(.1,.1,.1),lm('#dff4fb',.1));ic.position.set(.06,.4,.04);ter.add(ic)}held.add(ter);
 // bufanda para el frío
 const buf=new T.Group();for(let i=0;i<3;i++){const m=new T.Mesh(new T.TorusGeometry(.98-.03*i,.13,10,40),lm(['#b0392a','#f0e6d2','#b0392a'][i],.9));m.rotation.x=Math.PI/2;m.position.set(0,1.62-i*.13,.08);m.scale.y=.95;buf.add(m)}for(let i=0;i<4;i++){const m=new T.Mesh(new T.BoxGeometry(.3,.2,.1),lm(i%2?'#f0e6d2':'#b0392a',.9));m.position.set(-.42,1.28-i*.19,1.08+i*.015);buf.add(m)}bodyG.add(buf);
 // zzz
 const zs=[];for(let i=0;i<3;i++){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.font='800 54px Kururu,sans-serif';q.fillStyle='#f5e9cf';q.textAlign='center';q.fillText('z',32,46);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.userData.k=i/3;R.add(s);zs.push(s)}
 const fly2=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshStandardMaterial({color:'#1b1712'}));R.add(fly2);
 let pT=2.5,pN='saludo',pK=0,pTalk=0,gy=0,hz=0,hy=0,hx=0,dy=0;
 // ax,az,fz: brazo derecho; lx: brazo izquierdo; by: giro del cuerpo; h*: cabeza; dy: altura; m: boca
 const PO={saludo:{ax:-.35,m:.42},descanso:{az:-.42,fz:-2.65,m:.12},curioso:{az:-.42,fz:-2.65,hz:.24,hy:.22,by:.18,m:.05},lado1:{az:-.42,fz:-2.65,by:-.62,hy:-.12,m:.22},lado2:{az:-.42,fz:-2.65,by:.6,hy:.15,hz:-.08,m:.34},croa:{az:-.42,fz:-2.65,hx:-.16,m:0},rasca:{ax:-.3,fz:.78,hz:-.2,m:.1},saltito:{az:.1,fz:-.5,lx:-.35,m:.5},agachado:{az:-.42,fz:-2.65,dy:-.16,hx:.1,m:.03},senala:{az:.35,fz:-.95,by:-.12,hy:.2,m:.3},dosmanos:{ax:-.2,az:.15,fz:-.1,lx:-1.95,hx:-.08,m:.55},lengua:{az:-.42,fz:-2.65,hx:-.05,m:.5},pecho:{ax:-.5,az:-.25,fz:1.25,hz:.1,m:.25}}; const base=skin.color.clone(),tint={calor:C('#ffd9c4'),calorazo:C('#ffb59c'),frio:C('#c3d6ee')};let um=0;
 let blink=2,look=[0,0],lookT=[0,0],nextLook=1,mouth=.35;
 const api={g:R,talk:0,wave:3,croak:0,mood:1,ani:'feliz',get umb(){return um},
  update(dt,t){ // boca
   const A=api.ani,hot=A==='calorazo',wet=A==='lluvia'||A==='tormenta';const w=api.talk&&api.amp!=null?api.amp:api.talk?(.2+.8*Math.abs(Math.sin(t*9.3)*Math.sin(t*5.1+1))):hot?.5+.28*Math.sin(t*11):A==='frio'?.12+.1*Math.abs(Math.sin(t*30)):A==='sueno'?.1+.05*Math.sin(t*1.5):(PO[pN]&&PO[pN].m!=null?PO[pN].m:.42)*api.mood;mouth+=(w-mouth)*Math.min(1,dt*18);jawP.rotation.x=.04+mouth*.46;
   const br=Math.sin(t*1.9);body.scale.set(1+br*.012,1+br*.01,1+br*.018);head.position.y=1.92+br*.014;head.rotation.z=Math.sin(t*.7)*.045+(api.talk?Math.sin(t*2.6)*.03:0);head.rotation.x=(api.talk?Math.sin(t*3.7)*.035:0)-.03;head.rotation.y=Math.sin(t*.43)*.1;
   api.croak=Math.max(0,api.croak-dt);const cr=api.croak>0?Math.abs(Math.sin(api.croak*7)):0;sac.scale.set(.42+cr*.36,.36+cr*.32,.36+cr*.36);
   blink-=dt;if(blink<-.16)blink=1.6+Math.random()*3.5;const b=blink<0?Math.sin(-blink/.16*Math.PI):0;const hap=Math.max(.12*(1-api.mood),{calor:.16,calorazo:.36,sueno:.72,viento:.3,niebla:.28}[A]||0);lids.forEach(l=>l.rotation.x=-1.05+(b+hap)*1.6);
   nextLook-=dt;if(nextLook<0){nextLook=1+Math.random()*2.5;lookT=[(Math.random()-.5)*.5,(Math.random()-.5)*.25]}look[0]+=(lookT[0]-look[0])*dt*9;look[1]+=(lookT[1]-look[1])*dt*9;eyes.forEach(e=>e.rotation.set(look[1],look[0],0));
   api.wave=Math.max(0,api.wave-dt);const wv=api.wave>0&&!wet?1:0;
   um+=((wet?1:0)-um)*Math.min(1,dt*5);par.visible=um>.02;par.scale.set(um,.35+.65*um,um);par.rotation.z=Math.sin(t*1.7)*.035+(A==='tormenta'?Math.sin(t*23)*.012:0);if(par.visible)drips.forEach(m=>{const u=m.userData;u.k+=dt*1.5;if(u.k>1){u.k=0;u.a=Math.random()*6.283}m.position.set(-1+Math.cos(u.a)*1.72,1.72-u.k*u.k*3.2,-.62+Math.sin(u.a)*1.72)});
   const ns=hot?9:A==='calor'?4:0;sw.forEach((m,i)=>{m.visible=i<ns;if(!m.visible)return;const u=m.userData;u.k+=dt*(hot?.55:.3);if(u.k>1)u.k=0;const y=.52-u.k*.62;const rx=1.02*Math.sqrt(Math.max(.1,1-Math.pow(y/.75,2)));m.position.set(Math.sin(u.a)*rx*1.04,y,Math.cos(u.a)*rx*.92+.04);m.scale.setScalar(Math.min(1,u.k*5)*(hot?1.25:1));m.scale.y*=1.5});
   fan.visible=hot&&!wv;ter.visible=A==='calor'&&!wv;buf.visible=A==='frio';zs.forEach(s=>{s.visible=A==='sueno';const u=s.userData;u.k=(u.k+dt*.3)%1;s.position.set(.9+u.k*.9,2.9+u.k*1.5,.4);s.scale.setScalar(.25+u.k*.45);s.material.opacity=Math.sin(u.k*Math.PI)});ton.position.z+=((hot?.62:.3)-ton.position.z)*Math.min(1,dt*4);ton.position.y=hot?.03:.05;skin.color.lerp(tint[A]||base,Math.min(1,dt*2));
   bodyG.position.x=A==='frio'?Math.sin(t*47)*.022:A==='tormenta'?Math.sin(t*39)*.014:0;bodyG.rotation.z=A==='viento'?-.1+Math.sin(t*2.3)*.06:0;bodyG.position.y=A==='feliz'&&!api.talk?Math.max(0,Math.sin(t*2.6))*.05:hot?-.06:0;
   // --- poses: cambia de postura y de cara cada pocos segundos ---
   pT-=dt;if(pT<0||(api.talk&&!pTalk)){const L=api.pose?[api.pose]:api.talk?['senala','dosmanos','descanso','curioso','pecho','saludo','lado2']:A==='sueno'?['descanso','agachado','lado1']:['descanso','curioso','lado1','lado2','croa','rasca','saltito','agachado','saludo','lengua','dosmanos','pecho'];let n;do n=L[Math.random()*L.length|0];while(L.length>1&&n===pN);pN=n;pT=api.talk?1.5+Math.random()*1.4:n==='saltito'?1.5:n==='lengua'?1.7:n==='croa'?1.9:2.8+Math.random()*2.6;pK=0;if(n==='croa'&&!api.talk)api.croak=1.6}pTalk=api.talk;pK+=dt;
   const Q=PO[wv?'saludo':pN]||PO.descanso;let ax=Q.ax||0,az=Q.az||0,fz=Q.fz||0,lx=Q.lx||0;
   if(pN==='saludo'||wv)fz=Math.sin(t*9)*.38;if(pN==='rasca'&&!wv)fz=.78+Math.sin(t*17)*.1;if(pN==='dosmanos'&&!wv){fz+=Math.sin(t*6)*.18;lx+=Math.sin(t*6+1)*.14}if(api.talk&&!wv)fz+=Math.sin(t*4.3)*.12;
   if(wet){ax=0;az=0;fz=0;if(lx<-.8)lx=-.5}else if(!wv&&hot){ax=-.15;az=0;fz=.35+Math.sin(t*10)*.32}else if(!wv&&A==='calor'){const sip=Math.sin(t*.9)>.72;ax=sip?-.25:-.15;az=0;fz=sip?.75:.12}
   const e1=Math.min(1,dt*6),e2=Math.min(1,dt*(pN==='rasca'||hot||wv||pN==='saludo'?14:6)),e3=Math.min(1,dt*4);
   arm.rotation.x+=(ax-arm.rotation.x)*e1;arm.rotation.z+=(az-arm.rotation.z)*e1;fore.rotation.z+=(fz-fore.rotation.z)*e2;plP.rotation.x+=(lx-plP.rotation.x)*e1;plP.rotation.z+=((lx<-.8?-.35:0)-plP.rotation.z)*e1;
   gy+=((Q.by||0)*(wet?.4:1)-gy)*e3;hz+=((Q.hz||0)-hz)*e3;hy+=((Q.hy||0)-hy)*e3;hx+=((Q.hx||0)-hx)*e3;dy+=((Q.dy||0)-dy)*e3;R.children.forEach(o=>{});api.turn=gy;head.rotation.z+=hz;head.rotation.y+=hy;head.rotation.x+=hx;bodyG.position.y+=dy;
   api.lift=pN==='saltito'&&!wet&&!hot&&pK<1.3?Math.abs(Math.sin(pK/1.3*Math.PI*2))*.42:0;
   const lk=pN==='lengua'&&!api.talk&&!wet?Math.max(0,Math.sin(Math.min(1,Math.max(0,(pK-.45)/.5))*Math.PI)):0;ton.scale.z=.5+lk*1.15;ton.position.z+=lk*.55*dt*60*.35;fly2.visible=pN==='lengua'&&!api.talk&&!wet&&pK<.75;fly2.position.set(.35+Math.sin(t*13)*.12,2.1+Math.sin(t*17)*.1,2.6);
}};
 return api}
