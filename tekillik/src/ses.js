// Ses: zihnin her hamlesi bir tık. Hız arttıkça tıklar ritme, ritim perdeye, perde duyulmaza döner.
// Hiçbir şey taklit değil: tıkların sıklığı, işçinin o anki hızının kendisi.
function Ses() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch (e) { } // iPhone: sessiz anahtarı açıkken de çalsın
  const ac = new AC(), sr = ac.sampleRate;
  const ana = ac.createGain(); ana.gain.value = .9;
  const sik = ac.createDynamicsCompressor(); sik.threshold.value = -14; sik.ratio.value = 6; ana.connect(sik);
  const tvn = ac.createWaveShaper(), eg = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, m = Math.abs(x); eg[i] = m < .7 ? x : Math.sign(x) * (.7 + .25 * Math.tanh((m - .7) / .25)); } tvn.curve = eg; sik.connect(tvn); tvn.connect(ac.destination);
  // hava: baştan beri duyulan hafif uğultu, tutulmada kesilir ki sessizlik işitilsin. perde: sıranın kapısından ayrı, geceyle kapanır.
  // oda: gece açılır
  const oda = ac.createConvolver(), odaK = ac.createGain(); odaK.gain.value = .06;
  { const n = Math.floor(sr * 3.6), b = ac.createBuffer(2, n, sr); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const u = i / n, a = .75 - .68 * Math.sqrt(u); y += a * ((Math.random() * 2 - 1) - y); d[i] = y * Math.pow(1 - u, 3.2) * (i < 400 ? i / 400 : 1); } } oda.buffer = b; }
  oda.connect(odaK); odaK.connect(ana);

  const kapi = ac.createGain(); kapi.gain.value = 0; const alt = ac.createBiquadFilter(); alt.type = 'highpass'; alt.frequency.value = 28; const perde = ac.createGain(); kapi.connect(perde); perde.connect(alt); alt.connect(ana); alt.connect(oda);
  const hava = ac.createGain(); hava.gain.value = 0; { const n = sr * 7 | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), s = ac.createBufferSource(); let y = 0; for (let i = 0; i < n; i++) d[i] = y += .09 * (Math.random() * 2 - 1 - y); s.buffer = b; s.loop = true; s.connect(hava); hava.connect(ana); s.start(); }
  const N = 1024, F0 = 1900, TAU = .0011, UZ = Math.ceil(.007 * sr), W0 = 6.2831853 * F0, KORT = W0 / (1 / (TAU * TAU) + W0 * W0);
  // tık çekirdeği, örneğin 1/32'si inceliğinde hazır: yüksek hızda telefonu yormaz
  const CEK = Array.from({ length: 32 }, (_, q) => Float32Array.from({ length: UZ }, (_, j) => { const t = (j + (q + .5) / 32) / sr; return Math.exp(-t / TAU) * Math.sin(W0 * t); }));
  let kuyruk = new Float32Array(N + UZ + 2), faz = 0, sonraki = 0, acik = false, hizFn = () => 0;
  // kulağın 2-5 kHz arasındaki hassasiyetini dengele, yukarıda kendiliğinden sussun
  const duzey = f => { const a = f < 30 ? .5 : .5 * Math.pow(30 / f, .42), k = 1 - .62 * Math.exp(-Math.pow(Math.log2(Math.max(f, 1) / 3300) / 1.15, 2)); return a * k * (f > 15500 ? Math.max(0, 1 - (f - 15500) / 2500) : 1); };
  const EGRI = [[6,-0.7],[8,-1.3],[9,-1.3],[9.3,-4.3],[9.6,0.7],[9.89,-5.9],[10.1,-0.2],[10.3,0.9],[10.6,-2.0],[10.9,-8.6],[11.2,-1.8],[11.6,-1.8],[12,-2.5],[12.6,-1.5],[13.2,0.2],[13.9,3.6]]; // [log2 hız, dB]
  const egri = f => { const o = Math.log2(Math.max(f, 1)); let i = 1; while (i < EGRI.length - 1 && EGRI[i][0] < o) i++; const [a, p] = EGRI[i - 1], [b, q] = EGRI[i]; return 10 ** ((p + (q - p) * Math.min(1, Math.max(0, (o - a) / (b - a)))) / 20); };
  const tam = t => Math.ceil(t * sr) / sr; // parça hep tam örnekte başlasın: yarım örnek (44,1 kHz) tizde hışırtı yapar
  const kz = f => duzey(f) * egri(f), tek = f => egri(f) * .085 * Math.min(1, Math.max(0, Math.log2(f / 500) / 3)) * (f > 6000 ? 1 + (f - 6000) / 9000 : 1) * Math.min(1, Math.max(0, (18000 - f) / 2500)); // tek: temel frekans, tıklar perdeye dönünce kulağa eşit yükseklikte gelsin
  let iz = 0; // çalınan perde: hedefi yumuşak izler, ileti gecikmesi basamak yapmaz
  function uret(t0) {
    const b = ac.createBuffer(1, N, sr), d = b.getChannelData(0), h0 = hizFn(t0), h1 = hizFn(t0 + N / sr); if (!(Math.abs(Math.log2(h0 / iz)) < .3)) iz = h0;
    const f0 = iz, f1 = iz = h1 * (f0 / h0) ** .85;
    if (f0 < 18000) { let f = f0, a = kz(f), g = tek(f), da = 0, dg = 0; const df = (f1 - f0) / N;
      for (let i = 0; i < N; i++) { if (!(i & 127)) { const n = f + 128 * df; da = (kz(n) - a) / 128; dg = (tek(n) - g) / 128; }
        const adimF = f / sr; faz += adimF; if (faz >= 1) { faz -= 1; const K = CEK[Math.min(31, faz / adimF * 32 | 0)]; for (let j = 0; j < UZ; j++) kuyruk[i + j] += a * K[j]; }
        d[i] = g * Math.sin(6.2831853 * faz) - a * KORT * f; f += df; a += da; g += dg; } }
    for (let i = 0; i < N; i++) d[i] += kuyruk[i]; kuyruk.copyWithin(0, N); kuyruk.fill(0, UZ + 2);
    const s = ac.createBufferSource(); s.buffer = b; s.connect(kapi); s.start(t0);
  }
  function besle() { if (!acik) return; const simdi = ac.currentTime; if (sonraki < simdi) sonraki = tam(simdi + .02); while (sonraki < simdi + .2) { uret(sonraki); sonraki += N / sr; } }
  setInterval(besle, 25);

  const gurultu = (() => { const b = ac.createBuffer(1, sr, sr), d = b.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1; return b; })();
  function vur(t, f, sure, g, suzgec, gurK = .5) {
    const o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .002); a.gain.exponentialRampToValueAtTime(.0001, t + sure); o.connect(a); a.connect(ana); a.connect(oda); o.start(t); o.stop(t + sure + .05);
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), c = ac.createGain(); s.buffer = gurultu; q.type = 'bandpass'; q.frequency.value = suzgec; q.Q.value = 1.1; c.gain.setValueAtTime(g * gurK, t); c.gain.exponentialRampToValueAtTime(.0001, t + .045); s.connect(q); q.connect(c); c.connect(ana); c.connect(oda); s.start(t, Math.random() * .5, .1);
  }
  function cin(t, l) { for (const [f, g, su] of l) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .003); a.gain.exponentialRampToValueAtTime(.0001, t + su); o.connect(a); a.connect(ana); a.connect(oda); o.start(t); o.stop(t + su + .05); } }
  const nota = () => 330 * 2 ** (((Math.log2(Math.max(1, hizFn(ac.currentTime)) / 330) % 1) + 1) % 1);
  let sessiz = false, hv = 0, karar = false;
  return {
    ac, uyandir: () => ac.resume && ac.resume(),
    hiz(fn) { hizFn = fn; }, // ses saatindeki an -> saniyede hamle
    sira(v, yavas, bas) { if (v === acik) return; acik = v; const s = ac.currentTime; kapi.gain.cancelScheduledValues(s); kapi.gain.setTargetAtTime(v ? .8 : 0, s, v ? yavas || .012 : .008); if (v) { if (!hv) { hv = 1; hava.gain.setTargetAtTime(.05, s, 1.5); } sonraki = bas || tam(s + .015); iz = 0; kuyruk.fill(0); besle(); } },
    tas(kim) { const s = ac.currentTime, n = nota(); if (kim) { vur(s, 96, .32, .5, 900); cin(s, [[n, .16, .8], [2 * n, .07, .4], [3 * n, .03, .2]]); } else { vur(s, 190, .2, .5, 1700); cin(s, [[720, .12, .07], [1650, .07, .045]]); } },
    dort(kim) { const s = ac.currentTime + .18, n = nota(); if (kim) [.5, 1, 2, 4].forEach((k, i) => { vur(s + i * .16, 96, .3, .3, 900); cin(s + i * .16, [[n * k, .14, 1.1], [n * k * 2, .04, .5]]); }); else [220, 277, 330, 440].forEach((f, i) => vur(s + i * .13, f, .55, .32, f * 5, .2)); },
    dev() { const s = ac.currentTime; vur(s, 41, 3.2, .7, 220, .9); vur(s + .012, 58, 1.8, .4, 500, .6); vur(s, 160, .5, .5, 1100, 1); cin(s, [[123, .3, 2.6], [205, .26, 2.2], [328, .3, 2], [451, .24, 1.6], [615, .18, 1.2], [902, .1, .7]]); },
    hukum() { const s = ac.currentTime + .35; if (!karar) { perde.gain.setTargetAtTime(.1, s - .3, .05); perde.gain.setTargetAtTime(1, s + 1.4, .3); } vur(s, 55, 2.2, .6, 260, .7); vur(s, 160, .4, .4, 900, .8); cin(s, [[164, .22, 2.2], [174, .2, 2], [329, .15, 2.6], [349, .14, 2.4], [658, .1, 2], [698, .09, 1.8], [988, .05, 1.2]]); }, // oyunun sonu kesinleşti: taşından ayrı düşer, telefonda da duyulur
    gece(v) { const s = ac.currentTime; karar = true; perde.gain.cancelScheduledValues(s); perde.gain.setTargetAtTime(0, s + .9, .5); hava.gain.setTargetAtTime(0, s + .85, .05); odaK.gain.setTargetAtTime(v ? .5 : .06, ac.currentTime, 1.2); },
    geriSar(sn) { // hızının geçmişini tersten çalar: duyulmazdan perdeye, ritme, tek tek tıklara iner
      const s = ac.currentTime, eski = hizFn, O = Math.min(14.1, Math.log2(Math.max(2, hizFn(s)))), e = an => 2 ** (O * Math.max(0, 1 - (an - s) / sn) ** 1.6);
      const D = N / sr, bas = tam(s + .04), son = s + sn - .08; let top = 0; for (let t = bas; t < son; t += D) { const u = Math.min(D, son - t), a = e(t); top += u * (a + (e(t + D) - a) * (u / D - 1 / N) / 2); } faz = 1 - top % 1; hizFn = e; // son tık tam sonda
      perde.gain.cancelScheduledValues(s); perde.gain.setTargetAtTime(1, s, .005); this.sira(true, 0, bas);
      return new Promise(r => setTimeout(() => { this.sira(false); perde.gain.setTargetAtTime(0, ac.currentTime + .1, .05); hizFn = eski; r(); }, sn * 1000));
    },
    sustur(v) { sessiz = v; ana.gain.setTargetAtTime(v ? 0 : .9, ac.currentTime, .02); }, sessizMi: () => sessiz
  };
}
