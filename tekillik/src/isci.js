// İşçi: zihnin yaşadığı yer. Yalnız "sıra insanda" iken kendi kendine oynar.
// Hız kuralı: hız, "iki" saniyede bir iki katına çıkar; insan bir oyun kazandıkça bu süre yarılanır. Cihaz yetişemeyince hız orada kalır.
const DILIM = 11, PAY = 1 / 300;
let iki = 6, us = 0; // us: hızın ikili logaritması
let z, kayit, sira = false, t = 0, hedef = 0, yapilan = 0, oyun = 0, son = 0, tavan = 0, olcu = 0;
let olcuAn = 0, olcuYap = 0, geride = 0, sonPosta = 0, birik = [], dolum = 0;
const kapi = new MessageChannel();
kapi.port1.onmessage = dongu;

const hizi = () => tavan ? Math.min(tavan, 2 ** us) : 2 ** us;

function dongu() {
  if (!sira || !z) return;
  const simdi = performance.now(), dt = Math.min(0.1, (simdi - son) / 1000); son = simdi;
  t += dt; if (!tavan) us += dt / iki;
  const r = hizi(); hedef += r * dt;
  let borc = Math.floor(hedef - yapilan); const bas = yapilan;
  while (borc > 0) {
    const n = Math.min(borc, 1500), k = z.calis(n);
    if (k) { birik.push(new Uint32Array(z.memory.buffer, kayit, k * 2).slice()); dolum += k; oyun += k; }
    yapilan += n; borc -= n;
    if (performance.now() - simdi > DILIM) break;
  }
  // gerçek hız ölçümü
  olcuYap += yapilan - bas; const gec = simdi - olcuAn;
  if (gec > 400) { olcu = olcuYap / (gec / 1000); olcuYap = 0; olcuAn = simdi; if (tavan) tavan = Math.max(1000, tavan * 0.7 + olcu * 0.3 * 1.02); }
  if (borc > 0) { // dilim bitti, borç kaldı: cihaz yetişemiyor, sınır burası
    if (++geride > 14 && !tavan && olcu) tavan = Math.max(1000, Math.min(olcu, r));
    hedef = yapilan;
  } else if (geride > 0 && !tavan) geride--;
  if (!kesinlesti && !bitti && simdi - oncedenAn > 900) hazirla(simdi);
  if (simdi - sonPosta > 15) postala(simdi);
  if (r < 2000) setTimeout(() => kapi.port2.postMessage(0), 6); else kapi.port2.postMessage(0);
}
function postala(simdi) {
  sonPosta = simdi; let yeni = null;
  if (dolum) { yeni = new Uint32Array(dolum * 2); let i = 0; for (const b of birik) { yeni.set(b, i); i += b.length; } birik = []; dolum = 0; }
  let canli = null; if (hizi() < 90) { z.simdiki(); canli = new Uint32Array(z.memory.buffer, kayit, 2).slice(); }
  postMessage({ k: 'nabiz', t, us, iki, hiz: tavan ? tavan : hizi(), tavan: !!tavan, yapilan, oyun, yeni, canli }, yeni ? [yeni.buffer] : []);
}
const butce = () => Math.max(us > 14 ? 5000 : 0, Math.floor(hizi() * PAY)); // gece en az 5000 konum: sonu, sona birkaç hamle varken görebilsin

