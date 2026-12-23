{
const $=s=>document.querySelector(s), W=240, H=HALI.H, SR=HALI.rows, PAL=HALI.pal;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t), ease5=t=>t<.5?16*t**5:1-((-2*t+2)**5)/2;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), ix=n=>IXN.indexOf(n);
const IXN=['warp','ivory','camel','madder','maroon','navy','indigo','sky','turq','weld','orange','green','dgreen','walnut','brown','rose','grey','dgrey','flag','white'];
const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sayi=n=>Math.round(n).toLocaleString('tr-TR');

// ---------- bölümler: hangi satırlar görünür, nereye kadar dokunur, arka renk ----------
const BOL={
 giris:{a:0,b:1,w:0,bg:'#4a1216'}, elibelinde:{a:0,b:78,w:59,bg:'#4a1216',gen:128,alt:-90}, bozkir:{a:52,b:314,w:314,bg:'#122546'},
 orhun:{a:340,b:598,w:598,bg:'#23464f'}, selcuk:{a:626,b:862,w:862,bg:'#0d4446'}, yunus:{a:800,b:906,w:896,bg:'#571419',gen:206,alt:740},
 iznik:{a:906,b:1102,w:1102,bg:'#1d3158',gen:222}, istanbul:{a:1106,b:1256,w:1256,bg:'#101a35',gen:204}, canakkale:{a:1284,b:1516,w:1536,bg:'#17110e'},
 kagni:{a:1546,b:1658,w:1658,bg:'#1a2745',gen:198}, kocatepe:{a:1662,b:1808,w:1808,bg:'#5a1c12',gen:200}, bayrak:{a:1812,b:1984,w:1984,bg:'#8a0d14',gen:200,gec:.42,per:1812},
 vapur:{a:2012,b:2124,w:2124,bg:'#17484f',gen:148,per:1984}, cay:{a:2128,b:2240,w:2240,bg:'#3c2314',gen:148}, esik:{a:2244,b:2356,w:2356,bg:'#33251a',gen:186},
 dugun:{a:2360,b:2472,w:2472,bg:'#1c1a3c',gen:148}, su:{a:2476,b:2588,w:2588,bg:'#24382a',gen:176}, soz:{a:2604,b:2754,w:2754,bg:'#4a1216',gen:204}, son:{a:2756,b:2886,w:2782,bg:'#1b1426',gen:220}
};
const secs=[...document.querySelectorAll('main section')].map(el=>({el,k:el.dataset.k,card:el.querySelector('.card'),...BOL[el.dataset.k]}));
for(const s of secs){ s.rgb=hex(s.bg).map(v=>v/255); s.alt??=s.a?s.a-3:-90; if(s.w>60&&s.k!=='son')s.w+=11; } // cephe resmin üstünde dursun

// ---------- halı verisi ----------
const D=new Uint8Array(W*H); let satirIlmek=new Float64Array(H+1), RGN=null; const RW=196, RH=64;
const resim=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
function palete(im){ const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const d=x.getImageData(0,0,c.width,c.height).data,m=new Map(PAL.map((p,i)=>[parseInt(p.slice(1),16),i])),o=new Uint8Array(c.width*c.height);
  const P=PAL.map(hex);
  for(let i=0;i<o.length;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],k=r<<16|g<<8|b;let v=m.get(k);if(v===undefined){let e=1e9;P.forEach((q,j)=>{const u=(q[0]-r)**2+(q[1]-g)**2+(q[2]-b)**2;if(u<e){e=u;v=j}});m.set(k,v)}o[i]=v} return o;} // renk yönetimi ±1 kaydırırsa en yakın palet rengi
function say(){ satirIlmek[0]=0; for(let r=0;r<H;r++){let n=0;for(let x=0;x<W;x++)if(D[r*W+x])n++; satirIlmek[r+1]=satirIlmek[r]+n;} }

// ---------- WebGL ----------
const cv=$('#tezgah'); const gl=/[?&]glsiz/.test(location.search)?null:cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
const prog=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u,ok:gl.getProgramParameter(p,gl.LINK_STATUS)}};
let PH,PI,tex,vaoF,yarn,warp;
function texYukle(y0=0,y1=H){ const n=y1-y0,b=new Uint8Array(W*n*4),P=PAL.map(hex); for(let i=0;i<W*n;i++){const k=D[y0*W+i]; if(k){const c=P[k];b[i*4]=c[0];b[i*4+1]=c[1];b[i*4+2]=c[2];b[i*4+3]=255}}
  gl.bindTexture(gl.TEXTURE_2D,tex); if(y0===0&&n===H)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,b); else gl.texSubImage2D(gl.TEXTURE_2D,0,0,y0,W,n,gl.RGBA,gl.UNSIGNED_BYTE,b); gl.generateMipmap(gl.TEXTURE_2D); }
// iplik gövdesi: eğri boyunca boru
function boru(pts,rad,N,M){ // Catmull-Rom örnekleme
  const P=[];for(let i=0;i<=N;i++){const t=i/N*(pts.length-1),k=Math.min(pts.length-2,Math.floor(t)),f=t-k,p=[pts[Math.max(0,k-1)],pts[k],pts[k+1],pts[Math.min(pts.length-1,k+2)]];P.push([0,1,2].map(a=>{const[q0,q1,q2,q3]=p.map(v=>v[a]);return .5*(2*q1+(q2-q0)*f+(2*q0-5*q1+4*q2-q3)*f*f+(3*q1-q0-3*q2+q3)*f*f*f)}))}
  const out=new Float32Array((N+1)*(M+1)*8);let L=0,n=[0,0,1];const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nor=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  for(let i=0;i<=N;i++){const T=nor(sub(P[Math.min(N,i+1)],P[Math.max(0,i-1)]));if(i)L+=Math.hypot(...sub(P[i],P[i-1]));let d=dot(n,T);n=nor(n.map((v,a)=>v-d*T[a]));const b=cr(T,n);const uc=Math.min(1,Math.min(i,N-i)/2+.55);
    for(let j=0;j<=M;j++){const a=j/M*6.28318,c=Math.cos(a),s=Math.sin(a),o=(i*(M+1)+j)*8;for(let q=0;q<3;q++){const nn=n[q]*c+b[q]*s;out[o+q]=P[i][q]+nn*rad*uc;out[o+3+q]=nn}out[o+6]=L;out[o+7]=a}}
  return{v:out,L};}
const dizin=(N,M)=>{const a=[];for(let i=0;i<N;i++)for(let j=0;j<M;j++){const p=i*(M+1)+j,q=p+M+1;a.push(p,q,p+1,p+1,q,q+1)}return new Uint16Array(a)};
const DUGUM=[[.43,-.95,.50],[.435,-.45,.50],[.45,-.06,.36],[.462,.08,.10],[.42,.16,-.15],[.25,.21,-.2],[.09,.27,-.12],[.045,.32,.03],[.10,.37,.17],[.25,.40,.20],[.5,.415,.205],[.75,.40,.20],[.90,.37,.17],[.955,.32,.03],[.91,.27,-.12],[.75,.21,-.2],[.58,.16,-.15],[.538,.08,.10],[.55,-.06,.36],[.565,-.45,.50],[.57,-.95,.50]];
function dugumEgri(gev){ // gev 1: gevşek, 0: sıkı
  return DUGUM.map((p,i)=>{const t=(i-10)/10,g=gev; const kol=Math.max(0,Math.abs(t)-.72)/.28; return [ .5+(p[0]-.5)*(1+.16*g*(1-kol))+Math.sign(t)*kol*g*.34*(i>10?1.1:.6), p[1]+g*(.34*(1-Math.abs(t))+ (i>10?.16:-.1)*kol) , p[2]*(1+.9*g)+kol*g*.18 ]});}
