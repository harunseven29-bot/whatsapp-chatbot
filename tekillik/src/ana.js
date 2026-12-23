// Ana akış: oyun, saatler, sözler ve uzaktan bakış.
const $ = s => document.querySelector(s), kok = document.documentElement;
const say = n => Math.round(n).toLocaleString('tr-TR'), bekle = ms => new Promise(r => sirada.push([film + ms, r]));
let film = 0, sirada = []; // yalnız sayfa görünürken akan saat (ms)
function filmAk(ms) { film += Math.min(250, ms); const b = sirada.filter(x => x[0] <= film); if (b.length) { sirada = sirada.filter(x => x[0] > film); b.forEach(x => x[1]()); } }
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sahne = $('#sahne'), _tuval = $('#alan'), taslar = $('#taslar'), yuva = $('#yuva');
let tuval = _tuval;
const alan = (() => { try { const a = Alan(tuval); if (a) return a; } catch (e) { console.error(e); } const t = tuval.cloneNode(); tuval.replaceWith(t); tuval = t; return AlanYedek(t); })();
let ses = null;

if (!alan.yedek) alan.yeniden = () => { bekleyen = arsiv.concat(bekleyen); arsiv = []; G = 0; yukAn = 0; canliSon = ''; }; // GPU bağlamı kaybolup dönerse her oyunu yeniden çiz

// ---- işçi
const isci = new Worker(URL.createObjectURL(new Blob([ISCI], { type: 'text/javascript' })));
let yer = null, hazir = false;
const N = { us: 0, iki: 6, t: 0, hiz: 1, tavan: false, yapilan: 0, oyun: 0, an: 0 }; // son nabız
let arsiv = [], G = 0, oncekiYap = 0, bekleyen = [], bekN = 0, canli = null;       // G: çizilen oyun sayısı
let cevapCoz = null, donupCoz = null;
isci.onmessage = ({ data: m }) => {
  if (m.k === 'nabiz') {
    N.t = m.t; N.us = m.us; N.iki = m.iki; N.hiz = m.hiz; N.tavan = m.tavan; N.oyun = m.oyun; N.an = performance.now();
    oSure += (m.yapilan - oncekiYap) * ortalama(); oncekiYap = m.yapilan; N.yapilan = m.yapilan; canli = m.canli;
    if (m.yeni) bekleyen.push(m.yeni);
  } else if (m.k === 'kader') { if (m.n === yol.length && (!mesgul || m.n === 0)) kader(m.kes); else bekKader = m; }
  else if (m.k === 'cevap') cevapCoz && cevapCoz(m);
  else if (m.k === 'donup') donupCoz && donupCoz(m);
  else if (m.k === 'dizilim') yer = m.yer;
  else if (m.k === 'hazir') hazir = true;
  else if (m.k === 'hata') { $('#ilk').innerHTML = '<h1>Olmadı</h1><p>Bu tarayıcı programı çalıştıramadı. Sayfayı güncel bir tarayıcıda aç.</p>'; console.error(m.e); }
};
isci.onerror = e => { if (!hazir) { sahne.style.opacity = 1; $('#ilk').innerHTML = '<h1>Olmadı</h1><p>Bu tarayıcı programı çalıştıramadı. Sayfayı güncel bir tarayıcıda aç.</p>'; } else { mesgul = true; soyle('Cihazın programı durdurdu.', { hemen: true, sure: 1e9 }); secenekler(['Baştan başla', () => location.reload()]); } };
isci.postMessage({ k: 'dogum', wasm: Uint8Array.from(atob(WASM), c => c.charCodeAt(0)), tohum: (Math.random() * 1e9) | 0 });

// ---- süreler
let senSure = 0, senHamle = 0, hamSure = 0, oSure = 0;
const ortalama = () => senHamle < 1 ? 3 : Math.max(.8, hamSure / senHamle); // bir hamleyi ortalama kaç saniyede oynuyorsun
function sure(s) {
  if (s < 60) return Math.floor(s) + ' sn';
  const d = Math.floor(s / 60); if (d < 60) return d + ' dk ' + Math.floor(s % 60) + ' sn';
  const h = Math.floor(d / 60); if (h < 24) return h + ' sa ' + d % 60 + ' dk';
  const g = Math.floor(h / 24); if (g < 365) return g + ' gün ' + h % 24 + ' sa';
  const y = Math.floor(g / 365); return y + ' yıl ' + g % 365 + ' gün';
}
const kabaSure = s => { const a = sure(s).split(' '), k = { sn: 'saniye', dk: 'dakika', sa: 'saat' }; const n = a[1] === 'dk' && +a[0] < 10 && +a[2] ? 4 : 2; return a.slice(0, n).map(x => k[x] || x).join(' '); };
const luk = s => kabaSure(s).replace(/(saniye|dakika|saat|gün|yıl)$/, k => k + { saniye: 'lik', dakika: 'lık', saat: 'lik', gün: 'lük', yıl: 'lık' }[k]); // "3 saatlik"
const duyuluyor = () => ses && !ses.sessizMi() && ses.ac.state === 'running';

// ---- sıra
let sira = false, siraBas = 0, gizli = false;
function siraVer(v, yavas) {
  if (v === sira) return; sira = v; const s = performance.now();
  if (v) siraBas = N.an = s; else if (!gizli) senSure += (s - siraBas) / 1000;
  sahne.classList.toggle('sira', v); if (!gizli) { isci.postMessage({ k: 'sira', v }); ses && ses.sira(v, yavas); }
}
document.addEventListener('visibilitychange', () => {
  gizli = document.hidden; if (ses) gizli ? ses.ac.suspend() : ses.uyandir(); if (!gizli) uyanik(); if (!sira) return; const s = performance.now();
  if (gizli) senSure += (s - siraBas) / 1000; else siraBas = N.an = s;
  isci.postMessage({ k: 'sira', v: !gizli }); ses && ses.sira(!gizli);
});
const uyanik = async () => { try { await navigator.wakeLock.request('screen'); } catch (e) { } }; // eski tarayıcı ya da izin yok: sessizce geç
const senSimdi = () => senSure + (sira && !gizli ? (performance.now() - siraBas) / 1000 : 0);

