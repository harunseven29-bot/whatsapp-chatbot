// İşçi: zihnin yaşadığı yer. Yalnız "sıra insanda" iken kendi kendine oynar.
// Hız kuralı: düşünme süresi t için saniyede 2^(t/IKIYE) hamle; cihaz yetişemeyince durur, orada kalır.
const IKIYE = 5, DILIM = 11, PAY = 1 / 300;
let z, kayit, sira = false, t = 0, hedef = 0, yapilan = 0, oyun = 0, son = 0, tavan = 0, olcu = 0;
let olcuAn = 0, olcuYap = 0, geride = 0, sonPosta = 0, birik = [], dolum = 0;
const kapi = new MessageChannel();
kapi.port1.onmessage = dongu;

const hizi = () => tavan ? Math.min(tavan, 2 ** (t / IKIYE)) : 2 ** (t / IKIYE);

function dongu() {
  if (!sira || !z) return;
  const simdi = performance.now(), dt = Math.min(0.1, (simdi - son) / 1000); son = simdi;
  if (!tavan) t += dt;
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
  if (simdi - sonPosta > 15) postala(simdi);
  if (r < 2000) setTimeout(() => kapi.port2.postMessage(0), 6); else kapi.port2.postMessage(0);
}
function postala(simdi) {
  sonPosta = simdi; let yeni = null;
  if (dolum) { yeni = new Uint32Array(dolum * 2); let i = 0; for (const b of birik) { yeni.set(b, i); i += b.length; } birik = []; dolum = 0; }
  let canli = null; if (hizi() < 90) { z.simdiki(); canli = new Uint32Array(z.memory.buffer, kayit, 2).slice(); }
  postMessage({ k: 'nabiz', t, hiz: tavan ? tavan : hizi(), tavan: !!tavan, yapilan, oyun, yeni, canli }, yeni ? [yeni.buffer] : []);
}
const butce = () => Math.floor(hizi() * PAY);

let soz = 0;
onmessage = async ({ data: m }) => {
  if (m.k === 'dogum') {
    try {
      const { instance } = await WebAssembly.instantiate(m.wasm); z = instance.exports; z.dogum(m.tohum); kayit = z.kayitYeri();
      z.yeniTahta(); postMessage({ k: 'hazir' });
    } catch (e) { postMessage({ k: 'hata', e: String(e) }); return; }
    const yer = dizilim(); postMessage({ k: 'dizilim', yer }, [yer.buffer]);
  } else if (m.k === 'sira') {
    if (m.v && !sira) { sira = true; son = olcuAn = performance.now(); olcuYap = 0; dongu(); }
    else if (!m.v && sira) { sira = false; postala(performance.now()); }
  } else if (m.k === 'yeni') { z.yeniTahta(); soz = 0; }
  else if (m.k === 'oyna') { // insan c sütununa oynadı; cevabı hemen ver
    sira = false; postala(performance.now());
    const r1 = z.koy(m.c); if (r1) { postMessage({ k: 'cevap', r1, c: -1 }); return; }
    const b = butce(), c = z.cevap(b, soz), d = z.derinlik(), bak = z.incelenen(); let kes = z.kesin();
    if (kes > 0) { if (!soz) soz = kes; kes = soz; }
    const r2 = z.koy(c); postMessage({ k: 'cevap', r1, c, r2, derin: d, bak, kes });
  } else if (m.k === 'donup') { // eski bir oyuna bugünkü aklıyla döner: kaç hamlesini değiştirirdi
    let fark = 0, top = 0; z.yeniTahta();
    m.yol.forEach((c, i) => { if (i & 1) { top++; if (z.cevap(Math.max(8, butce()), 0) !== c) fark++; } z.koy(c); });
    z.yeniTahta(); soz = 0; postMessage({ k: 'donup', fark, top });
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