// Sıra insandayken her açık sütunun cevabını önceden hazırlar. Gece cevap bu yüzden insanın taşıyla aynı anda düşer.
let soz = 0, onceden = [], oncedenAn = 0, tasSay = 0, kesinlesti = false, bitti = false;
function cevapla(c) {
  const r1 = z.koy(c); if (r1 < 0) return null;
  if (r1) { z.geriAl(c); return { r1, c: -1 }; }
  const c2 = z.cevap(butce(), soz), derin = z.derinlik(), kes = Math.max(0, z.kesin()); z.geriAl(c); return { r1, c: c2, derin, kes };
}
function hazirla(simdi) {
  oncedenAn = simdi; onceden = []; for (let c = 0; c < 7; c++) onceden[c] = cevapla(c);
  const acik = onceden.filter(x => x), hepsi = acik.length > 0 && acik.every(x => x.kes > 0); // her cevap kaybediyorsa sonuç kesin
  if (hepsi && !kesinlesti) { kesinlesti = true; postMessage({ k: 'kader', n: tasSay, kes: onceden.map(x => x ? x.kes : 0) }); }
}
onmessage = async ({ data: m }) => {
  if (m.k === 'dogum') {
    try {
      const { instance } = await WebAssembly.instantiate(m.wasm); z = instance.exports; z.dogum(m.tohum); kayit = z.kayitYeri();
      z.yeniTahta(); postMessage({ k: 'hazir' });
    } catch (e) { postMessage({ k: 'hata', e: String(e) }); return; }
    const yer = dizilim(); postMessage({ k: 'dizilim', yer }, [yer.buffer]);
  } else if (m.k === 'sira') {
    if (m.v && !sira) { sira = true; kesinlesti = false; oncedenAn = 0; son = olcuAn = performance.now(); olcuYap = 0; dongu(); }
    else if (!m.v && sira) { sira = false; postala(performance.now()); }
  } else if (m.k === 'yeni') { z.yeniTahta(); soz = 0; bitti = false; tasSay = 0; onceden = []; oncedenAn = 0; kesinlesti = false; if (m.ilk >= 0) { z.koy(m.ilk); tasSay = 1; } }
  else if (m.k === 'oyna') { // insan c sütununa oynadı. m.surdur: gece, durmadan sürer ve hazır cevabı kullanır
    if (!m.surdur) { sira = false; postala(performance.now()); }
    const h = (m.surdur && onceden[m.c]) || cevapla(m.c); z.koy(m.c); tasSay++; onceden = [];
    if (h.r1) { bitti = true; if (h.r1 === 1) iki = Math.max(.75, iki / 2); postMessage({ k: 'cevap', r1: h.r1, c: -1, iki }); return; }
    const r2 = z.koy(h.c); tasSay++; if (r2) bitti = true; if (h.kes) soz = h.kes; kesinlesti = false; oncedenAn = 0;
    postMessage({ k: 'cevap', r1: 0, c: h.c, r2, derin: h.derin, kes: h.kes });
  } else if (m.k === 'donup') { // yenildiği bir oyuna bugünkü aklıyla döner: sondan başa, oyunun hâlâ kurtulduğu son hamleyi arar
    z.yeniTahta(); for (const c of m.yol) z.koy(c); let i = m.yol.length - 1, c = -1, kes = 0;
    for (; i >= 0; i--) { z.geriAl(m.yol[i]); if (!(i & 1) || i > m.yol.length - 3) continue; const k = z.cevap(Math.max(5000, butce()), 0), s = z.kesin(); if (s >= 0 && k !== m.yol[i]) { c = k; kes = s; break; } }
    z.yeniTahta(); soz = 0; postMessage({ k: 'donup', i, c, kes });
  }
};

// Oyunların yuvarlaktaki yeri: merkezden dışa halka halka. Hane 8x7 birim (7x6 taş + pay).
function dizilim() {
  const E = 8, halka = [], RX = 895, RY = 1023;
  const yaricap = 8 * RX;
  for (let y = -RY; y <= RY; y++) for (let x = -RX; x <= RX; x++) {
    const X = x * 8, Y = y * 7, d = Math.sqrt(X * X + Y * Y); if (d > yaricap) continue;
    const h = d < 1 ? 0 : 1 + Math.floor(d / E); (halka[h] || (halka[h] = [])).push(((x + 1024) << 16) | (y + 1024));
  }
  let n = 0; for (const h of halka) n += h.length;
  const yer = new Uint32Array(n); let i = 0;
  halka.forEach((h, j) => {
    const anahtar = new Float64Array(h.length); // açı ve sıra numarası tek sayıda: karşılaştırıcısız, hızlı sıralama
    for (let k = 0; k < h.length; k++) anahtar[k] = Math.floor((Math.atan2(((h[k] & 65535) - 1024) * 7, ((h[k] >>> 16) - 1024) * 8) + 4) * 1e6) * 16384 + k;
    anahtar.sort(); const kay = Math.floor(h.length * ((j * 0.618) % 1));
    for (let k = 0; k < h.length; k++) yer[i++] = h[anahtar[(k + kay) % h.length] % 16384];
  });
  return yer;
}