function meshKur(){
  const vao=(N,M,inst)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);[[0,3,0],[1,3,12],[2,2,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);const id=dizin(N,M);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,id,gl.STATIC_DRAW);
    const nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);[[3,3,0],[4,3,12]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,24,o);gl.vertexAttribDivisor(l,1)});
    return{v,vb,nb,n:id.length,set(d,dyn){gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,d,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)},ins(d){gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);this.c=d.length/6}}};
  const NC=innerWidth<innerHeight?17:42; yarn={hero:vao(150,14),kom:vao(28,6),L:1}; const cx=120;
  const al=[.47,.12,.085]; yarn.hero.ins([cx,0,0,...al]);
  yarn.komL=0; { const b=boru(DUGUM,.098,28,6); yarn.kom.set(b.v); }
  const k=[]; const T=PAL.map(hex); for(let r=0;r<24;r++)for(let c=-NC;c<NC;c++){ if(r===0&&c===0)continue; const q=T[D[r*W+cx+c]].map(v=>v/255*.92*(1+.16*(Math.sin(c*12.9+r*78.2)*43758.5%1))); k.push([Math.hypot(c,r*2.1),cx+c,r,0,...q]); }
  k.sort((a,b)=>a[0]-b[0]); yarn.kom.d=k.map(a=>a[0]); yarn.kom.ins(k.flatMap(a=>a.slice(1)));
  const cz=[];for(let i=0;i<=40;i++)cz.push([0,-10+i*1.1,0]); warp={d:vao(80,8),a:vao(NC*6,8)}; warp.d.set(boru(cz,.092,80,8).v); const wi=[];for(let c=-NC;c<NC;c++)for(const f of[.25,.75])wi.push(cx+c+f,0,0,.80,.74,.61); warp.d.ins(wi);
  const at=[];for(let i=0;i<=NC*4+2;i++)at.push([-NC-.25+i*.5,0,(i%2?1:-1)*.13]); warp.a.set(boru(at,.075,NC*6,8).v); warp.a.ins([]); const ai=[];for(let r=0;r<9;r++)ai.push(cx+(r%2?.5:0),-.13-r*.155,0,...[.86,.79,.66].map(v=>v*(r%4===3?.62:.9))); warp.a0=ai.length/6; for(let r=0;r<24;r++)for(let j=0;j<2;j++)ai.push(cx+((r+j)%2?.5:0),r+(j?.90:.63),-.02,...[.80,.70,.55].map(v=>v*(.92+.1*((r*7+j*3)%5)/5))); warp.a.ins(ai);
}
function meshCiz(cam,st,per,bg){ // st:{bag,gev,kom,dis}
  gl.useProgram(PI.p);const u=PI.u;gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform2f(u.uC,cam.cx,cam.cy);gl.uniform2f(u.uRes,cv.width,cv.height);gl.uniform1f(u.uF,cam.f);gl.uniform1f(u.uT,cam.T);gl.uniform3f(u.uE,cam.x,cam.y,cam.z);gl.uniform1f(u.uDis,st.dis);gl.uniform4f(u.uPer,...per);gl.uniform3f(u.uBg,...bg);
  gl.uniform1f(u.uKal,0);gl.uniform1f(u.uGrow,1e3);gl.uniform1f(u.uTw,9);
  for(const w of[warp.d,warp.a]){gl.bindVertexArray(w.v);gl.drawElementsInstanced(gl.TRIANGLES,w.n,gl.UNSIGNED_SHORT,0,w===warp.a?warp.a0+2*Math.min(24,Math.floor(Math.max(0,st.kom-6)/2.1)):w.c)}
  gl.uniform1f(u.uTw,7);gl.uniform1f(u.uKal,.2*ease(clamp((st.g-.36)/.26)));
  if(st.kom>0){let n=yarn.kom.d.findIndex(d=>d>st.kom);if(n<0)n=yarn.kom.c;gl.bindVertexArray(yarn.kom.v);gl.drawElementsInstanced(gl.TRIANGLES,yarn.kom.n,gl.UNSIGNED_SHORT,0,n)}
  const key=st.gev.toFixed(3);if(yarn.key!==key){const b=boru(dugumEgri(st.gev),.1,150,14);yarn.hero.set(b.v,true);yarn.L=b.L;yarn.key=key}
  gl.uniform1f(u.uGrow,yarn.L*st.bag);gl.bindVertexArray(yarn.hero.v);gl.drawElementsInstanced(gl.TRIANGLES,yarn.hero.n,gl.UNSIGNED_SHORT,0,1);
  gl.disable(gl.DEPTH_TEST);
}
function haliCiz(c,o){ const u=PH.u;gl.useProgram(PH.p);gl.bindVertexArray(vaoF);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(u.uTex,0);
  gl.uniform2f(u.uC,c.cx,c.cy);gl.uniform1f(u.uF,c.f);gl.uniform3f(u.uE,c.x,c.y,c.z);gl.uniform1f(u.uT,c.T);gl.uniform1f(u.uW,o.w);gl.uniform1f(u.uH,H);gl.uniform1f(u.uCut,o.cut||0);gl.uniform1f(u.uTime,o.time||0);gl.uniform3f(u.uBg,...o.bg);gl.uniform2f(u.uRes,cv.width,cv.height);gl.uniform2f(u.uScr,o.s0||0,o.s1||0);gl.uniform2f(u.uYan,...(o.yan||[0,0]));gl.uniform2f(u.uSheen,o.sx||0,o.sy||0);gl.uniform1f(u.uGlow,o.glow||0);gl.uniform1f(u.uSabah,o.sabah||0);gl.uniform1f(u.uDis,o.dis??1);gl.uniform1f(u.uAlt,o.alt??-1e4);gl.uniform2f(u.uEl,o.elx||0,o.elg||0);gl.uniform2f(u.uKes,...(o.kes||[0,0]));gl.uniform1f(u.uAs,o.as??1);gl.drawArrays(gl.TRIANGLES,0,3); }

