// Ses: zihnin her hamlesi bir tık. Hız arttıkça tıklar ritme, ritim perdeye, perde duyulmaza döner.
// Hiçbir şey taklit değil: tıkların sıklığı, işçinin o anki hızının kendisi.
function Ses() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  const ac = new AC(), sr = ac.sampleRate;
  const ana = ac.createGain(); ana.gain.value = .9;
  const sik = ac.createDynamicsCompressor(); sik.threshold.value = -14; sik.ratio.value = 6; ana.connect(sik); sik.connect(ac.destination);
  // oda: gece açılır
  const oda = ac.createConvolver(), odaK = ac.createGain(); odaK.gain.value = .06;
  { const n = Math.floor(sr * 3.6), b = ac.createBuffer(2, n, sr); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const u = i / n, a = .75 - .68 * Math.sqrt(u); y += a * ((Math.random() * 2 - 1) - y); d[i] = y * Math.pow(1 - u, 3.2) * (i < 400 ? i / 400 : 1); } } oda.buffer = b; }
  oda.connect(odaK); odaK.connect(ana);

  const kapi = ac.createGain(); kapi.gain.value = 0; const alt = ac.createBiquadFilter(); alt.type = 'highpass'; alt.frequency.value = 28; kapi.connect(alt); alt.connect(ana); alt.connect(oda);
  const N = 1024, F0 = 1900, TAU = .0011, UZ = Math.ceil(.007 * sr), W0 = 6.2831853 * F0, KORT = W0 / (1 / (TAU * TAU) + W0 * W0);
  let kuyruk = new Float32Array(N + UZ + 2), faz = 0, sonraki = 0, acik = false, hizFn = () => 0;
  // kulağın 2-5 kHz arasındaki hassasiyetini dengele, yukarıda kendiliğinden sussun
  const duzey = f => { const a = f < 30 ? .5 : .5 * Math.pow(30 / f, .42), k = 1 - .62 * Math.exp(-Math.pow(Math.log2(Math.max(f, 1) / 3300) / 1.15, 2)); return a * k * (f > 15500 ? Math.max(0, 1 - (f - 15500) / 2500) : 1); };
  function uret(t0) {
    const b = ac.createBuffer(1, N, sr), d = b.getChannelData(0), f0 = hizFn(t0), f1 = hizFn(t0 + N / sr);
    if (f0 < 18000) { let f = f0; const a = duzey(f0), df = (f1 - f0) / N, dc = a * KORT;
      // tıklar perdeye dönünce çekirdek ses incelir; temel frekans kulağa eşit yükseklikte gelsin
      const g = .085 * Math.min(1, Math.max(0, Math.log2(f0 / 500) / 3)) * (f0 > 6000 ? 1 + (f0 - 6000) / 9000 : 1) * Math.min(1, Math.max(0, (18000 - f0) / 2500));
      for (let i = 0; i < N; i++) { const adimF = f / sr; faz += adimF; if (faz >= 1) { faz -= 1; const gec = faz / adimF; // örnek içi kesir
          for (let j = 0; j < UZ; j++) { const t = (j + gec) / sr; kuyruk[i + j] += a * Math.exp(-t / TAU) * Math.sin(6.2831853 * F0 * t); } }
        d[i] = g * Math.sin(6.2831853 * faz) - dc * f; f += df; } }
    for (let i = 0; i < N; i++) d[i] += kuyruk[i]; kuyruk.copyWithin(0, N); kuyruk.fill(0, UZ + 2);
    const s = ac.createBufferSource(); s.buffer = b; s.connect(kapi); s.start(t0);
  }
  function besle() { if (!acik) return; const simdi = ac.currentTime; if (sonraki < simdi) sonraki = simdi + .02; while (sonraki < simdi + .11) { uret(sonraki); sonraki += N / sr; } }
  setInterval(besle, 25);

  const gurultu = (() => { const b = ac.createBuffer(1, sr, sr), d = b.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1; return b; })();
  function vur(t, f, sure, g, suzgec, gurK = .5) {
    const o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .002); a.gain.exponentialRampToValueAtTime(.0001, t + sure); o.connect(a); a.connect(ana); a.connect(oda); o.start(t); o.stop(t + sure + .05);
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), c = ac.createGain(); s.buffer = gurultu; q.type = 'bandpass'; q.frequency.value = suzgec; q.Q.value = 1.1; c.gain.setValueAtTime(g * gurK, t); c.gain.exponentialRampToValueAtTime(.0001, t + .045); s.connect(q); q.connect(c); c.connect(ana); c.connect(oda); s.start(t, Math.random() * .5, .1);
  }
  let sessiz = false;
  return {
    ac, uyandir: () => ac.resume && ac.resume(),
    hiz(fn) { hizFn = fn; }, // ses saatindeki an -> saniyede hamle
    sira(v) { if (v === acik) return; acik = v; const s = ac.currentTime; kapi.gain.cancelScheduledValues(s); kapi.gain.setTargetAtTime(v ? .8 : 0, s, v ? .012 : .008); if (v) { sonraki = s + .015; kuyruk.fill(0); besle(); } },
    tas(kim, gece) { const s = ac.currentTime; kim ? vur(s, 96, .32, .55, 900) : vur(s, 190, .2, .5, 1700); },
    dort(kim) { const s = ac.currentTime, k = kim ? [147, 131, 117, 98] : [220, 277, 330, 440]; k.forEach((f, i) => vur(s + .18 + i * .13, f, .55, .32, f * 5, .2)); },
    dev() { const s = ac.currentTime; vur(s, 41, 3.2, 1, 220, .9); vur(s + .012, 58, 1.8, .6, 500, .6); },
    gece(v) { odaK.gain.setTargetAtTime(v ? .5 : .06, ac.currentTime, 1.2); },
    sustur(v) { sessiz = v; ana.gain.setTargetAtTime(v ? 0 : .9, ac.currentTime, .02); }, sessizMi: () => sessiz
  };
}
