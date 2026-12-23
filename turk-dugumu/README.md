# Türk düğümü

Kaydırdıkça aşağıdan yukarı, ilmek ilmek dokunan tek parça bir halı. Son panoyu okur kendi adı ve memleketiyle dokur.

- `src/`: sayfa, stil, sahne (`ana.js`), gölgelendiriciler, ses (`ses.js`), 81 il (`iller.js`)
- `build/`: halıyı çizen Python kodu; `python3 build/dokuma.py` → `hali.png`, `bolgeler.png`, `hali.json`
- `python3 derle.py` → `dist/index.html` (tek dosya, dış bağımlılık yok)
- `.github/workflows/turk-dugumu.yml`: `main`e gelen `dist/` klasörünü GitHub Pages'e koyar

Bütün desenler ve müzik bu depoda koddan üretilir. Yazı tipleri: Grenze ve Noto Sans Old Turkic (SIL OFL 1.1).