// ---------- yerleşim ----------
const GENIS=matchMedia('(min-aspect-ratio:1/1) and (min-width:760px)'); let vw=1,vh=1,dpr=1,genis=false,taban=0,tabanW=0,konum=null;
let kalite=1,ort=16,dustu=0,kilit=false,dene=null;
function olc(){
  if(!gl)return; let yeni=false; const yh=innerHeight; vw=document.documentElement.clientWidth;
  if(vw!==tabanW||Math.abs(yh-taban)>taban*.18){tabanW=vw;taban=yh;yeni=true;document.documentElement.style.setProperty('--h',yh+'px')}
  vh=yh;cv.style.height=vh+'px';dpr=Math.min(devicePixelRatio||1,vw*vh>1.6e6?1.5:2.2)*kalite;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);gl.viewport(0,0,cv.width,cv.height);
  genis=GENIS.matches;
  for(const s of secs){ s.ch=s.card.offsetHeight; if(genis)s.card.style.top='';else s.card.style.top=Math.max(vh*.30,vh-s.ch-Math.max(18,vh*.026))+'px'; }
  for(const s of secs){ s.t=s.el.offsetTop; s.h=s.el.offsetHeight; s.pb=parseFloat(getComputedStyle(s.el).paddingBottom)||0; s.x=genis?0:parseFloat(s.card.style.top); kadraj(s); }
  if(yeni&&konum&&modu==='kaydir'){ const s=secs[konum[0]],y=s.t+konum[1]*s.h; if(Math.abs(y-scrollY)>2){scrollTo(0,y);sy=scrollY} } // döndürünce aynı sahnede kal
  if(yeni){sonV=null;yumus=null} if(isim)olcSon(); kir=true;
}
function kadraj(s){ // bölümün çerçevesi (css piksel)
  const rows=s.b-s.a; let ust=genis?18:54, pay=genis||/giris|son/.test(s.k)?0:Math.min(62,vh*.075)*(s.per?1:.6), alt=genis?vh-18:s.x-40-pay, gx=genis?mix(Math.max(vw*.055+Math.min(vw*.36,480),vw*.44),vw,.5):vw/2, gw=genis?2*(vw-gx)-20:vw;
  const yer=Math.max(120,alt-ust);
  if(s.k==='giris'){ s.z=Math.min(gw*.62,yer*.56,genis?430:300); s.r=.02; s.cy=mix(ust,alt,.5); s.cx=gx; s.scr=genis?null:alt; return; }
  s.z=Math.min(gw/(genis?244:s.gen||240),yer/(rows+(genis?6:2))); s.r=(s.a+s.b)/2; s.cx=gx; s.cy=ust+yer/2; s.scr=genis?null:alt;
  if(!genis&&rows*s.z<yer*.86&&s.k!=='son'){ const bos=yer-rows*s.z; s.cy=ust+Math.min(bos,Math.max(bos*.42,64*s.z))+rows*s.z/2; } 
  if(pay)s.scr=(s.per?Math.min(alt,s.cy+(s.r-s.per)*s.z):alt)+pay; // perde panonun altında başlar, son sırayı yemez
}

