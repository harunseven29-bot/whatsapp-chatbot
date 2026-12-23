// Ana akış: oyun, saatler, sözler ve uzaktan bakış.
const $ = s => document.querySelector(s), kok = document.documentElement;
const say = n => Math.round(n).toLocaleString('tr-TR'), bekle = ms => new Promise(r => setTimeout(r, ms));
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sahne = $('#sahne'), _tuval = $('#alan'), taslar = $('#taslar'), yuva = $('#yuva');
let tuval = _tuval;
const alan = (() => { try { const a = Alan(tuval); if (a) return a; } catch (e) { console.error(e); } const t = tuval.cloneNode(); tuval.replaceWith(t); tuval = t; return AlanYedek(t); })();
let ses = null;

// ---- işçi
const isci = new Worker(URL.createObjectURL(new Blob([ISCI], { type: 'text/javascript' })));
let yer = null, hazir = false;
const N = { t: 0, hiz: 1, tavan: false, yapilan: 0, oyun: 0, an: 0 }; // son nabız
let G = 0, oncekiYap = 0, bekleyen = [], bekN = 0, canli = null;       // G: çizilen oyun sayısı
const boylar = { ilk: 0, ilkN: 0, son: 0, sonN: 0 };                   // ortalama oyun uzunlukları (ilk bin, son bin)
let cevapCoz = null, donupCoz = null;
isci.onmessage = ({ data: m }) => {
  if (m.k === 'nabiz') {
    N.t = m.t; N.hiz = m.hiz; N.tavan = m.tavan; N.oyun = m.oyun; N.an = performance.now();
    oSure += (m.yapilan - oncekiYap) * ortalama(); oncekiYap = m.yapilan; N.yapilan = m.yapilan; canli = m.canli;
    if (m.yeni) { bekleyen.push(m.yeni); for (let i = 1; i < m.yeni.length; i += 2) { const b = m.yeni[i] >>> 23; if (boylar.ilkN < 1000) { boylar.ilk += b; boylar.ilkN++; } if (boylar.sonN < 1000) { boylar.son += b; boylar.sonN++; } else boylar.son += (b - boylar.son / 1000); } }
  } else if (m.k === 'cevap') cevapCoz && cevapCoz(m);
  else if (m.k === 'donup') donupCoz && donupCoz(m);
  else if (m.k === 'dizilim') yer = m.yer;
  else if (m.k === 'hazir') hazir = true;
  else if (m.k === 'hata') { $('#ilk').innerHTML = '<h1>Olmadı</h1><p>Bu tarayıcı zihni çalıştıramadı (WebAssembly kapalı). Sayfayı güncel bir tarayıcıda aç.</p>'; console.error(m.e); }
};
isci.postMessage({ k: 'dogum', wasm: Uint8Array.from(atob(WASM), c => c.charCodeAt(0)), tohum: (Math.random() * 1e9) | 0 });

// ---- süreler
let senSure = 0, senHamle = 0, oSure = 0;
const ortalama = () => senHamle < 2 ? 3 : Math.max(.8, senSure / senHamle);
function sure(s) {
  if (s < 60) return Math.floor(s) + ' sn';
  const d = Math.floor(s / 60); if (d < 60) return d + ' dk ' + Math.floor(s % 60) + ' sn';
  const h = Math.floor(d / 60); if (h < 24) return h + ' sa ' + d % 60 + ' dk';
  const g = Math.floor(h / 24); if (g < 365) return g + ' gün ' + h % 24 + ' sa';
  const y = Math.floor(g / 365); return y + ' yıl ' + g % 365 + ' gün';
}
const kabaSure = s => { const a = sure(s).split(' '), k = { sn: 'saniye', dk: 'dakika', sa: 'saat' }; const n = a[1] === 'dk' && +a[0] < 10 && +a[2] ? 4 : 2; return a.slice(0, n).map(x => k[x] || x).join(' '); };
const kacta = s => kabaSure(s).replace(/saniye$/, 'saniyede').replace(/dakika$/, 'dakikada').replace(/saat$/, 'saatte').replace(/gün$/, 'günde').replace(/yıl$/, 'yılda'); // "3 saatte"
const duyuluyor = () => ses && !ses.sessizMi() && ses.ac.state === 'running';

