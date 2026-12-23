// Alan: onun yuvarlağı. İçindeki her küçük tahta gerçekten oynanmış bir oyunun son hali.
// Oyunlar iki dokuda durur: 64 bitlik tam konum (RG32UI) ve uzaktan bakış için ortalama renk (RGBA8, mip'li).
function Alan(tuval) {
  const gl = tuval.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const BOY = 2048;
  const derle = (v, f) => {
    const p = gl.createProgram();
    for (const [tur, k] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(tur); gl.shaderSource(s, '#version 300 es\nprecision highp float;precision highp int;precision highp usampler2D;precision highp sampler2D;\n' + k); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
    return { p, u };
  };
  const RENK = `
const vec3 MUR=vec3(.094,.055,.106), KIR=vec3(.953,.231,.137), SAR=vec3(1.,.851,.478);
float isi(uint k){ float u=clamp((float(k>>23)-12.)/30.,0.,1.); return min(1.,.16+1.05*u*u); } // uzun süren oyun parlak
vec3 kaz(uint k){ uint w=(k>>21)&3u; return mix(vec3(.17,.05,.06),w==1u?KIR:w==2u?SAR:mix(KIR,SAR,.5),isi(k)); }
vec3 tas(bool ilk,uint kazanan){ vec3 c=ilk?KIR:SAR; float s=(kazanan==1u&&!ilk)||(kazanan==2u&&ilk)?.34:(kazanan==0u?.62:1.); return mix(MUR,c,s); }
`;
  let yaz, ciz, bosVao; const YAZ = [`
layout(location=0) in uint yer; layout(location=1) in uvec2 k; flat out uvec2 vk; flat out vec4 vr;
${RENK}
void main(){
  vec2 h=vec2(float(yer>>16),float(yer&65535u)); gl_Position=vec4((h+.5)/${BOY}.*2.-1.,0.,1.); gl_PointSize=1.; vk=k;
  vr=vec4(mix(MUR*.6,kaz(k.y),.5),1.);
}`, `flat in uvec2 vk; flat in vec4 vr; layout(location=0) out uvec2 o0; layout(location=1) out vec4 o1; void main(){ o0=vk; o1=vr; }`];
  const CIZ = [`void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); gl_Position=vec4(p*2.-1.,0.,1.); }`, `
uniform usampler2D uK; uniform sampler2D uR; uniform vec2 uM; uniform float uS,uYar,uGece,uZ,uSoy,uParla,uKor,uOdak; uniform vec2 uOh; out vec4 o;
${RENK}
vec3 isit(float r){ float t=clamp((r-.17)/.24,0.,1.); vec3 a=vec3(.13,.045,.10),b=vec3(.50,.085,.09),c=vec3(.93,.36,.10),e=vec3(1.,.80,.42); return t<.4?mix(a,b,t/.4):t<.78?mix(b,c,(t-.4)/.38):mix(c,e,(t-.78)/.22); } // çok oyun tek piksele düşünce kahverengiye değil, ortalama uzunluğa göre kora döner
float gur(float x){ return fract(sin(x*127.1)*43758.5453); }
float dal(float x,float n){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(gur(mod(i,n)),gur(mod(i+1.,n)),f); }
void main(){
  vec2 p=(gl_FragCoord.xy-uM)/uS; float d=length(p), px=(d-uYar)*uS; float R=uYar*uS;
  float ic=clamp(.5-px,0.,1.);
  vec3 c=MUR;
  if(ic>0.){
    vec2 g=vec2(p.x/8.,p.y/7.)+.5; ivec2 h=ivec2(floor(g))+1024; vec2 f=fract(g);
    if(all(greaterThanEqual(h,ivec2(0)))&&all(lessThan(h,ivec2(${BOY})))){
      float yakin=smoothstep(1.1,2.6,uS), kendi=smoothstep(.5,1.1,uS); // kendi: oyun birkaç pikselden büyükse kazananın kendi rengi, küçükse kor
      vec3 uzak=MUR; if(yakin<1.){ float lod=log2(max(1.,1./(uS*7.5))); vec4 m=textureLod(uR,(vec2(h)+f)/${BOY}.,max(0.,lod-.45)); uzak=m.rgb+(1.-m.a)*MUR; uzak=mix(isit(uzak.r),uzak,kendi); }
      vec3 yk=MUR;
      if(yakin>0.){ uvec2 k=texelFetch(uK,h,0).xy; vec2 q=f*vec2(8.,7.)-.5; ivec2 n=ivec2(floor(q));
        if(k.x!=0u&&n.x>=0&&n.x<7&&n.y>=0&&n.y<6){ uint v=n.x<4?(k.x>>uint(7*n.x))&127u:(k.y>>uint(7*(n.x-4)))&127u; uint w=(k.y>>21)&3u;
          bool var=(v>>uint(n.y+1))!=0u; bool ilk=((v>>uint(n.y))&1u)==1u; float r=length(fract(q)-.5), a=.7/uS;
          yk=mix(MUR,var?tas(ilk,w):mix(MUR,SAR,.07),1.-smoothstep(.42-a,.42+a,r)); }
        if(h!=ivec2(uOh)) yk=mix(MUR,yk,uOdak); }
      float dsk=smoothstep(.22,.5,uS)*(1.-yakin); // uzaklaşınca her oyun, kazananın renginde tek bir taş
      if(dsk>0.){ uvec2 k=texelFetch(uK,h,0).xy; float a=.75/uS, r=length((f-.5)*vec2(8.,7.));
        vec3 dc=k.x==0u?MUR*.6:mix(MUR*.6,mix(isit(texelFetch(uR,h,0).r),kaz(k.y),kendi),1.-smoothstep(2.95-a,2.95+a,r)); uzak=mix(uzak,dc,smoothstep(.22,.5,uS)); }
      c=mix(uzak,yk,yakin);
    }
    c*=1.-.75*uKor;
    c*=1.-.35*smoothstep(-R*.10,0.,px)*uSoy;
  }
  // tutulma: taç yalnız gece
  float tac=0.;
  if(uGece>0.&&px>-1.){ float a=atan(p.y,p.x)/6.2831853+.5, u=px/R;
    float s=.55*dal(a*22.+uZ*.05,22.)+.3*dal(a*61.-uZ*.08,61.)+.15*dal(a*140.,140.);
    tac=exp(-u*42.)*1.1+exp(-u*(9.-6.*s))*(.18+.5*s*s); tac*=uGece*smoothstep(1.15,.0,u)*(1.+uParla*(1.+2.*s)); }
  vec3 isik=mix(vec3(1.,.72,.28),vec3(1.,.95,.80),clamp(tac,0.,1.)); tac=clamp(tac,0.,1.)*(1.-ic);
  o=vec4(c*ic+isik*tac,ic+tac*.92);
}`];

  const doku = (ic, bic, tur, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? 12 : 1, ic, BOY, BOY);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  let K, R, fb, vao, vbo, kirli = false, kare = 0;
  const kur = () => {
    yaz = derle(...YAZ); ciz = derle(...CIZ); bosVao = gl.createVertexArray();
    K = doku(gl.RG32UI, 0, 0, false); R = doku(gl.RGBA8, 0, 0, true);
    fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, K, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, R, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.clearBufferuiv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]);
    vao = gl.createVertexArray(); gl.bindVertexArray(vao); vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 1, gl.UNSIGNED_INT, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_INT, 12, 4);
    gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, R); gl.generateMipmap(gl.TEXTURE_2D);
  };
  kur();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); const tamam = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (!tamam) throw new Error('çizim hedefi desteklenmiyor');
  const arac = {
    yeniden: null,
    ekle(yer, bas, kay) { // kay: oyun başına iki sayı; yer: dizilim
      const n = Math.min(kay.length / 2, yer.length - bas); if (n <= 0) return 0;
      const v = new Uint32Array(n * 3); for (let i = 0; i < n; i++) { v[3 * i] = yer[bas + i]; v[3 * i + 1] = kay[2 * i]; v[3 * i + 2] = kay[2 * i + 1]; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, BOY, BOY); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
      gl.useProgram(yaz.p); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STREAM_DRAW); gl.drawArrays(gl.POINTS, 0, n);
      gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); kirli = true; return n;
    },
    oku(x, y) { const b = new Uint32Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(x, y, 1, 1, gl.RGBA_INTEGER, gl.UNSIGNED_INT, b); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return [b[0], b[1]]; },
    sifirla() { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.clearBufferuiv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); kirli = true; },
    // x,y: merkez (tuval pikseli, yukarıdan); s: birim başına piksel; yar: birim cinsinden yarıçap
    ciz(x, y, s, yar, gece, zaman, soy = 1, parla = 0, kor = 0, odak = 1, ox = 0, oy = 0) {
      const W = tuval.width, H = tuval.height, Rp = yar * s * (gece > 0 ? 2.2 : 1) + 3; y = H - y;
      gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const x0 = Math.max(0, Math.floor(x - Rp)), y0 = Math.max(0, Math.floor(y - Rp)), x1 = Math.min(W, Math.ceil(x + Rp)), y1 = Math.min(H, Math.ceil(y + Rp)); if (x1 <= x0 || y1 <= y0) return;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, K); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R);
      if (kirli && s < 2.7 && (++kare % 3 === 0)) { gl.generateMipmap(gl.TEXTURE_2D); kirli = false; }
      gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, x1 - x0, y1 - y0);
      gl.useProgram(ciz.p); const u = ciz.u; gl.uniform1i(u.uK, 0); gl.uniform1i(u.uR, 1); gl.uniform2f(u.uM, x, y); gl.uniform1f(u.uS, s); gl.uniform1f(u.uYar, yar); gl.uniform1f(u.uGece, gece); gl.uniform1f(u.uZ, zaman); gl.uniform1f(u.uSoy, soy); gl.uniform1f(u.uParla, parla); gl.uniform1f(u.uKor, kor); gl.uniform1f(u.uOdak, odak); gl.uniform2f(u.uOh, ox + 1024, oy + 1024);
      gl.bindVertexArray(bosVao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.disable(gl.SCISSOR_TEST);
    }
  };
  tuval.addEventListener('webglcontextlost', e => e.preventDefault());
  tuval.addEventListener('webglcontextrestored', () => { kur(); arac.yeniden && arac.yeniden(); });
  return arac;
}

// WebGL2 yoksa: içi görünmeyen, yalın bir yuvarlak
function AlanYedek(tuval) {
  const x = tuval.getContext('2d');
  return { yedek: true, ekle: (yer, bas, kay) => Math.min(kay.length / 2, yer.length - bas), oku: () => [0, 0],
    ciz(cx, cy, s, yar, gece) { const r = yar * s; x.clearRect(0, 0, tuval.width, tuval.height); if (gece > .02) { const g = x.createRadialGradient(cx, cy, r, cx, cy, r * 1.5); g.addColorStop(0, `rgba(255,217,138,${.8 * gece})`); g.addColorStop(1, 'rgba(255,184,71,0)'); x.fillStyle = g; x.fillRect(0, 0, tuval.width, tuval.height); } x.fillStyle = '#180e1b'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } };
}