// ---------- durum ----------
const haneYaz=(e,t)=>{const g=[...t]; if(e.childNodes.length!==g.length||!/\d/.test(t))e.replaceChildren(...(/\d/.test(t)?g.map(c=>{const s=document.createElement('span');if(/\d/.test(c))s.className='hane';s.textContent=c;return s}):[t])); else g.forEach((c,i)=>{const s=e.childNodes[i];if(s.textContent!==c){s.textContent=c;s.className=/\d/.test(c)?'hane':''}})}; // rakamlar eşit yer kaplasın, sayaç titremesin
let birak=false, tutuk=false, kir=true, cizdi=false, elx=120, elg=0, sonV=null, yumus=null, canli=0, sy=scrollY, dokunan=0, hedefW=0, son=0, isim=null, modu='kaydir', ucT=0, bag=.0, bagHedef=null, t0=performance.now(), fare=[0,0], ff=[0,0], sayacN=-1, aktif=null, giris0=0;
function kaydirma(dt){
  const Y=scrollY; if(sakin||Math.abs(Y-sy)>vh*6)sy=Y; else sy+=(Y-sy)*(1-Math.exp(-dt*8)); if(Math.abs(Y-sy)<.3)sy=Y;
  // etkin geçiş
  let i=0; for(let j=1;j<secs.length;j++) if(sy>secs[j].t-vh*.95) i=j;
  const s=secs[i],p=secs[Math.max(0,i-1)]; const A=s.t-vh*.95,B=s.t-vh*(genis?.12:.30); const u=i?ease(clamp((sy-A)/(B-A))):1;
  const wu=i?clamp((sy-A)/(vh*(s.w-p.w>120?1.12:.85))):1;
  if(cv.width===Math.round(vw*dpr)&&innerHeight===vh)konum=[i,(sy-s.t)/s.h];
  const v={alt:mix(p.alt,s.alt,u),r:mix(p.r,s.r,u),z:Math.exp(mix(Math.log(p.z),Math.log(s.z),u)),cx:mix(p.cx,s.cx,u),cy:mix(p.cy,s.cy,u),bg:s.rgb.map((c,k)=>mix(p.rgb[k],c,u)),scr:s.scr==null?null:mix(p.scr,s.scr,u)};
  let w=mix(p.w,s.w,wu);
  for(const q of s===p?[s]:[p,s])if(q.gec){ // bayrak: önce kırmızı ekranı doldurur, sonra geri çekilip bütünü görünür, yazı en son gelir
    const g=clamp((sy-(q.t-vh*.12))/(vh*.5)), pay=q===s?u:1-u; if(!genis){const e1=pay*(1-ease(g));v.z*=1+2*e1;v.r+=38*e1;v.cx-=55*v.z*e1;}
    if(v.scr!=null){const k=q===s?ease(clamp((sy-(q.t+vh*q.gec))/(vh*.2))):1; v.scr=mix(v.scr,vh+90,(q===s?u:0)*(1-k));} }
  if(!genis&&s.k==='esik'){const e=u*(1-ease(clamp((sy-(s.t-vh*.42))/(vh*.5))));v.z*=1+.5*e;v.r-=22*e;v.cy+=.06*vh*e;} // ayakkabılardan bütüne
  if(!genis)for(const [q,ag] of s===p?[[s,1]]:[[p,1-u],[s,u]])if(/^(vapur|cay|dugun)$/.test(q.k)){const t=ease(clamp((sy-(q.t-vh*.45))/(vh*.75))),y=q.k==='cay'?-1:1;v.cx+=(120-mix(120-22*y,120+22*y,t))*v.z*ag} // kamera panonun bir ucundan öbürüne yürür
  v.i=i;v.u=u;v.w=w;v.s=s; 
  const kk=u>.5?s:p; if(aktif!==kk.k){aktif=kk.k;Ses.bolum(aktif)}
  // giriş: düğüm → halı
  v.mesh=null; const G=secs[0]; const g=clamp(sy/(secs[1].t-vh*.95+vh*.62));
  if(g<1&&i<=1){ const e=secs[1], uz=Math.exp(mix(Math.log(G.z),Math.log(Math.max(e.z,.1)),ease(clamp((g-.34)/.66)))); const q=ease(clamp((g-.34)/.66));
    v.z=uz; v.r=mix(G.r,e.r,q**1.6); v.cx=mix(G.cx,e.cx,q); v.cy=mix(G.cy,e.cy,q); v.bg=G.rgb; if(G.scr!=null)v.scr=Math.min(mix(G.scr,vh+90,ease(clamp((sy-vh*.45)/(vh*.3)))),Math.max(e.scr,e.t-sy-40)); v.alt=-90;
    v.T=-.30*(1-ease(clamp((g-.2)/.5))); const dis=clamp((44-uz)/20); const rowsV=clamp((g-.30)/.32); v.w=Math.max(rowsV*24,i?w:0); v.mesh=dis<1?{bag:1,gev:0,kom:Math.max(0,(g-.30)/.40)*56,dis,g}:null; }
  return v;
}
function kareCiz(now){
  requestAnimationFrame(kareCiz); const ham=now-t0,dt=Math.min(.05,ham/1000||.016);t0=now; if(!hazir)return;
  if(cizdi&&ham<400){ ort+=(ham-ort)*.05; // yavaş cihazda çözünürlüğü düşür; 30 fps'e kısılmış cihaz yavaş sayılmaz, işe yaramayan düşüş geri alınır
    if(now-giris0>2500&&now-dustu>1900&&dpr>.9){
      if(dene){ if(ort>dene.ort*.86){kalite=dene.kalite;kilit=true;olc()} dene=null; }
      else if(ort>42){kalite*=.8;ort=30;dustu=now;olc()}
      else if(ort>25&&!kilit){dene={ort,kalite};kalite*=.8;dustu=now;olc()} } } cizdi=false;
  ff[0]+=(fare[0]-ff[0])*(1-Math.exp(-dt*4));ff[1]+=(fare[1]-ff[1])*(1-Math.exp(-dt*4));
  let v,cut=0,glow=0,as=1; const f=1.15*Math.max(cv.width,cv.height);
  if(modu==='ucus'){ v=ucus(now); cut=1; glow=v.glow; }
  else { v=kaydirma(dt); const tut=!!isim&&!isim.bit&&aktif==='son'&&!birak; if(tut!==tutuk){tutuk=tut;document.body.classList.toggle('tut',tut)}
    // dokuma: hedefe ilmek ilmek yürür
    let hw=v.w; const sonda=isim&&v.s.k==='son'; if(!sonda)elg=0;
    if(sonda){
      if(!isim.bit&&now>isim.bas){ const bek=now-isim.el; elg*=Math.exp(-dt*(bek>160?5:0)); if(elg>.05)kir=true;
        if(isim.w<204){ isim.w=Math.min(204,isim.w+(sakin?204:dt*(bek>2400?24:6))); const as2=isim.w<22?0:isim.w<64?1:isim.w<94?2:isim.w<172?3:4; if(as2!==isim.asama&&!sakin){isim.asama=as2;if(as2)ipucu(['',`Önce memleketin: ${isim.il}.`,'Sıra plakada.','Şimdi adın.','En üste yine elibelinde.'][as2])} } // parmak dokur; dokunmayana tezgâh kendi yürür
        else if(isim.ust<24){ elg=0; isim.ust=Math.min(24,isim.ust+(sakin?24:dt*34)); if(isim.ust>=24){isim.el=isim.kb=now;if(!sakin)ipucu(kaba?'Halı bitti. Çözgüleri sen kes: parmağını bir uçtan öbür uca çek.':'Halı bitti. Çözgüleri sen kes: fareyi bir uçtan öbür uca götür.');} }
        else if(!isim.kesT){ kir=true; if(sakin)isim.kes=[-9,249]; else if(bek>(isim.kes&&isim.kes[1]-isim.kes[0]>100?320:3200)){ if(isim.kes){kes(isim.kes[0]-dt*230,1);kes(isim.kes[1]+dt*230,1)}else kes(-6,1) } // yarım kalan kesimi makas kendi bitirir
          if(isim.kes&&isim.kes[0]<=4&&isim.kes[1]>=236){isim.kes=[-9,249];isim.kesT=now;ipucu('');Ses.sus()} }
        else if(now-isim.kesT>(sakin?0:1650)){isim.bit=isim.acik=true;bitir()} }
      if(isim.bit&&!isim.acik&&v.u>.98)isim.acik=true;
      const R=isim.bit?2884:isim.w<204?mix(2822,2884,ease(clamp(isim.w/204))):mix(2884,isim.kesT?2922:2928,ease(isim.ust/24)); v.r=mix(v.r,R,v.u*(sakin?1:clamp((now-isim.bas)/1200)));
      if(!isim.acik)hw=mix(v.w,SR.son[0]+isim.w+isim.ust,v.u);
      if(isim.kesT&&!isim.acik){const g=now-isim.kesT; if(g<460&&!sakin){const q=(g/460)**2*200;isim.kes=[-9-q,249+q]}else cut=1; as=ease5(clamp((g-460)/1100));kir=true} }
    if(isim?.acik){ cut=1; if(v.i>1||!v.mesh&&v.i)hw=H; }
    if(sonda&&yumus){ const k=1-ease(clamp((now-yumus.t)/750)); if(k<=0||sakin)yumus=null; else { yumus.d??=['r','cx','cy','scr'].map(q=>(yumus.v[q]??0)-(v[q]??0)).concat(Math.log(yumus.v.z/v.z)); const[a,b,c,d,e]=yumus.d; v.r+=a*k;v.cx+=b*k;v.cy+=c*k;if(v.scr!=null)v.scr+=d*k;v.z*=Math.exp(e*k);kir=true; } }
    sonV=v;
    hedefW=hw; }
  if(modu!=='ucus'){ const hiz=900; const d=hedefW-dokunan; const once=dokunan; if(sakin||Math.abs(d)>700)dokunan=hedefW; else dokunan+=Math.sign(d)*Math.min(Math.abs(d),hiz*dt,Math.max(.02,Math.abs(d)*(1-Math.exp(-dt*14)))); if(dokunan>once+.001)Ses.ilmek(once,dokunan); if(Math.abs(dokunan-once)>.001)kir=true; }
  else dokunan=H;
  const hareket=Math.abs(ff[0]-fare[0])+Math.abs(ff[1]-fare[1])>.002; const imza=[v.r,v.z,v.cx,v.cy,v.w,v.scr,v.T,v.ez].map(x=>x==null?0:x.toFixed(3)).join();
  kartlar(); if(!sakin&&/cay|kagni|bayrak|dugun/.test(aktif)&&now-canli>100&&modu!=='ucus'){canli=now;kir=true} // buhar, kar, bayrağın ışığı
  if(!kir&&!hareket&&imza===son&&(modu!=='ucus'||ucBit)&&!v.mesh)return; son=imza;kir=false;cizdi=true;
  if(v.mesh){ // düğümün bağlanışı
    if(bagHedef!=null){ bag+=(bagHedef-bag)*(1-Math.exp(-dt*2.2)); }
    const g=v.mesh.g; const idle=sakin?.62:.62+.03*Math.sin(now/1400); const el=Math.max(idle*Math.min(1,(now-giris0)/(sakin?1:1700)),bag,clamp(g/.2)*(1)); v.mesh.bag=clamp(el/.86); v.mesh.gev=1-ease(clamp((el-.6)/.4)); }
  const cam={x:120+(v.dx||0)+(v.mesh?.5+ff[0]*.28*(1-v.mesh.dis):0),y:v.r+(v.dy||0)+(v.mesh?-ff[1]*.12*(1-v.mesh.dis):0),z:v.ez||f/(v.z*dpr),T:v.T||0,f,cx:v.cx*dpr,cy:cv.height-v.cy*dpr};
  if(v.T&&!v.ez) cam.y-=Math.tan(v.T)*cam.z; if(v.mesh)cam.z=Math.max(cam.z,1.2);
  const yan=(genis&&v.mesh?[.26,.60]:[0,0]).map(k=>k*vw*dpr*(1-clamp((sy-vh*.5)/(vh*.35))));
  haliCiz(cam,{yan,w:dokunan,cut,bg:v.bg,time:now/1000,s0:v.scr!=null?(cv.height-(v.scr+6)*dpr):0,s1:v.scr!=null?(cv.height-(v.scr-Math.min(62,vh*.075))*dpr):0,sx:sy*.0006+ff[0]*.8,sy:ff[1]*.8+dokunan*.002,glow,sabah:v.sabah,alt:v.alt,dis:v.mesh?v.mesh.dis:1,elx,elg,as,kes:isim&&!isim.acik&&!cut?isim.kes:null});
  if(v.mesh)meshCiz(cam,v.mesh,[v.scr!=null?(cv.height-(v.scr+34)*dpr):0,v.scr!=null?(cv.height-(v.scr-70)*dpr):0,...yan],v.bg);
  const n=Math.max(1,Math.round(satirIlmek[Math.min(H,Math.floor(dokunan))]+(dokunan<H?(dokunan%1)*200:0))); if(n!==sayacN){sayacN=n;haneYaz($('#sayac b'),sayi(n))}
}
function kartlar(){ for(const s of secs){ if(s.k==='son')continue; const cik=s.t+s.h-s.pb-s.x-s.ch+Math.max(0,s.x+s.ch-vh+16); let o=1; if(genis){ o=clamp((sy-(s.t-vh*.62))/(vh*.42)); if(s.gec)o=clamp((sy-(s.t+vh*s.gec))/(vh*.3)); if(s.k==='giris')o=1-clamp((sy-vh*.5)/(vh*.25)); else o*=1-clamp((sy-(s.t+s.h-vh))/(vh*.42)); } else if(s.k==='giris')o=1-clamp((sy-vh*.34)/(vh*.18)); else {o=1-clamp((sy-cik)/(vh*.13)); if(s.gec)o*=clamp((sy-(s.t+vh*(s.gec+.16)))/(vh*.16));} if(s.o!==o){s.o=o;s.card.style.opacity=o;s.card.classList.toggle('soluk',o<=0);if(s.k==='giris')$('#basla').tabIndex=o>0?0:-1} } }