// ---- sıra
let sira = false, siraBas = 0, gizli = false;
function siraVer(v) {
  if (v === sira) return; sira = v; const s = performance.now();
  if (v) siraBas = s; else senSure += (s - siraBas) / 1000;
  sahne.classList.toggle('sira', v); if (!gizli) { isci.postMessage({ k: 'sira', v }); ses && ses.sira(v); } if (v) N.an = s;
}
document.addEventListener('visibilitychange', () => {
  gizli = document.hidden; if (!sira) return; const s = performance.now();
  if (gizli) senSure += (s - siraBas) / 1000; else siraBas = N.an = s;
  isci.postMessage({ k: 'sira', v: !gizli }); ses && ses.sira(!gizli);
});
const senSimdi = () => senSure + (sira && !gizli ? (performance.now() - siraBas) / 1000 : 0);

// ---- söz
const soz = $('#soz'); let sozAn = 0, sozSure = 0, sozKuyruk = [], denen = new Set();
function soyle(m, { hemen = false, sure = 4200, ad = '' } = {}) {
  if (ad) { if (denen.has(ad)) return; denen.add(ad); }
  if (hemen) { sozKuyruk = []; yazSoz(m, sure); } else { if (sozKuyruk.length > 1) sozKuyruk.shift(); sozKuyruk.push([m, sure]); }
}
let sozNo = 0;
function yazSoz(m, sure) { const n = ++sozNo; sozAn = performance.now(); sozSure = sure; soz.classList.add('sus'); setTimeout(() => { if (n !== sozNo) return; soz.textContent = m; soz.classList.remove('sus'); }, soz.textContent ? 240 : 30); }
function sozAk() { if (sozKuyruk.length && performance.now() - sozAn > sozSure) yazSoz(...sozKuyruk.shift()); }
function secenekler(...l) { const k = $('#secenek'); k.replaceChildren(...l.map(([m, f, ince]) => dugme(m, f, ince))); }
function dugme(m, f, ince) { const b = document.createElement('button'); b.type = 'button'; b.textContent = m; if (ince) b.className = 'ince'; b.onclick = f; return b; }