// ---- söz
const soz = $('#soz'); let sozAn = 0, sozSure = 0, sozKuyruk = [], denen = new Set();
function soyle(m, { hemen = false, sure = 4200, ad = '', kal = false } = {}) {
  if (ad) { if (denen.has(ad)) return; denen.add(ad); }
  if (hemen) { sozKuyruk = sozKuyruk.filter(x => x[2]); yazSoz(m, sure); } else { if (sozKuyruk.length > 1) sozKuyruk.pop(); sozKuyruk.push([m, sure, kal]); } // kal: gecenin sözü hiçbir yolda düşmesin
}
let sozNo = 0;
function yazSoz(m, sure) { const n = ++sozNo; sozAn = performance.now(); sozSure = sure; soz.classList.add('sus'); setTimeout(() => { if (n !== sozNo) return; if (m.pop) { const b = document.createElement('b'); b.textContent = m[0]; soz.replaceChildren(b, m[1]); } else soz.textContent = m; soz.classList.remove('sus'); }, soz.textContent ? 240 : 30); }
function sozAk() { if (sozKuyruk.length && !(yol && yol.soz) && performance.now() - sozAn > sozSure) yazSoz(...sozKuyruk.shift()); }
function secenekler(...l) { const k = $('#secenek'); k.replaceChildren(...l.map(([m, f, ince]) => dugme(m, f, ince))); }
function dugme(m, f, ince) { const b = document.createElement('button'); b.type = 'button'; b.textContent = m; if (ince) b.className = 'ince'; b.onclick = f; return b; }

// ---- oyun
const oyunlar = []; let kutu, yol, mesgul = true, sonda = false, tahmin = 0, gecti = 0;
const sut = $('#sutunlar'); for (let c = 0; c < 7; c++) { const b = document.createElement('button'); b.type = 'button'; b.id = 'sutun' + (c + 1); b.setAttribute('aria-label', (c + 1) + '. sütun'); b.onclick = e => { if (!e.detail) bas(c); }; sut.append(b); } // tıklama yalnız klavye ve ekran okuyucu için
let par = null; const nis = c => [...sut.children].forEach((b, i) => b.classList.toggle('nis', i === c)); // parmak: sürükle, gör, bırak; tahtadan uzaklaşırsan vazgeç
const sutunu = e => { const k = sut.getBoundingClientRect(), c = Math.floor((e.clientX - k.left) * 7 / k.width); return e.clientY < k.top - 20 || e.clientY > k.bottom + 20 || c < 0 || c > 6 ? -1 : c; };
sut.onpointerdown = e => { if (e.button) return; par = e.pointerId; try { sut.setPointerCapture(par); } catch (x) { } nis(sutunu(e)); };
sut.onpointermove = e => { if (e.pointerId === par) nis(sutunu(e)); };
sut.onpointerup = e => { if (e.pointerId !== par) return; par = null; nis(-1); const c = sutunu(e); if (c >= 0) bas(c); };
sut.onpointercancel = () => { par = null; nis(-1); };
addEventListener('keydown', e => { if (e.key >= '1' && e.key <= '7' && !e.ctrlKey && !e.metaKey && !e.repeat && !sahne.inert) bas(+e.key - 1); });
const boy = c => kutu[c].length, golgele = () => { for (let c = 0; c < 7; c++) { sut.children[c].style.setProperty('--r', 5 - boy(c)); etiket(c); } };
const etiket = (c, n) => sut.children[c].setAttribute('aria-label', `${c + 1}. sütun, ${!kutu || !boy(c) ? 'boş' : 'alttan üste: ' + kutu[c].map(k => k ? 'o' : 'sen').join(', ')}${n ? `. En çok ${n} hamlen kalır` : ''}`);
const duyuru = document.createElement('p'); duyuru.setAttribute('aria-live', 'polite'); duyuru.style.cssText = 'position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)'; document.body.append(duyuru);
function bosalt() { taslar.classList.add('dokul'); setTimeout(() => taslar.classList.remove('dokul'), 620); for (const e of [...taslar.children]) { const [c, r] = e.dataset.y.split(','), n = +r + 1.15; e.animate([{ transform: 'none' }, { transform: `translateY(${n * 100}%)` }], { duration: az ? 1 : 185 * Math.sqrt(n), delay: az ? 0 : Math.abs(c - 3) * 22, easing: 'cubic-bezier(.45,0,.9,.6)', fill: 'forwards' }).onfinish = () => e.remove(); } }
function yeniOyun() {
  kutu = [[], [], [], [], [], [], []]; yol = []; sahne.classList.remove('odak'); bosalt();
  golgele(); kaderSil(); isci.postMessage({ k: 'yeni' }); secenekler(); hazirOl(); siraVer(true);
  const g = oyunlar.length;
  if (g === 0) soyle('Bir sütuna dokun. Dört taşını yan yana, üst üste ya da çapraz dizen kazanır.', { hemen: true, sure: 5200 });
  else if (geceHedef) { sozKuyruk = sozKuyruk.filter(x => x[2]); sozNo++; soz.classList.add('sus'); } // gece az konuşur
  else if (g === 1) soyle('Oyun arasında da sıra sendeydi. Program oynamayı sürdürdü.', { hemen: true, sure: 5200 });
  else if (g === 2 && !gecti) soyle('Senin hamlelerinden öğrenmiyor. Yalnız kendi oyunlarından öğreniyor.', { hemen: true, sure: 5200 });
  else soyle(g + 1 + '. oyun. Yine sen başlıyorsun.', { hemen: true, sure: 2600 });
}
function tasKoy(c, kim, resim) {
  const r = boy(c); if (kim && !resim) duyuru.textContent = `O, ${c + 1}. sütuna oynadı.`; kutu[c].push(kim); yol.push(c); golgele();
  const e = document.createElement('div'); e.className = kim ? 'tas o' : 'tas'; e.style.left = c * 100 / 7 + '%'; e.style.top = (5 - r) * 100 / 6 + '%'; e.dataset.y = c + ',' + r;
  if (kim) e.append(resim || kopya()); else e.append(document.createElement('i'));
  taslar.append(e); const k = e.getBoundingClientRect(), h = k.height, yuk = (5 - r + 1.1) * h, dus = az ? 1 : 130 + 62 * Math.sqrt(6 - r) * 1.5;
  let an;
  if (kim && !resim && !az && !sonda) { // yuvarlağın kendisinden kopar
    const dx = kam.x - (k.left + k.width / 2), dy = kam.y - (k.top + h / 2), b = kam.yarPx * 2 / (k.width * .9);
    an = e.animate([{ transform: `translate(${dx}px,${dy}px) scale(${b})`, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: `translate(0,${-yuk}px) scale(1)`, offset: 300 / (300 + dus), easing: 'cubic-bezier(.45,0,.9,.6)' }, { transform: 'none' }], { duration: 300 + dus });
  } else an = e.animate([{ transform: `translateY(${-yuk}px)`, easing: 'cubic-bezier(.45,0,.9,.6)' }, { transform: 'none' }], { duration: dus });
  return new Promise(res => { let ok = false; const bit = () => { if (ok) return; ok = true; ses && ses.tas(kim); if (!az) e.animate([{ transform: 'none' }, { transform: 'translateY(-4%)', easing: 'ease-in' }, { transform: 'none' }], { duration: 110, easing: 'ease-out' }); res(e); }; an.onfinish = bit; setTimeout(bit, 1400); });
}
function kopya() { // onun taşı: o ana kadar oynadığı her şeyin fotoğrafı
  const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#180e1b'; x.beginPath(); x.arc(110, 110, 110, 0, 7); x.fill(); x.clip();
  { const k0 = kor; kor = 0; kare(performance.now(), true); kor = k0; const o = tuval.width / innerWidth, r = kam.yarPx * o; x.drawImage(tuval, kam.x * o - r, kam.y * o - r, 2 * r, 2 * r, 0, 0, 220, 220); }
  return c;
}
function portre() { // yuvarlağın son hali, büyük
  const c = document.createElement('canvas'), n = 288; c.width = c.height = n; const R = Math.min(tuval.width, tuval.height) * .4, a = tuval.width / 2, b = tuval.height / 2; alan.ciz(a, b, R / Rw(Gv), Rw(Gv), 0, 0); c.getContext('2d').drawImage(tuval, a - R, b - R, 2 * R, 2 * R, 0, 0, n, n); return c;
}
function isaretle(kim) { for (const [c, r] of dortlu(kim)) { const e = taslar.querySelector(`[data-y="${c},${r}"]`); e && e.classList.add('dort'); } }
function dortlu(kim, t = kutu) { const v = (c, r) => c >= 0 && c < 7 && r >= 0 && t[c][r] === kim; for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map(i => [c + a * i, r + b * i]); if (l.every(([x, y]) => v(x, y))) return l; } return []; }

