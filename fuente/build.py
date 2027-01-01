import subprocess,base64
f=base64.b64encode(open('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2','rb').read()).decode()
for js,tpl,out in[('pantalla.js','pantalla.html','../index.html'),('control.js','control.html','../control.html')]:
    subprocess.check_call(f'npx esbuild {js} --bundle --minify --format=iife --target=es2020 --charset=utf8 --define:global=globalThis --outfile=b.js --log-level=warning',shell=True)
    h=open(tpl).read();j=open('b.js').read().replace('</script','<\\/script')
    open(out,'w').write(h.replace('%%FONT%%',f).replace('%%JS%%',j));print(out,round(len(h+j+f)/1e6,2),'MB')
subprocess.run('rm -f b.js',shell=True)