// ---------- son pano: isim ve memleket ----------
const YUM={ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u',â:'a',î:'i',û:'u',ə:'e',q:'k',w:'v',x:'k'};
function gokturk(ad){ // yaklaşık yazım: ünlü uyumuna göre kalın/ince ünsüz, sondaki a/e yazılır
  const s=[...ad.toLocaleLowerCase('tr-TR')]; const K='aıouâûáóú',I='eiöüîəéèêäë'; const out=[]; let kalin=!I.includes(s.find(c=>(K+I).includes(c))||'a');
  const T={b:[0x10C09,0x10C0B],d:[0x10C11,0x10C13],g:[0x10C0D,0x10C0F],l:[0x10C1E,0x10C20],n:[0x10C23,0x10C24],r:[0x10C3A,0x10C3C],s:[0x10C3D,0x10C3E],t:[0x10C43,0x10C45],y:[0x10C16,0x10C18],k:[0x10C34,0x10C1A],m:[0x10C22],p:[0x10C2F],z:[0x10C14],ç:[0x10C32],ş:[0x10C41],ŋ:[0x10C2D]}; const es={c:'ç',j:'ç',f:'p',v:'b',w:'b',h:'k',ğ:'g',q:'k',x:'k'};
  const bas=i=>i===0||s[i-1]===' ', son=i=>i===s.length-1||s[i+1]===' ';
  s.forEach((c,i)=>{ if((K+I).includes(c)){ kalin=K.includes(c); if('ıiî'.includes(c))out.push(0x10C03); else if('ouû'.includes(c))out.push(0x10C06); else if('öü'.includes(c))out.push(0x10C07); else if(son(i)||bas(i))out.push(0x10C00); return; }
    if(c===' '){out.push(0);return} const t=T[es[c]||c]; if(!t)return; let kk=kalin; const n=s[i+1]; if(n&&(K+I).includes(n))kk=K.includes(n); else if(bas(i)){const m=s.slice(i+1).find(q=>(K+I).includes(q));if(m)kk=K.includes(m)}
    if(t===T.k){const ko=[n,s[i-1]].filter(Boolean).join(''); if(/[ou]/.test(ko)){out.push(0x10C38);return} if(/[öü]/.test(ko)){out.push(0x10C1C);return}} out.push(t[kk?0:1]??t[0]); });
  return out;}
const tuval=document.createElement('canvas'), tx=tuval.getContext('2d',{willReadFrequently:true}), SS=5;
function yaziMaske(txt,font,boy,w,h,opt={}){ // düğüm çözünürlüğünde yazı maskesi
  tuval.width=w*SS;tuval.height=h*SS;tx.font=`${opt.w||700} ${100}px ${font}`;const m=tx.measureText(opt.ref||'H');const cap=m.actualBoundingBoxAscent;let px=boy*SS/cap*100;tx.font=`${opt.w||700} ${px}px ${font}`;tx.letterSpacing=(opt.ls||0)*SS+'px';
  let en=tx.measureText(txt).width;const k=Math.min(1,w*SS/en);tx.fillStyle='#fff';tx.textAlign='left';tx.textBaseline='alphabetic';tx.setTransform(k,0,0,opt.sy||1,(w*SS-en*k)/2+(opt.ls||0)*SS*k/2,opt.base*SS);tx.fillText(txt,0,0);tx.setTransform(1,0,0,1,0,0);
  const d=tx.getImageData(0,0,w*SS,h*SS).data,o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let c=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++)if(d[((y*SS+j)*w*SS+x*SS+i)*4+3]>110)c++;if(c>=SS*SS*.46)o[y*w+x]=1}return o;}