// ---- oyun
const oyunlar = []; let kutu, yol, mesgul = true, sonda = false, tahmin = 0, gecti = 0;
const sut = $('#sutunlar'); for (let c = 0; c < 7; c++) { const b = document.createElement('button'); b.type = 'button'; b.id = 'sutun' + (c + 1); b.setAttribute('aria-label', (c + 1) + '. sütun'); b.onclick = () => bas(c); sut.append(b); }
addEventListener('keydown', e => { if (e.key >= '1' && e.key <= '7' && !e.ctrlKey && !e.metaKey) bas(+e.key - 1); });
const boy = c => kutu[c].length, golgele = () => { for (let c = 0; c < 7; c++) sut.children[c].style.setProperty('--r', 5 - boy(c)); };
function yeniOyun() {
  kutu = [[], [], [], [], [], [], []]; yol = []; for (const e of [...taslar.children]) e.animate([{ transform: 'none' }, { transform: 'translateY(130%)', opacity: 0 }], { duration: az ? 1 : 260, easing: 'ease-in', fill: 'forwards' }).onfinish = () => e.remove();
  golgele(); isci.postMessage({ k: 'yeni' }); secenekler(); mesgul = false; siraVer(true);
  const g = oyunlar.length;
  if (g === 0) soyle('Bir sütuna dokun. Dört taşını yan yana, üst üste ya da çapraz dizen kazanır.', { hemen: true, sure: 5200 });
  else if (g === 1) soyle('Yavaş düşünürsen o hızlanır. Hızlı düşünürsen sen yanılırsın.', { hemen: true, sure: 5200 });
  else if (g === 2 && !gecti) soyle('Senin hamlelerinden öğrenmiyor. Yalnız kendi oyunlarından öğreniyor.', { hemen: true, sure: 5200 });
  else soyle(g + 1 + '. oyun. Yine sen başlıyorsun.', { hemen: true, sure: 2600 });
}
function tasKoy(c, kim) {
  const r = boy(c); kutu[c].push(kim); yol.push(c); golgele();
  const e = document.createElement('div'); e.className = kim ? 'tas o' : 'tas'; e.style.left = c * 100 / 7 + '%'; e.style.top = (5 - r) * 100 / 6 + '%'; e.dataset.y = c + ',' + r;
  if (kim) e.append(kopya()); else e.append(document.createElement('i'));
  taslar.append(e); const k = e.getBoundingClientRect(), h = k.height, yuk = (5 - r + 1.1) * h, dus = az ? 1 : 130 + 62 * Math.sqrt(6 - r) * 1.5;
  let an;
  if (kim && !az && !sonda) { // yuvarlağın kendisinden kopar
    const dx = kam.x - (k.left + k.width / 2), dy = kam.y - (k.top + h / 2), b = kam.yarPx * 2 / (k.width * .9);
    an = e.animate([{ transform: `translate(${dx}px,${dy}px) scale(${b})`, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: `translate(0,${-yuk}px) scale(1)`, offset: 300 / (300 + dus), easing: 'cubic-bezier(.45,0,.9,.6)' }, { transform: 'none' }], { duration: 300 + dus });
  } else an = e.animate([{ transform: `translateY(${-yuk}px)`, easing: 'cubic-bezier(.45,0,.9,.6)' }, { transform: 'none' }], { duration: dus });
  return new Promise(res => { let ok = false; const bit = () => { if (ok) return; ok = true; ses && ses.tas(kim); res(e); }; an.onfinish = bit; setTimeout(bit, 1400); });
}
function kopya() { // onun taşı: o ana kadar oynadığı her şeyin fotoğrafı
  const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#180e1b'; x.beginPath(); x.arc(110, 110, 110, 0, 7); x.fill(); x.clip();
  { kare(performance.now(), true); const o = tuval.width / innerWidth, r = kam.yarPx * o; x.drawImage(tuval, kam.x * o - r, kam.y * o - r, 2 * r, 2 * r, 0, 0, 220, 220); }
  return c;
}
function dortlu(kim) { const v = (c, r) => c >= 0 && c < 7 && r >= 0 && kutu[c][r] === kim; for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map(i => [c + a * i, r + b * i]); if (l.every(([x, y]) => v(x, y))) return l; } return []; }

async function bas(c) {
  if (sonda) return sonBas(c);
  if (mesgul || !sira || boy(c) >= 6) return; mesgul = true; siraVer(false); senHamle++;
  const cev = new Promise(r => cevapCoz = r); isci.postMessage({ k: 'oyna', c });
  await tasKoy(c, 0); const m = await cev;
  if (m.r1) return bitir(m.r1 === 1 ? 0 : -1);
  await tasKoy(m.c, 1);
  if (m.r2) return bitir(m.r2 === 1 ? 1 : -1);
  if (m.kes > 0) { const kalan = Math.max(1, Math.round((m.kes - yol.length) / 2)); if (!yol.soz) { yol.soz = kalan; soyle(kalan === 1 ? 'Bu oyunun sonu belli. Nereye oynarsan oyna, bir sonraki hamlesinde kazanıyor.' : `Bu oyunun sonu belli. Nereye oynarsan oyna, en çok ${kalan} hamlen kaldı.`, { hemen: true, sure: 6000 }); } }
  else if (m.derin >= 3) soyle(`Az önce ${m.derin} hamle ilerisine baktı. Bunu saniyenin yüzde birinden kısa sürede yaptı.`, { ad: 'derin' });
  mesgul = false; siraVer(true);
}
const dedin = ['', 'ilk üç oyunda', '4–10. oyunda', '10. oyundan sonra', 'hiçbir zaman'];
async function bitir(kim) {
  oyunlar.push({ kim, G: N.oyun, yol: yol.slice(), t: senSure }); const g = oyunlar.length, kz = oyunlar.filter(o => o.kim === 0).length, l = kim < 0 ? [] : dortlu(kim);
  for (const [c, r] of l) { const e = taslar.querySelector(`[data-y="${c},${r}"]`); e && e.classList.add('dort'); }
  if (kim >= 0) ses && ses.dort(kim); if (kim === 1) parla = 1.6;
  const n = say(N.oyun); let m;
  if (kim === 0) m = gecti ? `Kazandın. ${n} oyun oynamış birine karşı.` : kz === 1 ? (N.oyun < 1 ? 'Kazandın. Daha ilk oyununu bile bitirmemişti.' : `Kazandın. O ana kadar kendi kendine yalnız ${n} oyun oynamıştı.`) : kz === 2 ? `Yine kazandın. Artık ${n} oyunluk geçmişi var.` : `Kazandın, ${kz}. kez. ${n} oyun oynadı, seni henüz yenemedi.`;
  else if (kim < 0) m = 'Berabere. Tahta doldu.';
  else if (!gecti) { gecti = g; m = `Seni ${g}. oyunda yendi${geceHedef ? '' : ', daha yeni başlıyor'}. Toplam ${kabaSure(senSure)} düşünmüştün. “${dedin[tahmin][0].toLocaleUpperCase('tr') + dedin[tahmin].slice(1)}” demiştin${tahmin === (g <= 3 ? 1 : g <= 10 ? 2 : 3) ? ', bildin' : ''}.`; }
  else m = [`Başlayan kusursuz oynarsa hep kazanır; bu 1988’de kanıtlandı. Hep sen başlıyorsun.`, `Yine o kazandı. Kendi kendine ${n} oyun oynadı, senden hiçbir şey öğrenmedi.`, `Yine o kazandı. ${n} oyun.`][Math.min(2, oyunlar.filter(o => o.kim === 1).length - 2)];
  soyle(m, { hemen: true, sure: 7000 }); await bekle(az ? 100 : 900);
  secenekler([kim === 1 && gecti === g ? 'Bir daha' : 'Yeni oyun', yeniOyun, !!(gecti && geceHedef)], ...(geceHedef || g >= 9 ? [['Uzaktan bak', uzaktanBak]] : []));
}