// sonuç kesinleşince: her deliğe, taşını oraya atarsan kaç hamlen kaldığı yazılır
let bekKader = null;
function kader(kes) {
  const k = kes.map((x, c) => x && boy(c) < 6 ? Math.max(1, Math.round((x - yol.length) / 2)) : 0), en = Math.max(...k);
  k.forEach((n, c) => { const b = sut.children[c]; if (n) { b.dataset.kader = n; etiket(c, n); } });
  if (sonda || yol.soz) return;
  const kal = geceAn ? geceAn + 8200 - performance.now() : 0; if (kal > 0) { const n = yol.length; setTimeout(() => { if (n === yol.length && !mesgul && !uzakta) kader(kes); }, kal); return; } // hüküm, gecenin ilk sözünü bekler
  yol.soz = en;
  if (en === 1) return soyle('Nereye oynarsan oyna, bir sonraki hamlesinde kazanıyor.', { hemen: true, sure: 7000 });
  if (denen.has('hukum')) return soyle(`Bu da bitti. En çok ${en} hamlen kaldı.`, { hemen: true, sure: 7000 });
  denen.add('hukum'); secenekler(); soyle(['Bu oyun bitti', 'Nereye oynarsan oyna kazanıyor. Sayılar, o taş dahil en çok kaç hamlen kaldığını söylüyor.'], { hemen: true, sure: 9000 }); ses && ses.hukum(); parla = 1.8; // ilk kez: her şey susar, yalnız hüküm konuşur
  mesgul = true; secenekler(); sahne.classList.add('hukum'); setTimeout(() => { if (!uzakta) mesgul = false; }, az ? 10 : 1100); setTimeout(() => sahne.classList.remove('hukum'), 4200);
}
function kaderSil() { bekKader = null; for (let c = 0; c < 7; c++) { delete sut.children[c].dataset.kader; etiket(c); } }
function sor(c, surdur) { return new Promise(r => { cevapCoz = r; isci.postMessage({ k: 'oyna', c, surdur }); }); }
let turBas = 0, turYap = 0; // her hamlenin bedeli: düşündüğün sürede onun oynadığı
function bedel(sn, n) { if (n < 1) return; $('#bedel').textContent = `Sana ${sn.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} saniye, ona ${say(n)} hamle`; sahne.classList.add('bedelli'); clearTimeout(bedel.z); bedel.z = setTimeout(() => sahne.classList.remove('bedelli'), 1500); }
function hazirOl() { mesgul = false; turBas = senSimdi(); turYap = N.yapilan; if (bekKader && bekKader.n === yol.length) { const m = bekKader; bekKader = null; kader(m.kes); } }