function panoYap(ad,kod){
  const [il,bolge]=ILLER[kod]; const w=RW,h=HALI.userRows, P=new Uint8Array(w*h); // y aşağı
  const doldur=(y0,y1,c)=>{for(let y=y0;y<y1;y++)for(let x=0;x<w;x++)P[y*w+x]=ix(c)}; const cizgi=(y,c)=>doldur(y,y+1,c);
  const serit=(ad2,y)=>{const[a,b]=SR[ad2];for(let j=0;j<b-a;j++)for(let x=0;x<w;x++)P[(y+j)*w+x]=D[(b-1-j)*W+22+x]};
  const bas=(m,mw,mh,x0,y0,c,kon)=>{ if(kon!=null){for(let y=0;y<mh;y++)for(let x=0;x<mw;x++)if(m[y*mw+x])for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=x0+x+i,Y=y0+y+j;if(X>=0&&X<w&&Y>=0&&Y<h)P[Y*w+X]=ix(kon)}} for(let y=0;y<mh;y++)for(let x=0;x<mw;x++)if(m[y*mw+x]){const X=x0+x,Y=y0+y;if(X>=0&&X<w&&Y>=0&&Y<h)P[Y*w+X]=ix(c)} };
  serit('elibelinde',0); // 28
  // isim alanı 28..110
  doldur(28,112,'madder'); cizgi(28,'ivory');cizgi(29,'navy');cizgi(30,'ivory');cizgi(109,'ivory');cizgi(110,'navy');cizgi(111,'ivory');
  const dolu=new Uint8Array(w*h); const isaret=(y0,y1,x0,x1)=>{for(let y=y0;y<y1;y++)for(let x=Math.max(0,x0);x<Math.min(w,x1);x++)dolu[y*w+x]=1};
  const run=gokturk(ad); const rs=run.map(c=>c?String.fromCodePoint(c):' ').join('\u2009'); 
  const rm=yaziMaske(rs,'OrhunYazi',15,170,24,{base:19,ref:String.fromCodePoint(0x10C45),w:400,ls:2}); bas(rm,170,24,13,33,'weld','navy');
  const B=ad.toLocaleUpperCase('tr-TR'); const nm=yaziMaske(B,'Grenze',24,184,44,{base:34,ls:1.2}); bas(nm,184,44,6,53,'ivory','navy');
  const im=yaziMaske(il.toLocaleUpperCase('tr-TR'),'Grenze',8,150,14,{base:11,ls:1.6}); 
  bas(im,150,14,23,95,'weld');
  const kutu=(m,mw,mh,x0,y0,p)=>{let a=1e9,b=-1,c=1e9,d=-1;for(let y=0;y<mh;y++)for(let x=0;x<mw;x++)if(m[y*mw+x]){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}if(b>=0)isaret(y0+c-p,y0+d+p+1,x0+a-p,x0+b+p+1)};
  kutu(rm,170,24,13,33,3);kutu(nm,184,44,6,53,3);kutu(im,150,14,23,95,3);
  const Y9=['....x....','....x....','..x.x.x..','...xox...','xxxoooxxx','...xox...','..x.x.x..','....x....','....x....'], A3=['.x.','xxx','.x.']; const say2=(m,X,Y,a,b)=>{const mh=m.length,mw=m[0].length;for(let y=-3;y<mh+3;y++)for(let x=-3;x<mw+3;x++){const q=(Y+y)*w+X+x;if(X+x<0||X+x>=w||Y+y<32||Y+y>108||dolu[q])return false}for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const c=m[y][x];if(c!=='.'){P[(Y+y)*w+X+x]=ix(c==='x'?a:b);dolu[(Y+y)*w+X+x]=1}}return true};
  let tohum=[...ad].reduce((a,c)=>a*31+c.codePointAt(0)|0,7); const rnd=()=>{tohum=Math.imul(tohum^tohum>>>15,2246822519)+0x9e3779b9|0;return(tohum>>>0)/4294967296};
  for(let i=0;i<1500;i++){const X=4+Math.floor(rnd()*(w/2-12)),Y=33+Math.floor(rnd()*72);const m=i<700?Y9:A3,a=i<700?'ivory':(i%2?'weld':'turq');if(say2(m,X,Y,a,'weld'))say2(m,w-X-m[0].length,Y,a,'weld')}
  // plaka 112..140
  doldur(112,140,'navy'); const pw=132,px0=(w-pw)/2; for(let y=115;y<137;y++)for(let x=0;x<pw;x++){const ke=(x<1||x>=pw-1)&&(y<116||y>135);if(!ke)P[y*w+px0+x]=ix(y===115||y===136||x===0||x===pw-1?'walnut':x<15?'indigo':'white')}
  const DUZ='"DIN Alternate","Roboto Condensed","Arial Narrow",Roboto,Arial,sans-serif'; const tr=yaziMaske('TR',DUZ,5,13,8,{base:7});bas(tr,13,8,px0+1,126,'white');
  const sade=[...ad.toLocaleLowerCase('tr-TR')].map(c=>YUM[c]||c).filter(c=>/[a-z]/.test(c)).join('').toUpperCase(); const yil=new Date().getFullYear(); const pl=/^\d/.test(kod)?`${kod} ${sade.slice(0,2)||'TR'} ${yil}`:`${ILLER[kod][3]||kod} ${yil}`;
  const pm=yaziMaske(pl,DUZ,14,112,20,{base:17,ls:1.3,ref:'H'});bas(pm,112,20,px0+17,116,'walnut');
  for(const X of[8,w-8-15]){const m=['.....xx.xx.....','....xx...xx....','...xx..o..xx...','..xx..ooo..xx..','.xx..ooooo..xx.','..xx..ooo..xx..','...xx..o..xx...','....xx...xx....','.....xx.xx.....'];m.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.')P[(121+y)*w+X+x]=ix(c==='x'?'ivory':'weld')}))}
  // bölge manzarası 140..204
  const bi=HALI.reg.indexOf(bolge); for(let y=0;y<RH;y++)for(let x=0;x<w;x++)P[(140+y)*w+x]=RGN[(bi*RH+y)*w+x];
  const s0=SR.son[0]; for(let y=0;y<h;y++)for(let x=0;x<w;x++)D[(s0+h-1-y)*W+22+x]=P[y*w+x]||ix('madder');
  say();texYukle(s0,s0+h); return{ad,kod,il,satir:ILLER[kod][2],bolge};
}
const bitmis=()=>satirIlmek[H]-satirIlmek[SR.son[0]];
const ipucu=t=>{$('#ipucu').textContent=t};
function kes(x,el){ x=clamp(x,-9,249); const a=isim.kes; isim.kes=a?[Math.min(a[0],x),Math.max(a[1],x)]:[x-2,x+2]; const n=Math.floor((isim.kes[1]-isim.kes[0])/9); if(n!==isim.kesN){isim.kesN=n;Ses.kes(n);if(kaba&&el==null)try{navigator.vibrate?.(6)}catch{}} }
function bitir(){ $('#form').hidden=true;ipucu('');document.body.classList.remove('dokur');$('#bitti').hidden=false; $('#bAd').textContent=`Eline sağlık, ${isim.ad}`; $('#bIl').textContent=isim.satir; $('#bSay').textContent=`Bu halıda ${sayi(satirIlmek[H])} ilmek var; son ${sayi(bitmis())} tanesi senin.`; $('#bBos').textContent=`${sayi(HALI.missing)} ilmeğin yeri boş. Onlar Çanakkale'de kaldı.`; olcSon(); Ses.son(); $('#bAd').tabIndex=-1; $('#bAd').focus({preventScroll:true}); }
function olcSon(){ const s=secs[secs.length-1], dokur=isim&&!isim.bit; if(sonV&&sonV.s===s)yumus={v:{...sonV},t:performance.now()}; s.ch=s.card.offsetHeight;
  if(!genis){s.x=dokur?vh*.80:Math.max(vh*.30,vh-s.ch-Math.max(18,vh*.026));s.card.style.top=s.x+'px'}
  [s.a,s.b]=dokur?[2776,2916]:isim?[2780,2988]:[2756,2886]; kadraj(s); s.h=s.el.offsetHeight; kir=true; }
const sel=$('#il'); sel.append(...Object.entries(ILLER).map(([k,v])=>[k,v[0]]).sort((a,b)=>(/^\d/.test(b[0])-/^\d/.test(a[0]))||a[1].localeCompare(b[1],'tr')).map(([k,n])=>new Option(n,k)));
const kaba=matchMedia('(pointer:coarse)').matches, adTemiz=t=>[...t.normalize('NFC').replace(/[^\p{L}\p{M}\s'’.-]/gu,'').trim().replace(/\s+/g,' ')].slice(0,18).join('').trim();
$('#ad').addEventListener('input',e=>e.target.setCustomValidity(''));
$('#form').addEventListener('submit',e=>{e.preventDefault();gonder()}); $('#at').addEventListener('click',()=>gonder()); $('#ad').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();gonder()}}); // submit olayına güvenme: gömülü sayfada form gönderimi kapalı olabilir
let gonderiliyor=false;
async function gonder(){ if(!gl||isim||gonderiliyor)return; const adY=$('#ad'); adY.setCustomValidity(/\p{L}/u.test(adTemiz(adY.value))?'':'Adını yazar mısın?'); sel.setCustomValidity(sel.value?'':'Memleketini seçer misin?'); if(!$('#form').reportValidity())return; birak=false; const ad=adTemiz($('#ad').value), kod=sel.value;
  document.activeElement?.blur(); gonderiliyor=true; await yazilar; gonderiliyor=false; isim=panoYap(ad,kod); Object.assign(isim,{bit:false,acik:false,w:0,ust:0,kes:null,kesN:-1,asama:0,kesT:0,bas:performance.now()+350,el:performance.now()+1500}); dokunan=SR.son[0];
  $('#form').inert=true; $('#form').style.opacity=0; document.body.classList.add('dokur'); ipucu(`Kolay gelsin, ${ad}. ${kaba?'Parmağını halının üstünde sağa sola sür.':'Fareyi halının üstünde sağa sola götür.'}`); olcSon(); try{localStorage.setItem('dugum',JSON.stringify([ad,kod]))}catch{} }
