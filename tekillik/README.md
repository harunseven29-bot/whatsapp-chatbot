# Sıra sende

Dörtlü (Connect 4) oynadığın bir sayfa. Rakibin, sayfa açıldığında kuralları bilen ama daha hiç oynamamış bir program. Yalnız sıra sendeyken, kendi kendine oynayarak öğreniyor. Hızı altı saniyede bir ikiye katlanıyor; kazandığın her oyun bu süreyi yarıya indiriyor.

- **Zihin** (`build/zihin.c` → `zihin.wasm`, 19 KB): 28 adet 8 haneli desen tablosu, geriye doğru λ-getirisi, ağırlık başına uyarlanan adım. Hazır bilgi yok; yalnız kurallar ve sonuç. İnsana karşı, saniyedeki hızının üç yüzde biri kadar konuma (gece en az 5.000) bakarak ileri arama yapar. Kalan hamle sayıları tahmin değil, aramayla kanıtlanmış kazançtır.
- **İşçi** (`src/isci.js`): öğrenme döngüsü ve hız kuralı. Cihaz yetişemeyince hız orada kalır. Her sütunun cevabını, sen oynamadan hazırlar.
- **Alan** (`src/alan.js`): oynanan her oyunun son hali GPU'da 64 bit olarak durur; tek tahtadan 2,9 milyon oyuna kadar aynı gölgelendirici çizer.
- **Ses** (`src/ses.js`): her hamle bir tık. Hız arttıkça ritim perdeye, perde duyulmaza döner.
- **Akış** (`src/ana.js`), sayfa ve stil (`src/sayfa.html`, `src/stil.css`).

Derleme: `build/derle.sh` (clang + wasm-ld) ve `python3 derle.py` → `dist/index.html` (tek dosya, dış bağımlılık yok).

Yazı tipleri: Anybody ve Archivo (SIL OFL 1.1, `yazi/`).