async function bas(c) {
  if (ses && ses.ac.state !== 'running') ses.uyandir(); // iOS: arama ya da kilit sesi askıya alır
  if (mesgul || !sira || boy(c) >= 6) return; mesgul = true; if (!sonda) secenekler(); const gc = geceHedef === 1, t0 = performance.now(); if (!gc) siraVer(false); senHamle++; hamSure += senSimdi() - turBas; kaderSil(); if (!sonda) bedel(senSimdi() - turBas, N.yapilan - turYap);
  if (sonda) return sonBas(c);
  let m; const cev = sor(c, gc);
  if (gc) { // gece: cevap zaten hazır, iki taş birlikte düşer; sıra hiç senden çıkmaz
    m = await cev; const p = [tasKoy(c, 0)]; if (!m.r1) p.push(tasKoy(m.c, 1)); await Promise.all(p);
    if (!m.r1 && denen.has('tavan') && performance.now() - sozAn > 15000 && !yol.soz) soyle('Cevabı sen oynamadan hazırdı. Her sütun için ayrı ayrı.', { ad: 'hazirdi', sure: 5200 });
  } else { // gündüz: cevabı, bir hamlesinin sürdüğü kadar gecikir
    await tasKoy(c, 0); m = await cev; if (!m.r1) { await bekle(az ? 0 : Math.min(350, Math.max(0, 1000 / N.hiz - (performance.now() - t0) * .5))); await tasKoy(m.c, 1); }
  }
  if (m.iki) ikiSn = N.iki = m.iki;
  if (m.r1 || m.r2) { siraVer(false); return m.r1 ? bitir(m.r1 === 1 ? 0 : -1) : bitir(m.r2 === 1 ? 1 : -1); }
  hazirOl(); siraVer(true);
}
let ikiSn = 6; const dedin = ['', 'ilk üç oyunda', '4\u2060–\u206010. oyunda', '10. oyundan sonra', 'hiçbir zaman'];
async function bitir(kim) {
  oyunlar.push({ kim, G: N.oyun, yol: yol.slice(), t: senSure }); const g = oyunlar.length, kz = oyunlar.filter(o => o.kim === 0).length;
  if (kim === 0) sonKazanc = { yol: yol.slice(), resim: [...taslar.querySelectorAll('canvas')] };
  if (kim >= 0) { isaretle(kim); sahne.classList.add('odak'); }
  if (kim >= 0) ses && ses.dort(kim); if (kim === 1) parla = 1.6;
  const n = say(N.oyun); let m;
  const bdl = N.tavan || kz > 3 ? '' : ` Bedeli: hızı artık ${{ 3: 'her üç saniyede', 1.5: 'her bir buçuk saniyede' }[ikiSn] || 'bir saniye dolmadan'} ikiye katlanıyor.`;
  if (kim === 0) m = (kz === 1 ? 'Kazandın. ' : kz === 2 ? 'Yine kazandın. ' : `${kz}. kez kazandın. `) + (N.oyun < 1 ? 'Rakibin kendiyle tek oyun bile bitirememişti.' : geceHedef && g > 1 ? `Bu oyuna başladığında arkasında ${say(oyunlar[g - 2].G)} oyun vardı, şimdi ${n}.` : kz === 1 ? `Rakibin kendiyle yalnız ${n} oyun oynamıştı.` : `Rakibinin arkasında ${n} oyun vardı.`) + bdl;
  else if (kim < 0) m = 'Berabere. Tahta doldu.';
  else if (!gecti) { gecti = g; m = `Seni ${g}. oyunda yendi. Ona toplam ${kabaSure(senSure)} vermiştin. “${dedin[tahmin][0].toLocaleUpperCase('tr') + dedin[tahmin].slice(1)}” demiştin${tahmin === (g <= 3 ? 1 : g <= 10 ? 2 : 3) ? ', bildin' : ''}.`; }
  else m = `Yine o kazandı. Arkasında ${n} oyun var.`;
  yol.soz = 0; soyle(m, { hemen: true, sure: kim === 1 && gecti === g ? 6000 : 7000 }); if (kim === 1 && gecti === g) soyle('İlk taşı atan kusursuz oynarsa hep kazanır; bu 1988’de kanıtlandı. İlk taşı hep sen attın.', { sure: 9000 });
  await bekle(az ? 100 : 900); siraVer(true, .35); // iki oyun arasında da sıra insanda
  secenekler([kim === 1 && gecti === g ? 'Bir daha' : 'Yeni oyun', yeniOyun, !!(gecti && geceHedef)], ...(geceHedef || g >= 9 ? [['Uzaktan bak', uzaktanBak]] : []));
}

// ---- gece: ses duyulmaz olunca ışık da söner
let sonKazanc = null, gece = 0, geceHedef = 0, parla = 0, kor = 0, uzakta = false;
let geceAn = 0; function geceOl(m) { if (geceHedef) return; geceHedef = 1; geceAn = performance.now(); kok.classList.add('gece'); ses && ses.gece(true); sozKuyruk = []; soz.classList.add('sus'); sozAn = performance.now(); sozSure = 2700; soyle(m, { sure: 5500, kal: true }); }

function olaylar() {
  if (uzakta || !oyunlar.length && !yol) return; const r = N.hiz;
  if (sira) {
    const d = duyuluyor(); if (N.t > 6.5 && r < 20 && d) soyle('Yuvarlağın içinde program kendiyle oynuyor. Duyduğun her tık bir hamlesi.', { ad: 'tik' });
    if (r > 60 && r < 1500 && d) soyle('Tıkları artık ayıramıyorsun.', { ad: 'ritim' });
    if (r > 3600 && !geceHedef && ortalama() * r > 5400) soyle(`Sen bir saniye düşünürken senin ${luk(ortalama() * r)} oyununu oynuyor.`, { ad: 'saat', sure: 5000 });
    if ((!mesgul || $('#secenek').children.length && performance.now() - sozAn > 3500) && (r >= 16000 || (N.tavan && !geceHedef))) geceOl(r < 16000 ? 'Cihazının sınırına dayandı. Artık hızlanamıyor. Durmadı.' : d ? 'Artık duymuyorsun. Durmadı.' : 'Sesi açık olsaydı da artık duymazdın. Durmadı.');
    if (geceHedef && performance.now() - geceAn < 16000) return sozAk(); // gecenin ilk sözü karanlıkta yalnız kalsın
    if (N.tavan && r > 16000) soyle('Cihazının sınırına dayandı. Baştan beri bu hızda oynayabilirdi; onu bu sayfa tutuyordu.', { ad: 'tavan', sure: 6000 });
  }
  if (sira && !mesgul && geceHedef && !yol.soz && performance.now() - geceAn > 25000 && !yol.soz && !$('#secenek').children.length) secenekler(['Uzaktan bak', uzaktanBak, true]); // uzun gece oyununda beklemek zorunda kalma
  if (sira && !mesgul && yol.length && !yol.soz && !sozKuyruk.length && !soz.classList.contains('sus') && performance.now() - sozAn > sozSure + (geceHedef ? 1500 : 5000)) { sozNo++; soz.classList.add('sus'); } // okunan söz çekilir
  sozAk();
}

