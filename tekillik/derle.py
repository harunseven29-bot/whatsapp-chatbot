#!/usr/bin/env python3
"""src/ + build/zihin.wasm + yazi/ -> dist/index.html (tek dosya, dış bağımlılık yok)."""
import base64, json, pathlib, sys
K = pathlib.Path(__file__).parent
oku = lambda p: (K / p).read_text(encoding='utf-8')
b64 = lambda p: base64.b64encode((K / p).read_bytes()).decode()
EXT = 'U+11E-11F,U+130,U+15E-15F'
def yuz(ad, dosya, gen):
    a = f"@font-face{{font-family:{ad};font-weight:100 900;font-stretch:{gen};font-display:block;src:url(data:font/woff2;base64,"
    return a + b64(f'yazi/{dosya}-latin.woff2') + f") format('woff2')}}\n" + a + b64(f'yazi/{dosya}-latin-ext.woff2') + f") format('woff2');unicode-range:{EXT}}}\n"
sure = (K / 'build/sure.txt').read_text().strip() if (K / 'build/sure.txt').exists() else 'bir saatten az'
betik = 'const SURE = ' + json.dumps(sure, ensure_ascii=False) + ';\nconst ISCI = ' + json.dumps(oku('src/isci.js'), ensure_ascii=False).replace('</', '<\\/') + ';\nconst WASM = "' + b64('build/zihin.wasm') + '";\n' + oku('src/alan.js') + oku('src/ses.js') + oku('src/ana.js')
s = oku('src/sayfa.html').replace('/*YAZI*/', yuz('Gosterge', 'anybody', '50% 150%') + yuz('Metin', 'archivo', '62% 125%')).replace('/*STIL*/', oku('src/stil.css')).replace('/*SUREUZUN*/', sure.replace(' sa', ' saat').replace(' dk', ' dakika')).replace('/*BETIK*/', betik)
(K / 'dist').mkdir(exist_ok=True); (K / 'dist/index.html').write_text(s, encoding='utf-8')
print('dist/index.html', len(s) // 1024, 'KB')