sel.addEventListener('change',()=>sel.setCustomValidity(''));
$('#tekrar').addEventListener('click',()=>{ isim=null; ipucu(''); Ses.bolum('son'); dokunan=SR.son[0]; const[a,b]=SR.son; for(let r=a;r<b;r++)D.fill(0,r*W+22,r*W+218); say();texYukle(a,b); $('#bitti').hidden=true;$('#form').hidden=false;$('#form').inert=false;$('#form').style.opacity='';olcSon();$('#ad').focus({preventScroll:true}); });
// parmakla dokuma: her sağa sola gidiş bir sıra bastırır
let pX=null,pT=0,pYon=0,bX=0,bY=0;
addEventListener('pointermove',e=>{ if(e.pointerType!=='touch')fare=[e.clientX/vw-.5,e.clientY/vh-.5];
  if(!isim||isim.bit||aktif!=='son'){pX=null;return} const now=performance.now(); if(pX==null||now-pT>500){pX=e.clientX;pT=now;return} pT=now;
  if(e.pointerType==='touch'){const X=Math.abs(e.clientX-bX),Y=Math.abs(e.clientY-bY); if(Y>80&&Y>2*X){birak=true;return} if(X>50&&X>Y)birak=false} // dikey süren okur kaydırmak istiyordur
  const dx=e.clientX-pX; if(Math.abs(dx)<1)return; pX=e.clientX; isim.el=now; const s=secs[secs.length-1]; elx=120+(e.clientX-s.cx)/s.z; if(isim.ust>=24){if(!isim.kesT&&now-isim.kb>650){kes(elx-Math.max(0,dx)/s.z);kes(elx)}return} elg=Math.min(11,elg+Math.abs(dx)*.2); if(now>isim.bas)isim.w=Math.min(204,isim.w+Math.min(Math.abs(dx),90)/Math.min(vw,620)*12);
  const y=Math.sign(dx); if(y!==pYon){pYon=y;Ses.vur();if(kaba)try{navigator.vibrate?.(9)}catch{}} },{passive:true});
addEventListener('pointerdown',e=>{pX=bX=e.clientX;bY=e.clientY;pT=performance.now()},{passive:true});for(const o of['pointercancel','pointerup'])addEventListener(o,()=>{pX=null},{passive:true});

// ---------- geri çekiliş ----------
let uc0=0,ucBit=false,ucY=0,ucYazi=''; const UCSURE=27000, YIL=[[-90,-300],[52,-260],[314,-250],[340,560],[470,732],[598,732],[626,1071],[744,1231],[862,1236],[906,1300],[1004,1550],[1106,1557],[1256,1575],[1284,1915],[1536,1915],[1546,1921],[1658,1921],[1735,1922],[1812,1922],[1830,1923],[1984,1923],[2982,new Date().getFullYear()]];
const yilOku=r=>{let i=YIL.findIndex(q=>q[0]>r);if(i<0)return YIL.at(-1)[1];if(!i)return YIL[0][1];const[a,b]=[YIL[i-1],YIL[i]];return Math.round(mix(a[1],b[1],(r-a[0])/(b[0]-a[0])))};
function ucus(now){ // ad → Altay (yıllar geri sayar) → yeniden ada
  const T=sakin?1:clamp((now-uc0)/UCSURE), s=secs[secs.length-1], f=1.15*Math.max(vw,vh), dar=vw/vh<1;
  const a=ease(clamp((T-.012)/.17)), git=clamp(T/.56), g2=git**1.12, gb=g2*g2*(3-2*g2), d=ease5(clamp((T-.64)/.27)), son=ease(clamp((T-.70)/.24));
  const z1=dar?270:158, T1=dar?1.13:1.27, zS=f/Math.min(vw/(dar?292:262),vh*.60/(dar?230:176)), cyS=vh*(dar?.36:.35), TS=.30;
  const rS=H+16-(cyS-vh*.085)*zS/f*1.02-Math.tan(TS)*zS;
  const v={T:mix(mix(0,T1,a),TS,son),cx:mix(s.cx,vw/2,a),cy:mix(mix(s.cy,vh*(dar?.70:.78),a),cyS,son),bg:s.rgb,scr:null,glow:a,sabah:ease(clamp((T-.62)/.34)),w:H,z:1};
  v.ez=Math.exp(mix(mix(Math.log(f/s.z),Math.log(z1),ease(clamp(T/.24))),Math.log(zS),son)); v.r=mix(mix(s.r,dar?-450:-420,gb),rS,d);
  const oda=v.r+Math.tan(v.T-Math.atan((vh*.82-v.cy)/f))*v.ez, ad=isim?.ad||'';
  const y=T<.565?(T>.13?(enYil=Math.min(enYil,yilOku(oda))):''):T<.70?'Bir ucunda Altay.':T<.80?yilOku(oda):T<.93?`Öbür ucunda ${isim?.kod==='GURBET'?'gurbet':isim?.il||''}.`:null, yz=y===null?'':typeof y==='number'?(y<0?`MÖ ${-y}`:''+y):y;
  if(yz!==ucYazi){ucYazi=yz;haneYaz($('#yil'),yz);$('#yil').className=typeof y==='number'?'say':''}
  if(T>=1&&!ucBit){ucBit=true;Ses.bolum('varis');kir=true;$('#uYazi').innerHTML='';for(const m of['Türk düğümü iki çözgüye birden sarılır.','Biri senden öncekiler, biri senden sonrakiler.',`Düğüm sensin, ${ad}.`]){const e=document.createElement('span');e.textContent=m;$('#uYazi').append(e,' ')}$('#ufuk').hidden=false;$('#gec').hidden=true;$('#don').focus({preventScroll:true})}
  return v; }
let enYil=1e9;
function ucusBasla(){ enYil=1e9;modu='ucus';ucY=scrollY;uc0=performance.now();ucBit=false;ucYazi='';$('#yil').textContent='';document.body.classList.add('ucus');$('#gec').hidden=false;$('#gec').focus({preventScroll:true});Ses.ucus();}
function ucusBit(){ modu='kaydir';document.body.classList.remove('ucus');$('#ufuk').hidden=true;$('#gec').hidden=true;$('#yil').textContent='';scrollTo(0,ucY);sy=scrollY;olc();Ses.bolum('son');$('#geri').focus({preventScroll:true});}
const gecis=()=>{if(modu==='ucus'&&!ucBit)uc0-=UCSURE};
$('#geri').addEventListener('click',ucusBasla);$('#don').addEventListener('click',ucusBit);$('#gec').addEventListener('click',gecis);addEventListener('keydown',e=>{if(e.key==='Escape'&&modu==='ucus')ucBit?ucusBit():gecis()});
$('#basa').addEventListener('click',()=>{ucusBit();if(isim)isim.acik=false;konum=[0,0];scrollTo(0,0);sy=0;dokunan=0;bag=0;bagHedef=null;giris0=performance.now();setTimeout(()=>$('#basla').focus({preventScroll:true}),150)});

