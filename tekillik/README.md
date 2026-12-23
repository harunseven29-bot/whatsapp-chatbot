# Sıra sende

Dörtlü oynadığın bir sayfa. Rakibin, sayfa açıldığında hiçbir şey bilmeyen bir zihin. Yalnız sen düşünürken kendi kendine oynayarak öğreniyor ve beş saniyede bir iki kat hızlanıyor.

- **Zihin** (`build/zihin.c` → `zihin.wasm`, 19 KB): 28 adet 8 haneli desen tablosu, geriye doğru λ-getirisi, ağırlık başına uyarlanan adım. Hazır bilgi yok; yalnız kurallar ve sonuç. İnsana karşı, saniyedeki hızının otuzda biri kadar konuma bakarak ileri arama yapar. "En çok N hamlen kaldı" sözü arama ile kanıtlanmış kazançtır.
- **İşçi** (`src/isci.js`): öğrenme döngüsü; hız = 2^(düşünme süresi / 5 sn), cihaz yetişemeyince orada kalır.
- **Alan** (`src/alan.js`): oynanan her oyunun son hali GPU'da 64 bit olarak durur; tek tahtadan 2,9 milyon oyuna kadar aynı gölgelendirici çizer.
- **Ses** (`src/ses.js`): her hamle bir tık. Hız arttıkça ritim perdeye, perde duyulmaza döner.
- **Akış** (`src/ana.js`), sayfa ve stil (`src/sayfa.html`, `src/stil.css`).

Derleme: `build/derle.sh` (clang + wasm-ld) ve `python3 derle.py` → `dist/index.html` (tek dosya, dış bağımlılık yok).

Yazı tipleri: Anybody ve Archivo (SIL OFL 1.1, `yazi/`).