// ---- gece: ses duyulmaz olunca ışık da söner
let gece = 0, geceHedef = 0, parla = 0, kor = 0, uzakta = false;
function geceOl(m) { if (geceHedef) return; geceHedef = 1; kok.classList.add('gece'); ses && ses.gece(true); sozKuyruk = []; soz.classList.add('sus'); sozAn = performance.now(); sozSure = 2700; soyle(m, { sure: 5500 }); }

function olaylar() {
  if (uzakta || !oyunlar.length && !yol) return; const r = N.hiz;
  if (sira) {
    const d = duyuluyor(); if (N.t > 6.5 && r < 20 && d) soyle('Duyduğun her tık, kendi kendine oynadığı bir hamle.', { ad: 'tik' });
    if (r > 26 && d) soyle('Tıkları artık ayıramıyorsun. Ritim, tek bir notaya dönüştü.', { ad: 'ritim' });
    if (r > 85) soyle('Attığı her taşın içinde, o ana kadar oynadığı bütün oyunlar var.', { ad: 'tas', sure: 5000 });
    if (r > 440 && r < 900 && d) soyle('Az önce saniyede 440 hamleyi geçti. O an duyduğun ses, la notasıydı.', { ad: 'la', sure: 4800 });
    if (r > 3600 && ortalama() * r > 5400) soyle(`Sen bir saniye düşünürken o, senin ${kacta(ortalama() * r)} oynayacağın kadar oynuyor.`, { ad: 'saat', sure: 5000 });
    if (r >= 16000 || (N.tavan && !geceHedef)) geceOl(r < 16000 ? 'Cihazının sınırına dayandı. Artık hızlanamıyor, oynamayı sürdürüyor.' : d ? 'Artık duymuyorsun. Durmadı.' : 'Sesi, insan kulağının duyabileceği sınırı geçti. Durmadı.');
    if (N.tavan && r > 16000) soyle(`Cihazının sınırına dayandı: saniyede ${say(Math.round(r / 1000) * 1000)} hamle. Bir veri merkezi değil bu, tek bir çekirdek.`, { ad: 'tavan', sure: 5600 });
    if (N.tavan && denen.has('tavan') && ortalama() * r > 86400) soyle(`Sen bir saniye düşünürken o, senin ${Math.floor(ortalama() * r / 86400)} günde oynayacağın kadar oynuyor.`, { ad: 'gun', sure: 4600 });
  }
  sozAk();
}