// ---------- resim ----------
function resimYap(){ if(!hazir)throw 0; const ow=cv.width,oh=cv.height,k=document.createElement('canvas'); k.width=1080;k.height=1920; cv.width=1080;cv.height=1920;gl.viewport(0,0,1080,1920); const f=2200,z=3.9,T=.36,cy=820,ust=190, ez=f/z*Math.cos(T), q=(cy-ust)/f, yT=ez*(Math.sin(T)+q*Math.cos(T))/(Math.cos(T)-q*Math.sin(T)); // sırık 190. pikselde
  haliCiz({x:120,y:H+5-yT,z:ez,T,f,cx:540,cy:1920-cy},{w:H,cut:1,bg:[.11,.08,.15],glow:1,sabah:1,sx:.3,sy:.2,time:7}); const g=k.getContext('2d'); g.drawImage(cv,0,0);
  const p=g.createLinearGradient(0,1320,0,1920);p.addColorStop(0,'#160c1200');p.addColorStop(.62,'#160c12e0');p.addColorStop(1,'#160c12f5');g.fillStyle=p;g.fillRect(0,1320,1080,600);
  g.textAlign='center';g.fillStyle='#f3e9d4';g.font='700 56px Grenze';g.font='700 40px Grenze';g.fillText('Biri senden öncekiler, biri senden sonrakiler.',540,1682);const dz=`Düğüm sensin, ${isim.ad}.`;g.font='700 64px Grenze';g.font=`700 ${Math.min(64,64*980/g.measureText(dz).width)}px Grenze`;g.fillText(dz,540,1762);g.fillStyle='#e8dcc0';g.font='400 36px Grenze';g.fillText(`Türk düğümü · ${sayi(satirIlmek[H])} ilmek`,540,1842); cv.width=ow;cv.height=oh;gl.viewport(0,0,ow,oh);kir=true; return new Promise((ok,no)=>k.toBlob(b=>b?ok(b):no(),'image/png')); }
let indir=null; (async()=>{try{indir=await window.claude?.use?.('downloads')}catch{} if(!indir&&!window.claude&&location.protocol!=='about:')indir={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}}; if(indir)$('#kaydet').hidden=false})();
let kz;$('#kaydet').addEventListener('click',async e=>{const b=e.currentTarget;if(b.ariaDisabled==='true')return;clearTimeout(kz);b.ariaDisabled='true';b.textContent='Hazırlanıyor';try{await indir.save({filename:'turk-dugumu.png',data:await resimYap()});b.textContent='Kaydedildi'}catch{b.textContent='Kaydedilemedi, yeniden dene'}b.ariaDisabled='false';kz=setTimeout(()=>b.textContent='Resmini kaydet',3500)});

// ---------- giriş düğmesi, ses, olaylar ----------
let kayNo=0; for(const o of['wheel','touchstart','keydown'])addEventListener(o,()=>kayNo++,{passive:true}); // okur kendi kaydırınca otomatik kaydırma bırakır
function kay(y,ms){ const no=++kayNo,a=scrollY,t=performance.now(); if(y<=a)return; const adim=n=>{if(no!==kayNo)return;const u=clamp((n-t)/ms);scrollTo(0,mix(a,y,ease(u)));if(u<1)requestAnimationFrame(adim)};requestAnimationFrame(adim);}
let duzluk=false,sessiz=false; $('#basla').addEventListener('click',()=>{ if(duzluk){secs[1].el.scrollIntoView();return} if(!sessiz)Ses.basla();sesYaz(); bagHedef=1; Ses.cek(); if(sakin){scrollTo(0,secs[1].t-vh*.1);return} const no=++kayNo; setTimeout(()=>{if(no===kayNo)kay(secs[1].t-(genis?0:vh*.08),7200)},1500); });
const sesYaz=()=>{const b=$('#ses');b.textContent=Ses.acik?'Sesi kapat':'Sesi aç'};
$('#ses').addEventListener('click',()=>{sessiz=Ses.acik;Ses.acik?Ses.kapat():Ses.basla();sesYaz()});
addEventListener('pointerup',()=>Ses.uyan(),{passive:true});
let rz;addEventListener('resize',()=>{ if(document.documentElement.clientWidth===vw&&kaba&&document.activeElement?.matches?.('input,select'))return; // ekran klavyesi yerleşimi bozmasın
  clearTimeout(rz);rz=setTimeout(olc,60)});
let hazir=false; const yazilar=Promise.all([document.fonts.load('700 40px Grenze','AĞİ'),document.fonts.load('400 40px OrhunYazi',String.fromCodePoint(0x10C45))]).catch(()=>{});
function glKur(){
  PH=prog('#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}',GLSL['hali.frag']);PI=prog(GLSL['ip.vert'],GLSL['ip.frag']);
  vaoF=gl.createVertexArray();tex=gl.createTexture();texYukle();for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
  meshKur();
}
document.addEventListener('focusout',()=>setTimeout(()=>{if(kaba&&innerHeight!==vh&&!document.activeElement?.matches?.('input,select'))olc()},350));
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();hazir=false});
cv.addEventListener('webglcontextrestored',()=>{glKur();olc();hazir=true});
function duz(){ // WebGL yoksa: halı düz resim olarak bölümlerin arkasında
  duzluk=true; document.body.classList.add('glyok'); const k=Math.min(innerWidth,620)/W; for(const s of secs){const b=s.k==='giris'?52:s.k==='son'?2782:s.b; s.el.style.cssText+=`;background:${s.bg} url(${HALI_PNG}) center ${-(H-b)*k}px/${W*k}px auto no-repeat;image-rendering:pixelated;clip-path:inset(0)`; s.el.style.setProperty('--b',s.bg);}
}
(async()=>{
  const[a,b]=await Promise.all([resim(HALI_PNG),resim(BOLGE_PNG)]); const p=palete(a);for(let r=0;r<H;r++)D.set(p.subarray((H-1-r)*W,(H-r)*W),r*W); RGN=palete(b);say();
  if(!gl){duz();return}
  glKur(); if(!PH.ok||!PI.ok){duz();return}
  await yazilar; olc(); sy=scrollY; giris0=performance.now(); hazir=true;
  try{const k=JSON.parse(localStorage.getItem('dugum'));if(k){$('#ad').value=k[0];if(ILLER[k[1]])sel.value=k[1]}}catch{}
  const sicak=window.claude?.hot, geri=d=>{if(!d)return;if(d.ad)$('#ad').value=d.ad;if(ILLER[d.il])sel.value=d.il;if(d.y){scrollTo(0,d.y);sy=scrollY}};
  sicak?.snapshot?.(()=>({ad:$('#ad').value,il:sel.value,y:scrollY})); sicak?.ready?sicak.ready(geri):geri(sicak?.data);
})();
if(gl)requestAnimationFrame(kareCiz);
window.__dugum={secs,get dokunan(){return dokunan},dokut(a,k){$('#ad').value=a;sel.value=k;$('#at').click()},hizlan(k){isim.w=204;isim.ust=24;isim.kb=0;isim.bas=0;if(k){isim.el=performance.now();return}isim.kes=[-9,249]},get isim(){return isim},ucusAt(t){modu='ucus';document.body.classList.add('ucus');uc0=performance.now()-t*UCSURE},git(k,o=0){const s=secs.find(s=>s.k===k);scrollTo(0,s.t+vh*o);sy=scrollY}};
}
