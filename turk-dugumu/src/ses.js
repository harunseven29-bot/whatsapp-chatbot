// Ses: hiçbir kayıt yok, hepsi tarayıcıda üretilir. Perdeler 53 komalık sisteme göre.
const SesKur=(ctx,cikis)=>{
  const SR=ctx.sampleRate, rnd=(()=>{let s=20231029;return()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return(s>>>0)/4294967296}})();
  const ana=ctx.createGain(); ana.gain.value=.9; const sik=ctx.createDynamicsCompressor(); sik.threshold.value=-16; sik.ratio.value=3.2; sik.attack.value=.006; sik.release.value=.22; const sinir=ctx.createWaveShaper(); { const c=new Float32Array(2049); for(let i=0;i<2049;i++){const x=(i/1024-1)*2;c[i]=Math.tanh(x*1.05)*.93} sinir.curve=c; } const on=ctx.createGain(); on.gain.value=.5; ana.connect(sik); sik.connect(on); on.connect(sinir); sinir.connect(cikis);
  const yanki=ctx.createConvolver(); { const n=Math.floor(SR*2.6),b=ctx.createBuffer(2,n,SR); for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/n;lp+=((rnd()*2-1)-lp)*(.55-.42*t);d[i]=lp*(1-t)**2.6*(i<SR*.012?i/(SR*.012):1)}} yanki.buffer=b; }
  const yg=ctx.createGain(); yg.gain.value=.55; yanki.connect(yg); yg.connect(ana);
  const kanal=(g,y)=>{const a=ctx.createGain();a.gain.value=g;a.connect(ana);const s=ctx.createGain();s.gain.value=y;a.connect(s);s.connect(yanki);return a};
  const K={saz:kanal(1.45,.42),ney:kanal(.46,.80),vurma:kanal(.62,.22),is:kanal(.50,.16),hava:kanal(1,.12),dem:kanal(.34,.4)};
  const gur=(()=>{const n=SR*4,b=ctx.createBuffer(1,n,SR),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=rnd()*2-1;return b})();
  // makamlar (koma)
  const MK={husey:[0,8,13,22,31,39,44],ussak:[0,7,13,22,31,35,44],hicaz:[0,5,17,22,31,35,44],rast:[0,9,17,22,31,40,48],bozkir:[0,13,22,31,44],nihav:[0,9,13,22,31,35,44]};
  const D3=146.83; const hz=(m,d,kok=D3)=>{const s=MK[m],n=s.length;return kok*2**((s[((d%n)+n)%n]+53*Math.floor(d/n))/53)};
  // bağlama: Karplus-Strong tel, üç tel hafif akortsuz
  const telB=new Map(); const tel=(f,par=.5)=>{par=Math.round(par*6)/6;const k=f.toFixed(1)+par; if(telB.has(k))return telB.get(k); const sn=2.4,n=Math.floor(SR*sn),b=ctx.createBuffer(1,n,SR),o=b.getChannelData(0);
    for(const[det,g]of[[1,.5],[1.0021,.32],[.9984,.28]]){const P=SR/(f*det)-.5,N=Math.floor(P),fr=P-N,ln=new Float32Array(N+2);let lp=0;for(let i=0;i<N+1;i++){const w=rnd()*2-1;lp+=(w-lp)*(.35+.6*par);ln[i]=lp*(i<N*.14||i>N*.5?1:.55)}let p=0,prev=0;const dec=.9965**(110/f)*.9992;for(let i=0;i<n;i++){const a=ln[p],b2=ln[(p+1)%(N+1)],v=a*(1-fr)+b2*fr;const y=(v*.55+prev*.45)*dec;prev=v;o[i]+=v*g;ln[p]=y;p=(p+1)%(N+1)}}
    let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,Math.abs(o[i]));for(let i=0;i<n;i++)o[i]*=.8/mx*Math.min(1,(n-i)/(SR*.2)); telB.set(k,b);return b};
  const govde=ctx.createBiquadFilter();govde.type='peaking';govde.frequency.value=330;govde.Q.value=1.1;govde.gain.value=5;const tiz=ctx.createBiquadFilter();tiz.type='highshelf';tiz.frequency.value=2700;tiz.gain.value=-8;govde.connect(tiz);tiz.connect(K.saz);
  const saz=(t,f,v=.6,sus=2)=>{const s=ctx.createBufferSource();s.buffer=tel(f,.35+.4*v);const g=ctx.createGain();g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+sus,.12);s.connect(g);g.connect(govde);s.start(t);s.stop(t+Math.min(2.4,sus+.7));};
  const zarf=(g,t,a,h,r,v)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,h));g.gain.setTargetAtTime(0,t+Math.max(a,h),r)};
  const ses=(t,dur,tip,f,hedef)=>{const o=ctx.createOscillator();o.type=tip;o.frequency.setValueAtTime(f,t);o.connect(hedef);o.start(t);o.stop(t+dur);return o};
  const gurultu=(t,dur,tip,f,q,v,hedef,a=.002,r=.03)=>{const s=ctx.createBufferSource();s.buffer=gur;s.loop=true;const b=ctx.createBiquadFilter();b.type=tip;b.frequency.value=f;b.Q.value=q;const g=ctx.createGain();zarf(g,t,a,dur,r,v);s.connect(b);b.connect(g);g.connect(hedef);s.start(t,rnd()*3);s.stop(t+dur+r*7);return{b,g,s}};
  let neyF=0; const ney=(t,f,dur,v=.5)=>{ const g=ctx.createGain();zarf(g,t,Math.min(.16,dur*.3),dur*.88,.09,v);g.connect(K.ney); const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=4.7+rnd()*.5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.0065,t+Math.min(dur*.8,.9));lfo.connect(lg);lfo.start(t);lfo.stop(t+dur+.6);
    for(const[k,a]of[[1,.62],[2,.30],[3,.13],[4,.05],[5,.025]]){const o=ctx.createOscillator(),q=ctx.createGain();q.gain.value=a;o.frequency.setValueAtTime((neyF&&Math.abs(Math.log2(neyF/f))<.5?neyF:f*.975)*k,t);o.frequency.exponentialRampToValueAtTime(f*k,t+.085);lg.connect(o.frequency);o.connect(q);q.connect(g);o.start(t);o.stop(t+dur+.6)}
    gurultu(t,dur*.85,'bandpass',f*2,2.2,v*.20,K.ney,.05,.08); gurultu(t,.07,'bandpass',f*3.1,1.5,v*.32,K.ney,.01,.04); neyF=f; };
  const davul=(t,v=.8,f=62)=>{const g=ctx.createGain();zarf(g,t,.003,.05,.16,v);g.connect(K.vurma);const o=ses(t,1,'sine',f*2.1,g);o.frequency.exponentialRampToValueAtTime(f,t+.09);const g2=ctx.createGain();zarf(g2,t,.002,.02,.06,v*.35);g2.connect(K.vurma);ses(t,.5,'triangle',f*2.9,g2);gurultu(t,.012,'lowpass',900,.7,v*.5,K.vurma,.001,.02)};
  const cubuk=(t,v=.4)=>{gurultu(t,.008,'bandpass',2100,1.1,v*.9,K.vurma,.001,.022);gurultu(t,.004,'highpass',4200,.7,v*.25,K.vurma,.001,.012)};
  const bendir=(t,v=.5)=>{const g=ctx.createGain();zarf(g,t,.004,.04,.13,v);g.connect(K.vurma);const o=ses(t,.9,'sine',128,g);o.frequency.exponentialRampToValueAtTime(86,t+.07);gurultu(t,.10,'bandpass',620,.8,v*.16,K.vurma,.004,.07)};
  const kirkit=(t,v=.7)=>{const g=ctx.createGain();zarf(g,t,.001,.012,.045,v*.8);g.connect(K.is);const o=ses(t,.4,'sine',190,g);o.frequency.exponentialRampToValueAtTime(92,t+.05);gurultu(t,.006,'bandpass',1500,1.4,v*.9,K.is,.001,.018);for(const f of[2380,3310,4470]){const q=ctx.createGain();zarf(q,t,.001,.004,.03,v*.055);q.connect(K.is);ses(t,.3,'sine',f*(1+rnd()*.01),q)}};
  const ilmek=(t,v=.2)=>gurultu(t,.004,'bandpass',2600+rnd()*2200,2.4,v,K.is,.001,.009);
  const cekme=t=>{const n=gurultu(t,.42,'bandpass',500,1.6,.5,K.is,.08,.06);n.b.frequency.setValueAtTime(420,t);n.b.frequency.exponentialRampToValueAtTime(2300,t+.45);kirkit(t+.62,1);saz(t+.62,D3/2,.7,2.2);saz(t+.64,D3,.5,2.2)};
  const tas=(t,v=.12,f=2900)=>{for(const[k,a,d]of[[1,1,.28],[2.76,.5,.12],[5.4,.22,.06]]){const g=ctx.createGain();zarf(g,t,.001,.002,d,v*a);g.connect(K.hava);ses(t,d*7,'sine',f*k,g)}};
  const duduk=t=>{for(const[f,v]of[[98,.10],[98.7,.08],[146.8,.07],[196,.03]]){const g=ctx.createGain(),b=ctx.createBiquadFilter();b.type='lowpass';b.frequency.value=520;zarf(g,t,.22,1.7,.22,v);b.connect(g);g.connect(K.hava);ses(t,3.4,'sawtooth',f,b)}};
  const marti=(t,v=.05)=>{let u=t;const n=2+Math.floor(rnd()*3);for(let i=0;i<n;i++){const g=ctx.createGain();zarf(g,u,.03,.13,.05,v*(1-.15*i));const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=1900;b.Q.value=1.2;b.connect(g);g.connect(K.hava);const o=ses(u,.5,'sawtooth',980,b);o.frequency.linearRampToValueAtTime(1420,u+.05);o.frequency.exponentialRampToValueAtTime(860,u+.24);u+=.26+rnd()*.08}};
  const nal=(t,v)=>{gurultu(t,.010,'bandpass',780,1.8,v,K.vurma,.001,.03);const g=ctx.createGain();zarf(g,t,.001,.01,.04,v*.5);g.connect(K.vurma);const o=ses(t,.3,'sine',150,g);o.frequency.exponentialRampToValueAtTime(75,t+.05)};
  const kagni=(t,d,v=.05)=>{const g=ctx.createGain(),b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=900;b.Q.value=3.5;zarf(g,t,d*.3,d*.75,.1,v);b.connect(g);g.connect(K.hava);const o=ses(t,d+.7,'sawtooth',300,b);const f0=290+rnd()*60;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*1.32,t+d*.55);o.frequency.linearRampToValueAtTime(f0*1.12,t+d);const l=ses(t,d+.7,'triangle',21,(()=>{const q=ctx.createGain();q.gain.value=26;q.connect(o.frequency);return q})())};
  const citir=(t,v=.12)=>gurultu(t,.002+rnd()*.004,'bandpass',900+rnd()*3000,3,v,K.hava,.0005,.006);
  // sürekli yataklar: rüzgâr, deniz, su, dem
  const yatak=(tip,f,q)=>{const s=ctx.createBufferSource();s.buffer=gur;s.loop=true;const b=ctx.createBiquadFilter();b.type=tip;b.frequency.value=f;b.Q.value=q;const g=ctx.createGain();g.gain.value=0;const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=.09+rnd()*.05;lg.gain.value=f*.38;l.connect(lg);lg.connect(b.frequency);const am=ctx.createGain();am.gain.value=.7;const l2=ctx.createOscillator(),l2g=ctx.createGain();l2.frequency.value=.13+rnd()*.04;l2g.gain.value=.3;l2.connect(l2g);l2g.connect(am.gain);s.connect(b);b.connect(am);am.connect(g);g.connect(K.hava);s.start();l.start();l2.start();return g};
  const Y={ruzgar:yatak('bandpass',430,1.3),deniz:yatak('lowpass',620,.4),su:yatak('bandpass',1700,.7)};
  { const g=ctx.createGain();g.gain.value=0;g.connect(K.dem);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.connect(g);for(const[f,a]of[[D3/2,.5],[D3/2*1.003,.35],[D3/4,.5],[D3/2*2**(31/53),.16]]){const o=ctx.createOscillator(),q=ctx.createGain();o.type='sawtooth';o.frequency.value=f;q.gain.value=a*.4;o.connect(q);q.connect(lp);o.start()} Y.dem=g;
    // gırtlak: aynı demin üstünde gezen doğuşkan
    const g2=ctx.createGain();g2.gain.value=0;g2.connect(K.dem);const src=ctx.createOscillator();src.type='sawtooth';src.frequency.value=D3/2;const b1=ctx.createBiquadFilter();b1.type='bandpass';b1.Q.value=26;b1.frequency.value=D3/2*8;const bg=ctx.createGain();bg.gain.value=3.2;src.connect(b1);b1.connect(bg);bg.connect(g2);src.start();Y.girtlak=g2;Y.dog=b1; }
  const yatakSet=(o,t,s=1.4)=>{for(const k of['ruzgar','deniz','su','dem','girtlak'])Y[k].gain.setTargetAtTime(o[k]||0,t,s)};
  // ezgiler: [derece, süre(sekizlik)] ; null = sus
  const E={
   ag:[[0,4],[4,2],[3,2],[4,4],[null,4],[3,2],[2,1],[1,1],[2,4],[null,4],[1,2],[2,2],[1,1],[0,7],[null,6]],
   at:[[0,1],[0,1],[2,1],[3,2],[2,1],[0,1],[0,1],[1,1],[2,3],[3,1],[3,1],[4,1],[5,2],[4,1],[3,1],[2,1],[1,1],[0,3]],
   hu:[[4,6],[5,2],[4,4],[3,2],[4,2],[2,6],[null,2],[3,3],[2,1],[1,4],[2,2],[1,2],[0,8],[null,4]],
   yu:[[0,2],[2,2],[3,2],[4,4],[3,2],[4,2],[5,2],[4,4],[null,2],[3,2],[2,2],[3,2],[2,2],[1,4],[0,6],[null,4]],
   la:[[4,2],[4,1],[5,1],[4,1],[3,1],[2,2],[3,2],[2,1],[1,1],[2,4],[1,2],[1,1],[2,1],[3,1],[2,1],[1,2],[0,2],[1,1],[-1,1],[0,4]],
   me:[[0,2],[0,2],[2,2],[3,2],[4,4],[4,2],[3,2],[4,2],[5,2],[4,2],[3,2],[2,6],[null,2],[3,2],[3,2],[2,2],[1,2],[2,4],[1,2],[0,2],[1,2],[2,2],[1,2],[-1,2],[0,6],[null,2]],
   cu:[[4,3],[4,1],[5,2],[6,2],[7,6],[6,2],[5,2],[6,1],[5,1],[4,2],[5,2],[4,6],[null,2],[3,3],[3,1],[4,2],[5,2],[4,2],[3,2],[2,2],[4,2],[3,2],[2,2],[1,2],[2,2],[0,6],[null,2]],
   do:[[4,2],[4,1],[3,1],[2,2],[3,3],[2,2],[3,1],[2,1],[1,2],[2,3],[1,2],[2,1],[3,1],[4,2],[3,2],[2,1],[2,2],[1,1],[2,1],[1,2],[0,3]],
   gu:[[4,3],[5,1],[4,2],[3,2],[4,8],[3,2],[4,1],[3,1],[2,4],[null,2],[2,3],[3,1],[2,2],[1,2],[2,4],[1,1],[2,1],[1,1],[0,9],[null,4]],
  };
  // bölüm: tempo (sekizlik/dk), makam, çalgı, ezgi, ölçü (sekizlik), vuruş kalıbı, yataklar
  const V={ gallop:n=>[[0,'n',.34],[2,'n',.16],[3,'n',.24]], semah:n=>[[0,'b',.5],[3,'b',.16],[4,'b',.34],[6,'b',.2]], mehter:n=>n%2?[[0,'d',.8],[2,'c',.3],[4,'d',.55],[5,'c',.22],[6,'c',.3]]:[[0,'d',.9],[4,'d',.6],[6,'c',.34],[7,'c',.2]],
    aksak:n=>[[0,'b',.42],[2,'c',.12],[4,'b',.3],[6,'b',.34],[7,'c',.1],[8,'c',.16]], curcuna:n=>[[0,'b',.36],[2,'c',.1],[3,'c',.1],[5,'b',.3],[7,'c',.12],[8,'c',.09]], saman:n=>[[0,'d',.42],[8,'d',.28]], kalp:n=>[[0,'d',.30],[1.6,'d',.18]], sefer:n=>[[0,'d',.55],[2,'c',.14],[3,'c',.1],[4,'d',.4],[6,'c',.18],[7,'c',.12]], bayrak:n=>[[0,'d',.95],[2,'c',.3],[3,'c',.2],[4,'d',.7],[6,'c',.34],[7,'c',.26]] };
  const B={
   giris:{bpm:150,m:'husey',c:'saz',e:'ag',o:8,y:{dem:.16}}, elibelinde:{bpm:150,m:'husey',c:'saz',e:'ag',o:8,y:{dem:.18}},
   bozkir:{bpm:392,m:'bozkir',c:'saz',e:'at',o:6,v:V.gallop,kok:D3,tel:1,y:{dem:.34,girtlak:.16,ruzgar:.10}}, orhun:{bpm:128,m:'bozkir',c:'ney',e:'hu',o:16,v:V.saman,y:{dem:.42,girtlak:.34,ruzgar:.22},kok:D3*2,sey:1},
   selcuk:{bpm:138,m:'husey',c:'ney',e:'hu',o:8,v:V.semah,y:{dem:.26},kok:D3*2}, yunus:{bpm:150,m:'ussak',c:'iki',e:'yu',o:8,y:{dem:.22}},
   iznik:{bpm:300,m:'hicaz',c:'saz',e:'la',o:10,v:V.curcuna,tel:1,y:{dem:.12}}, istanbul:{bpm:176,m:'hicaz',c:'iki',e:'me',o:8,v:V.mehter,y:{dem:.22,deniz:.10},tel:1},
   canakkale:{bpm:66,m:'nihav',c:'yok',o:8,v:V.kalp,y:{ruzgar:.26}}, kagni:{bpm:116,m:'ussak',c:'saz',e:'gu',o:8,y:{ruzgar:.24,dem:.10},ek:'kagni'},
   kocatepe:{bpm:184,m:'nihav',c:'yok',o:8,v:V.sefer,y:{dem:.55,ruzgar:.10}}, bayrak:{bpm:208,m:'rast',c:'iki',e:'cu',o:8,v:V.bayrak,tel:1,y:{dem:.30}},
   vapur:{bpm:330,m:'rast',c:'saz',e:'do',o:9,v:V.aksak,tel:1,y:{deniz:.24},ek:'vapur'}, cay:{bpm:318,m:'rast',c:'saz',e:'do',o:9,v:V.aksak,tel:1,y:{},ek:'cay'},
   esik:{bpm:236,m:'rast',c:'saz',e:'do',o:9,y:{dem:.06},ek:'soba'}, su:{bpm:132,m:'ussak',c:'ney',e:'gu',o:8,y:{dem:.18,su:.05},kok:D3*2}, soz:{bpm:150,m:'ussak',c:'saz',e:'yu',o:8,tel:1,y:{dem:.12}},
   son:{bpm:138,m:'husey',c:'saz',e:'ag',o:8,y:{dem:.16}}, ucus:{bpm:212,m:'rast',c:'iki',e:'cu',o:8,v:V.bayrak,tel:1,y:{dem:.42}}, bitti:{bpm:150,m:'ussak',c:'iki',e:'yu',o:8,tel:1,y:{dem:.2}}
  };
  let S=B.giris, ad='giris', bek=null, tO=0, olcu=0, eT=0, eI=0, girT=0;
  const gec=(k,t)=>{ad=k;S=B[k];yatakSet(S.y||{},t,k==='canakkale'?.35:1.2);eI=0;eT=t;olcu=0;tO=t;girT=t;if(k==='vapur')duduk(t+.4);if(k==='bayrak'||k==='ucus'){davul(t,1,48);saz(t,D3/2,.9,2.4)} };
  const adim=(simdi,ufuk)=>{ // [simdi, ufuk) aralığını planla
    if(!tO){tO=eT=simdi+.05;yatakSet(S.y||{},simdi,1.2)}
    if(bek){const k=bek;bek=null;gec(k,simdi+.06)}
    const u=60/S.bpm; if(tO<simdi-.25)tO=simdi+.02; if(eT<simdi-.25)eT=simdi+.02; // sekme takıldıysa birikeni yığma
    while(tO<ufuk){ const t=Math.max(tO,simdi); let hiz=1; if(ad==='kocatepe')hiz=Math.min(1.35,.5+(t-girT)*.045);
      if(S.v)for(const[k,a,v]of S.v(olcu)){const q=t+k*u*(ad==='canakkale'?1+Math.min(1.4,(t-girT)*.03):1)+rnd()*.006;const w=v*(ad==='kocatepe'?hiz:1)*(ad==='canakkale'?Math.max(.12,1-(t-girT)*.035):1);a==='d'?davul(q,w,ad==='canakkale'?46:60):a==='c'?cubuk(q,w):a==='b'?bendir(q,w):nal(q,w)}
      if(S.tel){const f=(S.kok||D3)>D3?D3:D3; for(const k of S.o===9?[0,2,4,6]:S.o===6?[0,3]:S.o===10?[0,5]:[0,4]){saz(t+k*u,f/2,.26,.7);if(k)saz(t+k*u+.012,f/2*2**(31/53),.13,.5)}}
      if(S.ek==='kagni'){kagni(t+.2,1.5+rnd()*.7,.045);if(olcu%2)kagni(t+2.2,1.1,.03)} if(S.ek==='vapur'&&rnd()<.4)marti(t+rnd()*1.2,.045); if(S.ek==='cay'&&olcu%2===0){for(let i=0;i<4;i++)tas(t+i*u*1.5+rnd()*.02,.05-.006*i,2700+rnd()*260)} if(S.ek==='soba')for(let i=0;i<5;i++)citir(t+rnd()*S.o*u,.05+rnd()*.12);
      tO+=S.o*u*(ad==='canakkale'?1+Math.min(1.4,(t-girT)*.03):1); olcu++; }
    while(eT<ufuk&&S.c!=='yok'){ const L=E[S.e],[d,n]=L[eI%L.length],t=Math.max(eT,simdi),dur=n*u,k=S.kok||D3; if(d!==null){const f=hz(S.m,d,k);const v=.5+.12*rnd()+(eI%L.length===0?.08:0);
        if(S.c==='saz'||S.c==='iki'){saz(t,f,v*(S.c==='iki'?.8:1),Math.max(.35,dur*1.05)); if(dur>.5&&rnd()<.5&&S.c==='saz')saz(t+dur*.5,f,v*.42,dur*.5); if(rnd()<.16&&dur>.24)saz(t-.0,hz(S.m,d+1,k),v*.22,.05)}
        if(S.c==='ney')ney(t,f,dur*.98,.46); if(S.c==='iki')ney(t,f*2,dur*.97,.26); }
      eT+=dur;eI++; }
    if(S.c==='yok'){eT=Math.max(eT,ufuk); if(ad==='canakkale'&&simdi-girT>5&&!S.o1){S.o1=1;ney(simdi+.1,hz('nihav',4,D3),4.6,.20);ney(simdi+5.2,hz('nihav',3,D3),2.4,.17);ney(simdi+7.8,hz('nihav',0,D3),6,.17)}}
    Y.dog&&Y.dog.frequency.setTargetAtTime(D3/2*[8,9,10,12,10,9,8,6][Math.floor(simdi/1.7)%8],simdi,.09);
  };
  return{ana,K,adim,gec:k=>{if(!B[k])return;if(k!==ad&&k==='canakkale')B.canakkale.o1=0;bek=k===ad?null:k},ad:()=>ad,kirkit,ilmek,cekme,davul,saz,hz,ney,tas,duduk,D3};
};
const Ses=(()=>{ let ctx=null,m=null,cik=null,zam=0,acik=false,istek='giris',sonK=0,birikim=0,ritim=0;
  const kur=()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;try{navigator.audioSession.type='playback'}catch{}ctx=new C();cik=ctx.createGain();cik.gain.value=0;cik.connect(ctx.destination);m=SesKur(ctx,cik);m.gec(istek);return true};
  const don=()=>{if(!acik||ctx.state!=='running')return;m.adim(ctx.currentTime,ctx.currentTime+.32)};
  return{ get acik(){return acik},
    basla(){ if(!ctx&&!kur())return; ctx.resume(); if(acik)return; acik=true; cik.gain.cancelScheduledValues(ctx.currentTime);cik.gain.setTargetAtTime(.95,ctx.currentTime,.25); clearInterval(zam);zam=setInterval(don,90); },
    kapat(){ acik=false; if(ctx){cik.gain.cancelScheduledValues(ctx.currentTime);cik.gain.setTargetAtTime(0,ctx.currentTime,.12);clearInterval(zam);setTimeout(()=>{if(!acik)ctx.suspend()},700)} },
    gizle(g){ if(ctx&&acik){g?ctx.suspend():ctx.resume()} },
    bolum(k){ istek=k; if(m)m.gec(k); },
    ilmek(a,b){ if(!acik||istek==='canakkale')return; const t=ctx.currentTime; birikim+=b-a; if(birikim>1.5&&t-sonK>.055){ m.ilmek(t+.01,.10+Math.random()*.09); if(birikim>16||t-ritim>.62&&birikim>5){ if(t-ritim>.30){m.kirkit(t+.02,.38+Math.random()*.16);ritim=t;birikim=0} } sonK=t; } },
    vur(){ if(!acik)return; const t=ctx.currentTime; if(t-ritim>.09){ritim=t;m.kirkit(t+.005,.62)} },
    uyan(){ if(acik&&ctx&&ctx.state!=='running')ctx.resume() },
    cek(){ if(acik)m.cekme(ctx.currentTime+.75); },
    son(){ if(!acik)return; const t=ctx.currentTime; m.kirkit(t+.05,.9);m.kirkit(t+.42,.8);m.davul(t+.8,.8,52);m.saz(t+.8,m.D3/2,.8,2.4);m.saz(t+.83,m.D3,.7,2.4);m.saz(t+.86,m.hz('husey',4),.55,2.4); this.bolum('bitti'); },
    ucus(){ this.bolum('ucus'); } };
})();
document.addEventListener('visibilitychange',()=>Ses.gizle(document.hidden));