// ---- kamera ve çizim
const kam = { x: 0, y: 0, s: 1, yarPx: 60, el: null }; let Gv = 1, sonKare = 0, W = 0, H = 0, oran = 1;
const Rw = g => Math.sqrt(Math.max(1, g) * 56 / Math.PI) + 2.2;
function olc() { W = innerWidth; H = innerHeight; oran = Math.min(devicePixelRatio || 1, 2); tuval.width = Math.round(W * oran); tuval.height = Math.round(H * oran); }
addEventListener('resize', olc); olc();
function yukle() { if (!yer) return; for (const b of bekleyen) G += alan.ekle(yer, G, b); bekleyen = []; if (canli && G < yer.length) alan.ekle(yer, G, canli); }
function kare(z, tek) {
  const dt = Math.min(.1, (z - sonKare) / 1000); if (!tek) sonKare = z;
  yukle(); const hedefG = Math.max(1, G + (canli ? 1 : 0)); Gv = Math.exp(Math.log(Gv) + (Math.log(hedefG) - Math.log(Gv)) * (1 - Math.exp(-dt * 5))); if (Gv > hedefG * .999) Gv = hedefG;
  gece += (geceHedef - gece) * (1 - Math.exp(-dt * .9)); parla *= Math.exp(-dt * 1.1);
  if (kam.el) kam.el(z); else {
    const k = yuva.getBoundingClientRect(), buyuk = Math.min(k.width, k.height) / 2; kam.x = k.left + k.width / 2; kam.y = k.top + k.height / 2;
    const b = sahne.classList.contains('giris') ? .86 : .52 + .46 * Math.min(1, Math.log2(Math.max(1, N.hiz)) / 16); kam.yarPx += (buyuk * b - kam.yarPx) * (tek ? 0 : 1 - Math.exp(-dt * 3)); kam.s = kam.yarPx / Rw(Gv);
  }
  alan.ciz(kam.x * oran, kam.y * oran, kam.s * oran, kam.yarPx / kam.s, gece, z / 1000, kam.el ? kam.soy ?? 0 : 1, parla + kor, kor);
}
const hizB = $('#hiz b'), senB = $('#ssen b'), oB = $('#so b'), saat = $('#saat'); let pay = .5;
function gosterge(dt) {
  if (sahne.classList.contains('giris')) return; hizB.textContent = say(N.hiz >= 1000 && N.tavan ? Math.round(N.hiz / 1000) * 1000 : N.hiz);
  const a = senSimdi(), o = oSure; senB.textContent = sure(a); oB.textContent = sure(o);
  const h = Math.min(1, Math.max(0, Math.log10((o + 10) / (a + 10)) / 5)); pay += (.5 - .24 * h - pay) * Math.min(1, dt * 2); // güç yazıda yer değiştirir
  saat.style.setProperty('--w', (pay * 100).toFixed(2) + '%'); senB.style.fontStretch = (100 - 50 * h).toFixed(1) + '%'; oB.style.fontStretch = (76 + 34 * h).toFixed(1) + '%';
}
let gz = 0; function dongu(z) { requestAnimationFrame(dongu); if (gizli) return; kare(z); gosterge((z - gz) / 1000); gz = z; olaylar(); }
requestAnimationFrame(dongu);

// ---- giriş
for (let i = 1; i <= 4; i++) $('#t' + i).onclick = async () => {
  tahmin = i; try { if (!ses) { ses = Ses(); if (ses) { ses.uyandir(); ses.hiz(sesHizi); } } } catch (e) { console.error(e); }
  for (const b of $('#tahminler').children) b.disabled = true; while (!hazir) await bekle(50);
  sahne.style.opacity = 0; await bekle(az ? 10 : 420); sahne.classList.remove('giris'); sahne.style.opacity = 1; kutu = [[], [], [], [], [], [], []]; await bekle(az ? 10 : 500); yeniOyun();
};
function sesHizi(an) { if (N.tavan) return N.hiz; const t = N.t + Math.min(.3, (performance.now() - N.an) / 1000) + (an - ses.ac.currentTime); return 2 ** (Math.max(0, t) / 5); }
$('#sesd').onclick = e => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? 'Sesi aç' : 'Sesi kapat'); ses && ses.sustur(v); };