// ---- kamera ve çizim
const kam = { x: 0, y: 0, s: 1, yarPx: 60, el: null }; let Gv = 1, sonKare = 0, W = 0, H = 0, oran = 1;
const Rw = g => Math.sqrt(Math.max(1, g) * 56 / Math.PI) + 2.2;
function olc() { W = innerWidth; H = innerHeight; oran = Math.min(devicePixelRatio || 1, 2); tuval.width = Math.round(W * oran); tuval.height = Math.round(H * oran); }
addEventListener('resize', olc); olc();
let yukAn = 0, canliSon = '';
function yukle(z) {
  if (!yer) return;
  if (bekleyen.length && (G < 500 || z - yukAn > 90)) { // en çok 90 ms'de bir, tek geçişte
    let u = 0; for (const b of bekleyen) u += b.length; const t = new Uint32Array(u); u = 0; for (const b of bekleyen) { t.set(b, u); u += b.length; }
    bekleyen = []; yukAn = z; const n = alan.ekle(yer, G, t); G += n; if (n) arsiv.push(t);
  }
  const k = canli && G + ',' + canli; if (k && k !== canliSon && G < yer.length) { alan.ekle(yer, G, canli); canliSon = k; }
}
function kare(z, tek) {
  const dt = Math.min(.1, (z - sonKare) / 1000); if (!tek) sonKare = z;
  yukle(z); const hedefG = Math.max(1, G + (canli ? 1 : 0)); Gv = Math.exp(Math.log(Gv) + (Math.log(hedefG) - Math.log(Gv)) * (1 - Math.exp(-dt * 5))); if (Gv > hedefG * .999) Gv = hedefG;
  gece += (geceHedef - gece) * (1 - Math.exp(-dt * .9)); parla *= Math.exp(-dt * 1.1);
  if (kam.el) kam.el(z); else {
    const k = yuva.getBoundingClientRect(), buyuk = Math.min(k.width, k.height) / 2; kam.x = k.left + k.width / 2; kam.y = k.top + k.height / 2;
    const b = sahne.classList.contains('giris') ? .86 : .52 + .46 * Math.min(1, Math.log2(Math.max(1, N.hiz)) / 16); kam.yarPx += (buyuk * b - kam.yarPx) * (tek ? 0 : 1 - Math.exp(-dt * 3)); kam.s = kam.yarPx / Rw(Gv);
  }
  alan.ciz(kam.x * oran, kam.y * oran, kam.s * oran, kam.yarPx / kam.s, gece, z / 1000, kam.el ? kam.soy ?? 0 : 1, parla + kor, kor, kam.odak ?? 1, kam.ox || 0, kam.oy || 0);
}
const hizB = $('#hiz b'), senB = $('#ssen b'), oB = $('#so b'), saat = $('#saat'); let pay = .42;
function gosterge(dt) {
  if (sahne.classList.contains('giris')) return; hizB.textContent = say(N.hiz >= 1000 && N.tavan ? Math.round(N.hiz / 1000) * 1000 : N.hiz);
  const a = senSimdi(), o = oSure; senB.textContent = sure(a); oB.textContent = sure(o);
  const h = Math.min(1, Math.max(0, Math.log10((o + 10) / (a + 10)) / 5)); pay += (.42 - .16 * h - pay) * Math.min(1, dt * 2); // güç yazıda yer değiştirir
  saat.style.setProperty('--w', (pay * 100).toFixed(2) + '%'); senB.style.fontStretch = (100 - 50 * h).toFixed(1) + '%'; oB.style.fontStretch = (76 + 34 * h).toFixed(1) + '%';
}
let gz = 0; function dongu(z) { requestAnimationFrame(dongu); if (gizli) return; filmAk(z - gz); kare(z); gosterge((z - gz) / 1000); gz = z; olaylar(); }
requestAnimationFrame(dongu);

// ---- giriş
for (let i = 1; i <= 4; i++) $('#t' + i).onclick = async () => {
  tahmin = i; uyanik(); try { if (!ses) { ses = Ses(); if (ses) { ses.uyandir(); ses.hiz(sesHizi); ses.sustur($('#sesd').getAttribute('aria-pressed') === 'true'); } } } catch (e) { console.error(e); }
  for (const b of $('#tahminler').children) b.disabled = true; while (!hazir) await bekle(50);
  sahne.style.opacity = 0; await bekle(az ? 10 : 420); sahne.classList.remove('giris'); sahne.style.opacity = 1; kutu = [[], [], [], [], [], [], []]; await bekle(az ? 10 : 500); yeniOyun();
};
function sesHizi(an) { if (N.tavan) return N.hiz; return 2 ** Math.max(0, N.us + ((sira ? Math.min(.3, (performance.now() - N.an) / 1000) : 0) + an - ses.ac.currentTime) / N.iki); }
$('#sesd').onclick = e => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? 'Sesi aç' : 'Sesi kapat'); ses && ses.sustur(v); };

