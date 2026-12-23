"""src/ → tek dosyalık sayfa (dist/index.html)"""
import base64,json,os
R=os.path.dirname(os.path.abspath(__file__)); b=lambda p:base64.b64encode(open(f'{R}/{p}','rb').read()).decode(); t=lambda p:open(f'{R}/src/{p}',encoding='utf8').read()
css=t('stil.css').replace('{{G400}}',b('build/grenze-400-normal.woff2')).replace('{{G400I}}',b('build/grenze-400-italic.woff2')).replace('{{G700}}',b('build/grenze-700-normal.woff2')).replace('{{ORHUN}}',b('build/orhun.woff2'))
meta=json.load(open(f'{R}/hali.json'))
veri='const HALI='+json.dumps(meta,ensure_ascii=False)+';\nconst HALI_PNG="data:image/png;base64,'+b('hali.png')+'";\nconst BOLGE_PNG="data:image/png;base64,'+b('bolgeler.png')+'";\n'+t('iller.js')
gl='const GLSL='+json.dumps({k:t(k) for k in ('hali.frag','ip.vert','ip.frag')})+';\n'
h=t('sayfa.html').replace('/*CSS*/',css).replace('/*VERI*/',veri).replace('/*SES*/',t('ses.js')).replace('/*ANA*/',gl+t('ana.js'))
os.makedirs(f'{R}/dist',exist_ok=True); open(f'{R}/dist/index.html','w',encoding='utf8').write(h); print('dist/index.html',len(h)//1024,'KB')