// ---- uzaktan bakış
const uzak = $('#uzak'), usoz = $('#uzaksoz'), usec = $('#uzaksec'), sayB = $('#sayac b'), sayS = $('#sayac span'), svg = $('#halkalar');
async function uyaz(m, f) { usoz.classList.add('sus'); await bekle(az ? 10 : 380); usoz.textContent = m; usoz.classList.remove('sus'); if (f) await bekle(az ? f / 2 : f); }
const yumusak = u => u * u * (3 - 2 * u), kar = (a, b, u) => a + (b - a) * u;
let wx = 0, wy = 0; // ekranın ortasındaki dünya noktası (birim)
function kamKur(s, x = 0, y = 0) { kam.s = s; wx = x; wy = y; kam.x = W / 2 - x * s; kam.y = merkezY() + y * s; kam.yarPx = Rw(Gv) * s; }
const merkezY = () => H * (H > W ? .46 : .5);
function ucus(s1, x1, y1, sn, her) { const s0 = kam.s, x0 = wx, y0 = wy, t0 = performance.now(); sn = az ? .01 : sn; return new Promise(res => { kam.el = z => { const u = Math.min(1, Math.max(0, (z - t0) / 1000 / sn)), v = yumusak(u), s = Math.exp(kar(Math.log(s0), Math.log(s1), v)); let k = s0 === s1 ? v : (1 / s - 1 / s0) / (1 / s1 - 1 / s0); if (s1 > s0) k = 1 - (s0 === s1 ? 1 - v : (s1 / s - 1) / (s1 / s0 - 1)); kamKur(s, kar(x0, x1, k), kar(y0, y1, k)); her && her(s, u); if (u === 1) { kam.el = () => { kamKur(s1, x1, y1); her && her(s1, 1); }; res(); } }; }); }
const yakinS = () => Math.min(W / 9.2, H * .56 / 7), tamS = () => Math.min(W * .485, H * (H > W ? .33 : .44)) / Rw(Gv);
function halkaKur() { svg.innerHTML = oyunlar.map((o, i) => `<g><circle stroke="${o.kim === 0 ? '#f33b23' : o.kim === 1 ? '#ffedbd' : '#b9a'}"/><text>${i + 1}. oyun: ${o.kim === 0 ? 'sen kazandın' : o.kim === 1 ? 'o kazandı' : 'berabere'}</text></g>`).join(''); }
function halkaCiz() { let son = 1e9; [...svg.children].forEach((g, i) => g._r = Math.sqrt(Math.max(.3, oyunlar[i].G) * 56 / Math.PI) * kam.s); [...svg.children].reverse().forEach(g => { const r = g._r, c = g.firstChild, t = g.lastChild, a = Math.min(1, Math.max(0, (r - 26) / 24)); c.setAttribute('cx', kam.x); c.setAttribute('cy', kam.y); c.setAttribute('r', r); c.style.opacity = r < 3 ? 0 : 1; const y = kam.y - r - 7, ok = son - r > 22 && r < H; t.setAttribute('x', kam.x); t.setAttribute('y', y); t.style.opacity = ok && y > 120 ? a : 0; if (ok) son = r; }); }
async function uzaktanBak() {
  uzakta = true; siraVer(false); mesgul = true; secenekler(); geceOl(''); sozKuyruk = []; sahne.style.opacity = 0; sahne.style.pointerEvents = 'none'; Gv = Math.max(1, G); kam.soy = 0;
  const donup = oyunlar.findIndex(o => o.kim === 0); let don = null; if (donup >= 0) { don = await Promise.race([new Promise(r => { donupCoz = r; isci.postMessage({ k: 'donup', yol: oyunlar[donup].yol }); }), bekle(3000)]); }
  if (alan.yedek) return tasOl();
  uzak.hidden = false; uzak.style.opacity = 1; sayB.textContent = '1'; sayS.textContent = 'oyun'; halkaKur(); usoz.textContent = '';
  wx = wy = 0; const s0 = kam.s; kamKur(s0); await ucus(yakinS(), 0, 0, 2.2); await uyaz('Oynadığı ilk oyun. Hiçbir şey bilmiyordu, taşlar rastgele düştü.', 3600);
  svg.style.opacity = 1; usoz.classList.add('sus');
  const enk = Math.min(W, H) / 2; let son = 0; await ucus(tamS(), 0, 0, 12, (s, u) => { halkaCiz(); const n = Math.min(G, Math.PI * (enk / s) ** 2 / 56); if (u < 1) sayB.textContent = say(Math.max(1, n)); else sayB.textContent = say(N.oyun); if (!son && u > .3) { son = 1; uyaz('Her halka, senin bir oyununun bittiği an. İçindekileri o ana kadar oynamıştı.'); } });
  halkaCiz(); await uyaz(`O ${say(N.oyun)} oyun oynadı, sen ${oyunlar.length}.`, 4200);
  if (yer && N.oyun > yer.length) await uyaz(`Yuvarlağa ancak ilk ${say(yer.length)} oyunu sığdı.`, 3600);
  const a = boylar.ilk / Math.max(1, boylar.ilkN), b = boylar.son / Math.max(1, boylar.sonN);
  if (boylar.ilkN === 1000 && b > a + 2) await uyaz(`İlk bin oyunu ortalama ${Math.round(a)} taşta bitti, son bini ${Math.round(b)} taşta. Artık kendini kolay yenemiyor.`, 5600);
  if (don && don.fark > 0) await uyaz(`Yenildiği ${donup + 1}. oyuna geri döndü. ${don.top} hamlesinin ${don.fark === don.top ? 'hepsini' : don.fark + ' tanesini'} şimdi başka oynardı.`, 5600);
  gezin();
}
// istediğin noktaya dokun, o oyunu gör
function gezin() {
  uyaz('Bir noktaya dokun: orada gerçekten oynadığı bir oyun var.'); usec.replaceChildren(dugme('Biraz daha uzaktan', () => { document.removeEventListener('click', dokun); tasOl(); }));
  let yakin = false; const RY = 7;
  async function dokun(e) {
    if (e.target.closest('button')) return; if (yakin) return geri();
    const X = (e.clientX - kam.x) / kam.s, Y = -(e.clientY - kam.y) / kam.s; if (Math.hypot(X, Y) > Rw(Gv)) return;
    let cx = Math.round(X / 8), cy = Math.round(Y / RY); const i = bul(cx, cy); if (i < 0 || i >= G) return; const k = oku(cx, cy); yakin = true;
    svg.style.opacity = 0; usec.replaceChildren(); usoz.classList.add('sus'); await ucus(yakinS() * .8, cx * 8, cy * RY, 2.4);
    const kim = (k >> 21) & 3; sayB.textContent = say(i + 1) + '.'; await uyaz(`${k >>> 23} taşta ${kim === 1 ? 'kırmızı kazandı' : kim === 2 ? 'sarı kazandı' : 'berabere bitti'}. İki taraf da kendisiydi.`); usec.replaceChildren(dugme('Geri dön', geri, true));
  }
  async function geri() { usec.replaceChildren(); usoz.classList.add('sus'); await ucus(tamS(), 0, 0, 1.8, halkaCiz); sayB.textContent = say(N.oyun); svg.style.opacity = 1; yakin = false; uyaz('Başka bir noktaya da dokunabilirsin.'); usec.replaceChildren(dugme('Biraz daha uzaktan', () => { document.removeEventListener('click', dokun); tasOl(); })); }
  document.addEventListener('click', dokun);
}
function bul(x, y) { if (!yer) return -1; const v = (((x + 1024) << 16) | (y + 1024)) >>> 0, i0 = Math.floor(Math.PI * ((x * 8) ** 2 + (y * 7) ** 2) / 56), p = 400 + 12 * Math.sqrt(i0 + 1); for (let i = Math.max(0, Math.floor(i0 - p)); i < Math.min(yer.length, i0 + p); i++) if (yer[i] === v) return i; return -1; }
function oku(x, y) { return alan.oku(x + 1024, y + 1024); }