// ---- uzaktan bakış
const uzak = $('#uzak'), usoz = $('#uzaksoz'), usec = $('#uzaksec'), sayB = $('#sayac b'), sayS = $('#sayac span'), svg = $('#halkalar'), d4 = $('#d4');
let uyNo = 0;
async function uyaz(m, f) { const n = ++uyNo; usoz.classList.add('sus'); await bekle(az ? 10 : 380); if (n !== uyNo) return false; usoz.textContent = m; usoz.classList.remove('sus'); if (f) await bekle(f); return true; }
const yumusak = u => u * u * (3 - 2 * u), kar = (a, b, u) => a + (b - a) * u;
let wx = 0, wy = 0; // ekranın ortasındaki dünya noktası (birim)
function kamKur(s, x = 0, y = 0) { kam.s = s; wx = x; wy = y; kam.x = merkezX() - x * s; kam.y = merkezY() + y * s; kam.yarPx = Rw(Gv) * s; uzak.style.setProperty('--p', Math.min(1, Math.max(0, s / tamS() * 1.6 - 1.7)).toFixed(2)); }
const genis = () => W >= 640 && W >= H, merkezX = () => { if (!genis()) return W / 2; if (H <= 480) return W * .24; const k = yuva.getBoundingClientRect(); return k.left + k.width / 2; };
const merkezY = () => H * (H > W ? .46 : .5);
function ucus(s1, x1, y1, sn, her) { const s0 = kam.s, x0 = wx, y0 = wy, t0 = film; sn = az ? .01 : sn; return new Promise(res => { kam.el = () => { const u = Math.min(1, Math.max(0, (film - t0) / 1000 / sn)), v = yumusak(u), s = Math.exp(kar(Math.log(s0), Math.log(s1), v)); let k = s0 === s1 ? v : (1 / s - 1 / s0) / (1 / s1 - 1 / s0); if (s1 > s0) k = 1 - (s0 === s1 ? 1 - v : (s1 / s - 1) / (s1 / s0 - 1)); kamKur(s, kar(x0, x1, k), kar(y0, y1, k)); her && her(s, u); if (u === 1) { kam.el = () => { kamKur(s1, x1, y1); her && her(s1, 1); }; res(); } }; }); }
const yakinS = () => Math.min(W / 9.2, H * .56 / 7), tamS = () => Math.min(!genis() ? W * .485 : H <= 480 ? W * .21 : yuva.offsetWidth * .475, H * (H > W ? .33 : .44)) / Rw(Gv);
function halkaKur() { svg.innerHTML = oyunlar.map((o, i) => `<g><circle stroke="${o.kim === 0 ? '#f33b23' : o.kim === 1 ? '#ffedbd' : '#b9a'}"/><text>${i + 1}. oyun: ${o.kim === 0 ? 'sen kazandın' : o.kim === 1 ? 'o kazandı' : 'berabere'}</text></g>`).join(''); }
function halkaCiz() { let son = 1e9; [...svg.children].forEach((g, i) => g._r = Math.sqrt(Math.max(.3, Math.min(G, oyunlar[i].G)) * 56 / Math.PI) * kam.s); [...svg.children].reverse().forEach(g => { const r = g._r, c = g.firstChild, t = g.lastChild, a = Math.min(1, Math.max(0, (r - 26) / 24)); c.setAttribute('cx', kam.x); c.setAttribute('cy', kam.y); c.setAttribute('r', r); c.style.opacity = r < 3 ? 0 : 1; const y = kam.y - r + (r > kam.yarPx - 34 ? 21 : -7), ok = son - r > 22 && r < H; t.setAttribute('x', kam.x); t.setAttribute('y', y); t.style.opacity = ok && y > 120 ? a : 0; if (ok) son = r; }); }
// yenildiği oyuna geri döner: taşlar yeniden düşer, geri kalkar, kaybettiği yerde bu kez başka oynar
async function geriDon() {
  if (!sonKazanc) return; const { yol: y, resim } = sonKazanc, cev = new Promise(r => { donupCoz = r; isci.postMessage({ k: 'donup', yol: y }); });
  sahne.classList.remove('odak'); bosalt(); kutu = [[], [], [], [], [], [], []]; yol = []; golgele(); kaderSil(); await bekle(az ? 10 : 420);
  yazSoz('Sana yenildiği son oyuna geri döndü.', 1e9); await bekle(az ? 10 : 700); let p; for (let i = 0; i < y.length; i++) { p = tasKoy(y[i], i & 1, i & 1 ? resim[i >> 1] : null); await bekle(az ? 10 : 110); } await p; isaretle(0);
  const m = await Promise.race([cev, bekle(2500)]); await bekle(1500); if (!m || m.c < 0) return;
  const ara = Math.min(260, 2300 / (y.length - m.i)); if (duyuluyor()) ses.geriSar(az ? .5 : ara * (y.length - m.i) / 1000 + .7);
  for (let i = y.length - 1; i >= m.i; i--) { const c = y[i], r = kutu[c].length - 1, e = taslar.querySelector(`[data-y="${c},${r}"]`), h = e.offsetHeight; kutu[c].pop(); yol.pop(); e.classList.remove('dort'); e.animate([{ transform: 'none' }, { transform: `translateY(${-(6.2 - r) * h}px)` }], { duration: az ? 1 : 420, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' }).onfinish = () => e.remove(); await bekle(az ? 5 : ara); }
  taslar.querySelectorAll('.dort').forEach(e => e.classList.remove('dort')); await bekle(az ? 10 : 1300);
  const n = m.kes ? Math.max(1, Math.round((m.kes - m.i - 1) / 2)) : 0; yazSoz('Şimdi olsa buraya oynardı.' + (n ? ` O taştan sonra en çok ${n} hamlen kalırdı.` : ''), 1e9);
  await tasKoy(m.c, 1); taslar.lastElementChild.classList.add('yeni'); sahne.classList.add('odak'); await bekle(5200);
}
async function uzaktanBak() {
  if (uzakta) return; uzakta = true; siraVer(false); mesgul = true; secenekler(); geceOl(''); sozKuyruk = []; await geriDon();
  sahne.style.opacity = 0; sahne.style.pointerEvents = 'none'; sahne.inert = true; Gv = Math.max(1, G); kam.soy = 0; await bekle(az ? 10 : 600);
  if (alan.yedek) return tasOl();
  uzak.hidden = false; uzak.style.opacity = 1; sayB.textContent = '1'; sayS.textContent = 'oyun'; halkaKur(); usoz.textContent = '';
  const s0 = kam.s; kamKur(s0, (merkezX() - kam.x) / s0, (kam.y - merkezY()) / s0); await ucus(yakinS(), 0, 0, 2.2, (s, u) => { kam.odak = Math.max(0, 1 - u * 2); }); await uyaz('Oynadığı ilk oyun. Hiçbir şey bilmiyordu, taşlar rastgele düştü.', 4000);
  svg.style.opacity = 1; usoz.classList.add('sus');
  const enk = Math.min(W, H) / 2; let son = 0; await ucus(tamS(), 0, 0, 10.5, (s, u) => { kam.odak = Math.min(1, u * 6); halkaCiz(); const n = Math.min(G, Math.PI * (enk / s) ** 2 / 56); if (u < 1) sayB.textContent = say(Math.max(1, n)); else sayB.textContent = say(N.oyun); if (!son && u > .3) { son = 1; uyaz(oyunlar.length ? 'Her halka, seninle bir oyunun bittiği an. İçinde kalan oyunları o ana kadar oynamıştı.' : 'Bunların hepsini sen düşünürken oynadı.'); } });
  kam.odak = 1; halkaCiz(); await bekle(az ? 6000 : 2600);
  if (yer && N.oyun > yer.length) await uyaz(`Yuvarlağa ancak ilk ${say(yer.length)} oyunu sığdı.`, 3600);
  gezin();
}
// istediğin noktaya dokun, o oyunu gör
function gezin() {
  uyaz('Her nokta bir oyun. Birine dokun, o oyunu gör.'); usec.replaceChildren(dugme('Biraz daha uzaktan', () => { gezBitir(); tasOl(); }));
  let yakin = false; const RY = 7, dondu = () => { if (yakin) d4.innerHTML = ''; else kam.el = () => { kamKur(tamS()); halkaCiz(); }; }; addEventListener('resize', dondu);
  async function dokun(e) {
    if (e.target.closest('button')) return; if (yakin) return geri();
    const X = (e.clientX - kam.x) / kam.s, Y = -(e.clientY - kam.y) / kam.s; if (Math.hypot(X, Y) > Rw(Gv)) return;
    let cx = Math.round(X / 8), cy = Math.round(Y / RY); const i = bul(cx, cy); if (i < 0 || i >= G) return; const k = oku(cx, cy); yakin = true; kam.ox = cx; kam.oy = cy;
    svg.style.opacity = 0; usec.replaceChildren(); usoz.classList.add('sus'); await ucus(yakinS() * .8, cx * 8, cy * RY, 2.4, (s, u) => { kam.odak = 1 - .72 * Math.max(0, u * 2 - 1); });
    const kon = [0, 1, 2, 3, 4, 5, 6].map(c => { const v = (c < 4 ? k[0] >>> 7 * c : k[1] >>> 7 * (c - 4)) & 127, l = []; for (let r = 0; r < 6 && v >> r + 1; r++) l.push(v >> r & 1); return l; }), S = kam.s;
    d4.innerHTML = dortlu(((k[1] >> 21) & 3) === 1 ? 1 : 0, kon).map(([c, r]) => `<circle cx="${merkezX() + (c - 3) * S}" cy="${merkezY() - (r - 2.5) * S}" r="${.2 * S}"/>`).join('');
    const kim = (k[1] >> 21) & 3; sayB.textContent = say(i + 1) + '.'; if (!await uyaz(`${kim ? `${k[1] >>> 23}. taşta ${kim === 1 ? 'kırmızı' : 'sarı'} kazandı` : 'Tahta doldu, berabere bitti'}. İki taraf da kendisiydi.`)) return; usec.replaceChildren(dugme('Geri dön', geri, true));
  }
  async function geri() { uyNo++; usec.replaceChildren(); usoz.classList.add('sus'); d4.innerHTML = ''; await ucus(tamS(), 0, 0, 1.8, (s, u) => { kam.odak = Math.min(1, .28 + u * 2); halkaCiz(); }); sayB.textContent = say(N.oyun); svg.style.opacity = 1; yakin = false; uyaz('Her nokta bir oyun. Birine dokun, o oyunu gör.'); usec.replaceChildren(dugme('Biraz daha uzaktan', () => { gezBitir(); tasOl(); })); }
  uzak.style.pointerEvents = 'auto'; uzak.addEventListener('click', dokun); // iOS, document düzeyindeki tek dinleyiciye dokunuş göndermiyor
  function gezBitir() { removeEventListener('resize', dondu); uzak.style.pointerEvents = ''; uzak.removeEventListener('click', dokun); }
}
function bul(x, y) { if (!yer) return -1; const v = (((x + 1024) << 16) | (y + 1024)) >>> 0, i0 = Math.floor(Math.PI * ((x * 8) ** 2 + (y * 7) ** 2) / 56), p = 400 + 12 * Math.sqrt(i0 + 1); for (let i = Math.max(0, Math.floor(i0 - p)); i < Math.min(yer.length, i0 + p); i++) if (yer[i] === v) return i; return -1; }
function oku(x, y) { return alan.oku(x + 1024, y + 1024); }

// ---- son: bütün bunlar tek bir taştı
let sonYap = 0;
async function tasOl() {
  uzakta = true; sozNo++; uyNo++; secenekler(); usec.replaceChildren(); uzak.classList.add('duz'); svg.style.opacity = 0; usoz.classList.add('sus'); $('#sayac').style.transition = 'opacity .6s'; $('#sayac').style.opacity = 0;
  taslar.replaceChildren(); kutu = [[], [], [], [], [], [], []]; yol = []; soz.textContent = ''; sahne.classList.remove('odak'); sahne.classList.add('final'); kok.classList.add('final');
  const buyuk = document.createElement('p'); buyuk.id = 'buyuk'; buyuk.setAttribute('aria-live', 'polite'); buyuk.style.opacity = 0; sahne.append(buyuk); saat.style.visibility = 'hidden';
  const tht = $('#tahta'); let h, tx, ty, yr; const olcT = () => { const e = tht.style.transform; tht.style.transform = 'none'; const k = tht.getBoundingClientRect(); h = k.width / 7; tx = k.left + h * 3.5; ty = k.top - h * .75; yr = h * .4; tht.style.transformOrigin = `${h * 3.5}px ${-h * .75}px`; tht.style.transform = e; }; olcT(); addEventListener('resize', olcT);
  const s0 = kam.s, x0 = kam.x, y0 = kam.y, R = Rw(Gv), t0 = film, T = az ? 10 : 5200;
  sahne.style.transition = 'none'; sahne.style.opacity = 1; // tahta kameraya kilitli: yuvarlak küçülmez, sen uzaklaşırsın
  await new Promise(res => { kam.el = () => { const u = Math.min(1, Math.max(0, (film - t0) / T)), v = yumusak(u); kam.s = Math.exp(kar(Math.log(s0), Math.log(yr / R), v)); const q = (kam.s - s0) / (yr / R - s0); kam.x = kar(x0, tx, q); kam.y = kar(y0, ty, q); kam.yarPx = R * kam.s; tht.style.transform = u === 1 ? '' : `translate(${kam.x - tx}px,${kam.y - ty}px) scale(${kam.yarPx / yr})`; if (u === 1) res(); }; });
  await bekle(az ? 10 : 500); const t1 = film, D = az ? 10 : 520;
  await new Promise(res => { kam.el = () => { const u = Math.min(1, Math.max(0, (film - t1) / D)); kam.x = tx; kam.y = ty + h * 6.25 * u * u; if (u === 1) res(); }; });
  parla = 2.2; ses && ses.dev(); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) { } if (!az) sahne.animate([{ transform: 'translateY(7px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 340 });
  kutu[3].push(1); yol = [3]; golgele(); kaderSil(); isci.postMessage({ k: 'yeni', ilk: 3 }); const konum = () => { const k = $('#tahta').getBoundingClientRect(), h = k.width / 7; kam.x = k.left + h * 3.5; kam.y = k.top + h * 5.5; kam.yarPx = h * .4; kam.s = kam.yarPx / Rw(Gv); kor += (1 - kor) * .03; }; kam.el = konum; removeEventListener('resize', olcT); $('#tahta').classList.add('kor');
  uzak.style.opacity = 0; await bekle(700); uzak.hidden = true; sahne.style.pointerEvents = ''; sahne.inert = false;
  const iri = async (m, ms) => { buyuk.style.opacity = 0; await bekle(az ? 10 : 700); buyuk.textContent = m; buyuk.classList.toggle('uzun', m.split(' ').some(k => k.length > 9)); buyuk.style.opacity = 1; await bekle(ms); };
  await iri('Hepsi tek bir taştı', 3600); await iri('Bu kez o başladı', 2600); await iri('İkinci sorum', 1700); await iri('Şimdi ne yapacaksın?', 4200);
  saat.style.visibility = ''; sonda = true; await iri('Sıra sende', 0); sonYap = N.yapilan; hazirOl(); siraVer(true);
  bekle(24000).then(() => { if (!acildi) { acildi = true; perde(N.yapilan - sonYap, true); } }); // hiçbir şey yapmamak da bir cevap
}
let acildi = false;
async function sonBas(c) { // son tahta da gerçek bir oyun: ilk taşı o attı, cevabı hâlâ seninkiyle birlikte düşüyor
  const n = N.yapilan - sonYap, m = await sor(c, true), p = [tasKoy(c, 0)]; if (!m.r1) p.push(bekle(az ? 0 : 130).then(() => tasKoy(m.c, 1))); if (!acildi) { acildi = true; perde(n); }
  await Promise.all(p); if (m.r1 || m.r2) { const kim = m.r1 ? 0 : 1; if ((m.r1 || m.r2) === 1) { isaretle(kim); ses && ses.dort(kim); } return; } hazirOl();
}
async function perde(n, durdu) {
  const b = $('#buyuk'); b.style.opacity = 0; soz.textContent = ''; await bekle(az ? 10 : 1100); b.textContent = 'Sıra sende'; b.style.opacity = 1; await bekle(az ? 200 : 2400);
  yazSoz(`${durdu ? 'Sen beklerken' : 'Sen karar verene kadar'} ${say(n)} hamle oynadı. Şimdi de oynuyor.`, 1e9); await bekle(5200);
  yazSoz('Artık sıra hep sende.', 1e9); await bekle(5000);
  yazSoz('Onu ancak giderek durdurabilirsin. Sayfayı kapattığında öğrendiği her şey silinir.', 1e9); await bekle(4200);
  secenekler(['Burada olanlar', () => { ozetle(); if (!$('#sontas').firstChild) $('#sontas').append(portre()); $('#sonsoz').hidden = false; $('#sesd').hidden = true; $('#sonsoz').scrollTop = 0; sahne.inert = true; $('#sonsoz').tabIndex = -1; $('#sonsoz').focus(); }, true]);
}
function ozetle() {
  const y = oyunlar.filter(o => o.kim === 0).length, a = oyunlar.length;
  $('#ozet').textContent = `Sen ${kabaSure(senSimdi())} düşündün, ${!a ? 'ilk oyununu bitirmedin' : `${a} oyun oynadın, ${!y ? (a === 1 ? 'kazanamadın' : 'hiçbirini kazanamadın') : y === a ? (a === 1 ? 'kazandın' : 'hepsini kazandın') : y + ' kez kazandın'}`}. Program ${say(N.yapilan)} hamlede ${say(N.oyun)} oyun oynadı. Bunları sen durmadan oynasan ${kabaSure(oSure)} sürerdi.${gecti ? '' : ` Seni yenmesini beklemeden uzaklaştın; “${dedin[tahmin]}” demiştin.`}`;
  if (!ozetSaat) ozetSaat = setInterval(ozetle, 500); }
let ozetSaat = 0;
$('#bastan').onclick = () => location.reload(); $('#kapat').onclick = () => { $('#sonsoz').hidden = true; $('#sesd').hidden = false; sahne.inert = false; $('#secenek button').focus(); };
