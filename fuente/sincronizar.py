"""Trae el código del sapo y su cerebro desde el repo de la app Kururú y lo adapta al vivo.
Uso: python3 sincronizar.py [carpeta «fuente» de kururu]   (por defecto ../../kururu/fuente)"""
import sys,shutil,os
K=sys.argv[1] if len(sys.argv)>1 else '../../kururu/fuente'
F=['data.js','brain.js','frases.js','frog.js','world.js','lugares.js','ciudad.js','cine3d.js','geo.json','loc.json','cotas.json','foto.json','font.json','inundacion.json']
os.makedirs('nucleo',exist_ok=True)
for f in F: shutil.copy(f'{K}/{f}',f'nucleo/{f}')
def cambia(f,L):
    s=open(f'nucleo/{f}').read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f'nucleo/{f}','w').write(s)
cambia('data.js',[
 # el informe se lee de la app publicada, siempre el último
 ("export async function loadInf(){try{const j=await get('inundacion.json',9000);if(j&&j.barrios&&fi(j)>=fi(INF))INF=j}catch(e){}aplicaInf()}",
  "const APP=['https://arielcoceres77.github.io/kururu/inundacion.json','https://raw.githubusercontent.com/ArielCoceres77/kururu/main/inundacion.json'];status.informe='espera';\nexport async function loadInf(){let ok=false;for(const u of APP){try{const j=await get(u+'?t='+Date.now(),9000);if(j&&j.barrios){ok=true;if(fi(j)>=fi(INF))INF=j;break}}catch(e){}}status.informe=ok?'ok':'error';aplicaInf()}"),
 ("const LS='kururu1'","const LS='kururu_hd1'"),
])
cambia('frog.js',[ # la boca sigue el volumen real de la voz
 ("const w=api.talk?(.2+","const w=api.talk&&api.amp!=null?api.amp:api.talk?(.2+"),
])
print('núcleo listo:',len(F),'archivos')