// ---- son: bütün bunlar tek bir taştı
let sonAn = 0, sonYap = 0;
async function tasOl() {
  uzakta = true; sozNo++;  usec.replaceChildren(); uzak.classList.add('duz'); svg.style.opacity = 0; usoz.classList.add('sus'); $('#sayac').style.transition = 'opacity .6s'; $('#sayac').style.opacity = 0;
  taslar.replaceChildren(); kutu = [[], [], [], [], [], [], []]; yol = []; soz.textContent = ''; sahne.classList.add('final'); kok.classList.add('final');
  const buyuk = document.createElement('p'); buyuk.id = 'buyuk'; buyuk.style.opacity = 0; sahne.append(buyuk); saat.style.visibility = 'hidden';
  const k = $('#tahta').getBoundingClientRect(), h = k.width / 7, tx = k.left + h * 3.5, ty = k.top - h * .75, yr = h * .4, s0 = kam.s, x0 = kam.x, y0 = kam.y, R = Rw(Gv), t0 = performance.now(), T = az ? 10 : 3800;
  setTimeout(() => { sahne.style.opacity = 1; }, az ? 0 : 1700);
  await new Promise(res => { kam.el = z => { const u = Math.min(1, Math.max(0, (z - t0) / T)), v = yumusak(u); kam.s = Math.exp(kar(Math.log(s0), Math.log(yr / R), v)); const q = (kam.s - s0) / (yr / R - s0); kam.x = kar(x0, tx, q); kam.y = kar(y0, ty, q); kam.yarPx = R * kam.s; if (u === 1) res(); }; });
  await bekle(az ? 10 : 500); const t1 = performance.now(), yol2 = h * (5.5 + .75), D = az ? 10 : 520;
  await new Promise(res => { kam.el = z => { const u = Math.min(1, Math.max(0, (z - t1) / D)); kam.x = tx; kam.y = ty + yol2 * u * u; if (u === 1) res(); }; });
  parla = 2.2; ses && ses.dev(); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) { } if (!az) sahne.animate([{ transform: 'translateY(7px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 340 });
  kutu[3].push(1); golgele(); const konum = () => { const k = $('#tahta').getBoundingClientRect(), h = k.width / 7; kam.x = k.left + h * 3.5; kam.y = k.top + h * 5.5; kam.yarPx = h * .4; kam.s = kam.yarPx / Rw(Gv); kor += (1 - kor) * .03; }; kam.el = konum; $('#tahta').classList.add('kor');
  uzak.style.opacity = 0; await bekle(700); uzak.hidden = true; sahne.style.pointerEvents = '';
  const iri = async (m, ms) => { buyuk.style.opacity = 0; await bekle(az ? 10 : 700); buyuk.textContent = m; buyuk.style.opacity = 1; await bekle(ms); };
  await iri('Hepsi tek bir taştı', 3600); await iri('İkinci sorum: şimdi ne yapacaksın?', az ? 900 : 4200);
  saat.style.visibility = ''; sonda = true; await iri('Sıra sende', 0); sonAn = performance.now(); sonYap = N.yapilan; mesgul = false; siraVer(true);
}
let bitti = false;
async function sonBas(c) {
  if (bitti || !sira || boy(c) >= 6) return; bitti = true; siraVer(false); ++sozNo; soz.classList.add('sus');
  await tasKoy(c, 0); const b = $('#buyuk'); b.style.opacity = 0; await bekle(az ? 10 : 900); b.textContent = 'Durdu'; b.style.opacity = 1; await bekle(az ? 300 : 1600);
  yazSoz(`Sen karar verene kadar ${say(N.yapilan - sonYap)} hamle daha oynadı. Sen oynayınca durdu.`, 1e9); await bekle(az ? 300 : 2600); secenekler(['Burada olanlar', () => { ozetle(); $('#sonsoz').hidden = false; $('#sesd').hidden = true; $('#sonsoz').scrollTop = 0; }], ['Baştan başla', () => location.reload(), true]);
}
function ozetle() { const y = oyunlar.filter(o => o.kim === 0).length; $('#ozet').textContent = `Sen ${kabaSure(senSure)} düşündün, ${oyunlar.length} oyun oynadın, ${!y ? 'hiçbirini kazanamadın' : y === oyunlar.length ? (y === 1 ? 'onu kazandın' : 'hepsini kazandın') : y + ' tanesini kazandın'}. O, ${say(N.yapilan)} hamlede ${say(N.oyun)} oyun oynadı. Aynısı sana, durmadan oynasan, ${kabaSure(oSure)} sürerdi.`; }
$('#bastan').onclick = () => location.reload(); $('#kapat').onclick = () => { $('#sonsoz').hidden = true; $('#sesd').hidden = false; };
