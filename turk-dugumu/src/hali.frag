#version 300 es
precision highp float;
uniform vec2 uC;      // ana nokta (piksel, sol alttan)
uniform float uF;     // odak (piksel)
uniform vec3 uE;      // göz (düğüm birimi)
uniform float uT;     // eğim
uniform float uW;     // dokunmuş satır
uniform float uH;     // toplam satır
uniform float uCut;   // 1: tezgâhtan kesildi
uniform float uTime;
uniform vec3 uBg;
uniform vec2 uRes;
uniform vec2 uScr;    // perde: alt ve üst sınır (piksel)
uniform vec2 uYan;    // yan perde: sol ve sağ sınır (piksel)
uniform vec2 uSheen;
uniform float uGlow;  // gök: halı kesildi, asıldı
uniform float uSabah; // gün ağarması
uniform float uDis;   // üç boyutlu ilmek → düz ilmek geçişi (1: hepsi düz)
uniform float uAlt;   // bu satırın altı sönük
uniform vec2 uEl;     // dokuyan parmak: sütun, güç
uniform vec2 uKes;    // kesilen çözgüler: sütun aralığı
uniform float uAs;    // sırık yerine indi (0..1)
uniform sampler2D uTex;
out vec4 o;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float thr(float x,float per,float ppk){ // çözgü teli profili
  float u=abs(fract(x/per)-.5)*per; float r=per*.29; float a=.6/ppk;
  float c=1.-smoothstep(r-a,r+a,u); return c*(.62+.38*sqrt(max(0.,1.-u*u/(r*r*1.05))));
}
vec3 warps(vec2 p,float ppk,vec3 back,float woven){
  float l=max(0.,log2(4.6/ppk)+1.); float a=floor(l),f=smoothstep(.35,.65,fract(l));
  float P=.5*exp2(a); float t=mix(thr(p.x,P,ppk),thr(p.x,P*2.,ppk),f);
  float tw=.86+.14*sin((p.y*7.+p.x*22.)); tw=mix(1.,tw,smoothstep(8.,16.,ppk));
  vec3 iv=vec3(.80,.74,.62)*tw*(.9+.2*h1(floor(p.x/P)));
  float sh=thr(p.x-.16*P,P,ppk)*.35;
  vec3 b=back*(1.-sh);
  if(woven>.5){ float w=thr(p.y,.5*exp2(a),ppk); float ov=step(.5,fract(p.x/P*.5+floor(p.y/(.5*exp2(a)))*.5)); b=mix(b,iv*.42,w*.55*(1.-ov*.6)); }
  return mix(b,iv,min(1.,t*.92));
}
vec4 tx(vec2 p,vec2 fw){
  vec2 k=1./fw; vec2 s=floor(p+.5); vec2 q=s+clamp((p-s)*max(k,vec2(1.)),-.5,.5); 
  vec2 S=vec2(240.,uH);
  return textureGrad(uTex,q/S,vec2(fw.x/S.x,0.),vec2(0.,fw.y/S.y));
}
vec3 gok(vec3 n){ // halı göğe asılı: +y yukarı, kaybolma noktası tepede ışık
  float a=acos(clamp(n.y,-1.,1.));
  vec3 c=mix(vec3(1.,.93,.72),vec3(.97,.66,.30),smoothstep(.02,.17,a));
  c=mix(c,vec3(.80,.34,.20),smoothstep(.12,.44,a)); c=mix(c,vec3(.37,.16,.23),smoothstep(.36,.92,a)); c=mix(c,vec3(.09,.10,.23),smoothstep(.85,1.7,a));
  vec3 s=mix(vec3(.38,.60,.70),vec3(.66,.77,.76),smoothstep(.5,1.25,a)); s=mix(s,vec3(.97,.80,.50),smoothstep(1.12,1.5,a)); s=mix(s,vec3(.88,.52,.33),smoothstep(1.45,1.8,a));
  c=mix(c,vec3(.98,.78,.56),smoothstep(0.,.5,uSabah)); float sm=smoothstep(.4,1.,uSabah); c=mix(c,s,sm); float gc=4.*sm*(1.-sm); c=mix(c,mix(vec3(1.,.90,.70),vec3(.96,.60,.44),smoothstep(.75,1.5,a)),.5*gc);
  vec2 b=vec2(n.x,n.z)/(.35+abs(n.y))*vec2(2.2,3.6); b+=vec2(n2(b*1.3+4.),n2(b*1.3+17.))*.9; float bu=0.,am=.5; vec2 qb=b*1.5+uTime*.02; for(int i=0;i<5;i++){ bu+=am*n2(qb); qb=mat2(.8,.6,-.6,.8)*qb*2.03+7.; am*=.5; }
  c=mix(c,mix(mix(vec3(.98,.74,.50),vec3(1.,.95,.85),uSabah),vec3(.90,.47,.38),.85*gc),smoothstep(.47,.74,bu)*smoothstep(.10,.34,a)*mix(.34,.62,max(uSabah,gc)));
  return c;
}
vec3 agacRenk(vec2 p,float ry){ float c=sqrt(max(0.,1.-ry*ry)); float gr=n2(vec2(p.x*.05,p.y*1.6+3.))*.5+n2(vec2(p.x*.4,p.y*5.))*.2; return vec3(.42,.25,.14)*(.35+.75*c*(.7+.3*ry))*(.75+gr); }
void main(){
  vec2 fc=gl_FragCoord.xy; vec2 q=(fc-uC)/uF;
  float ct=cos(uT),st=sin(uT);
  vec3 d=vec3(q.x,st+q.y*ct,-ct+q.y*st);
  vec3 bgw=uBg, dn=normalize(d), gk=uBg;
  if(uGlow>.001){ gk=gok(dn); float yl=h2(floor(fc/3.)); gk+=step(.9985,yl)*smoothstep(.9,1.4,acos(clamp(dn.y,-1.,1.)))*.5*(1.-uSabah); }
  if(d.z>-.0008){ o=vec4(mix(uBg,gk,uGlow),1.); return; }
  float t=uE.z/-d.z; vec2 p=uE.xy+d.xy*t;
  vec2 fw=vec2(t/uF, uE.z/(uF*d.z*d.z)); float ppk=1./fw.x;
  vec2 cell=floor(p),f=p-cell;
  float det=smoothstep(2.2,6.5,1./max(fw.x,fw.y));
  // zemin: düz dokuma
  vec2 g=p*vec2(.5,.5); float wv=mix(.5,abs(sin(g.x*3.1416+floor(g.y)*3.1416)),smoothstep(3.,9.,ppk));
  vec3 back=bgw*(.86+.16*wv)*(.94+.12*n2(p*.05));
  float ex=max(-p.x,p.x-240.);
  if(ex>0.) back*=1.-.5*exp(-ex*.09);
  back=mix(back,gk,uGlow);
  vec3 col=back;
  float jit=(h1(cell.x*1.37)-.5)*1.4+(n1(cell.x*.05)-.5)*3.4;
  float FW=uW>=uH?uH+20.:floor(uW)+step(p.x,240.*fract(uW))+jit*smoothstep(0.,14.,uH-uW)*smoothstep(-2.,10.,uW);
  if(uEl.y>0.&&uW<uH){ float ed=(p.x-uEl.x)/15.; FW+=uEl.y*exp(-ed*ed); }
  float gu=uW+46.+(uKes.y>uKes.x?max(0.,-9.-uKes.x)*1.7:0.); // gücü ağacı; kesim bitince yukarı kaçar
  bool inx=p.x>=0.&&p.x<240.;
  if(inx){
    bool wov=cell.y<floor(FW)&&cell.y>=0.&&cell.y<uH;
    if(uDis<1.&&h2(cell+3.)*.18+clamp(cell.y/24.,0.,1.)*.82>=uDis) wov=false;
    vec3 deep=mix(back*.42,gk,uGlow*.92); // asılınca eksik ilmeklerden gök görünür
    bool loom=(p.y>=0.||uCut<.5)&&(p.y<uH||uCut<.5);
    vec4 k=vec4(0.);
    vec2 ps=p; float tk=floor(uTime*6.)/6.;
    if((p.y>2200.&&p.y<2221.&&p.x>58.&&p.x<79.)||(p.y>2196.&&p.y<2217.&&p.x>122.&&p.x<139.)) ps.x+=floor(sin(cell.y*.55-tk*3.)*1.3+.5); // çayın buharı
    if(p.y>2375.&&p.y<2436.&&p.x>22.&&p.x<218.) ps.y-=step(.5,fract(uTime*1.9+(p.x<76.?.5:0.))); // halay: çalgıcılar düm'de, oyuncular tek'te bir ilmek zıplar
    if(wov) k=tx(ps,fw);
    if(wov&&p.y>2448.&&p.y<2464.&&k.r>k.b*1.15&&k.r>.5) k.rgb*=.62+.62*step(.4,fract(uTime*.9+h1(floor(p.x/9.))));
    if(wov&&p.y>1586.&&p.y<1657.&&k.b>k.r&&h2(vec2(cell.x,cell.y+floor(uTime*(4.+3.*h1(cell.x))))*1.7+9.)>.992) k=vec4(.965,.94,.894,1.); // kağnıya yağan kar
    if(loom){
      float ao=0.;
      if(k.a<.99&&1./fw.y>1.){ ao=tx(p+vec2(-.9,1.6),fw*1.5).a*step(p.y+1.6,FW)*.75; }
      if(k.a<.995) col=warps(p,ppk,deep,wov?1.:0.)*(1.-ao*.62)*(wov?.74:1.);
      if(!wov&&p.y>=FW-1.) col*=mix(.72+.28*smoothstep(0.,9.,p.y-FW),1.,clamp((gu-uW-46.)/300.,0.,1.));
      // gücü ağacı
      float gy=gu-5.-p.y; if(gy>0.&&gy<12.){ float g1=thr(p.x-.25,1.,ppk)*smoothstep(12.,9.,gy); col=mix(col,vec3(.88,.79,.58)*(.62+.38*abs(sin(p.y*2.4+floor(p.x))))*(.6+.4*smoothstep(0.,4.,gy)),g1*.8*det+g1*.35*(1.-det)); }
      if(p.y>=uH&&uKes.y>uKes.x){ float kt=floor(p.x*2.),ic=min(p.x-uKes.x,uKes.y-p.x)+(h1(kt)-.5)*7.; if(ic>0.&&p.y>uH+6.+5.*h1(kt+3.)&&p.y<uH+15.+ic*2.8+9.*h1(kt+7.)) col=back; } // kesilen çözgü: altı saçak, üstü yukarı sıçrar
      float ry=(p.y-gu)/5.; if(abs(ry)<1.){ col=agacRenk(p,ry); }
      else if(ry<-1.&&ry>-2.4) col*=.55+.45*smoothstep(-1.,-2.4,ry);
    } else {
      // saçak
      float e=p.y<0.?-p.y:p.y-uH; float gi=floor(p.x/8.),gx=fract(p.x/8.)-.5; float L=24.+5.*h1(gi+.5);
      float sway=(h1(gi)-.5)*.5*smoothstep(6.,30.,e)+(n1(p.x*.8+gi)-.5)*.04; float w=e<6.?mix(.5,.13,smoothstep(0.,5.,e)):e<9.?.2*sqrt(max(0.,1.-(e-7.4)*(e-7.4)*.25))+.08:mix(.15,.34,smoothstep(9.,24.,e));
      float dd=abs(gx-sway); if(p.y<0.&&e<L&&dd<w){ float s=.62+.3*n1((gx-sway)/w*5.+gi*7.)+.18*sin(((gx-sway)/w*9.+e*.12)); vec3 iv=vec3(.84,.78,.65)*s; if(e>6.&&e<9.) iv*=1.12-.3*abs(e-7.4); col=mix(back,iv,smoothstep(w,w*.8,dd)*(1.-smoothstep(L-3.,L,e))); }
      else if(p.y<0.&&e<L) col*=.9;
      if(p.y>=uH){ float ay=(p.y-uH-5.-(1.-uAs)*150.)/5.5; if(p.y<uH+3.+(1.-uAs)*(3.+5.*h1(floor(p.x*2.)+3.))) col=warps(p,ppk,deep,0.); if(abs(ay)<1.) col=agacRenk(p,ay); } // asıldığı sırık
    }
    if(k.a>.003){
      vec3 c=k.rgb/k.a; 
      float ab=(n1(p.y*.055+c.r*9.)-.5)*.17+(n1(cell.y*.83+c.b*5.)-.5)*.10;
      float hk=(h2(cell)-.5)*.17*smoothstep(1.,2.4,ppk);
      c*=1.+ab+hk; if(p.y>1853.&&p.y<1984.&&p.x>22.&&p.x<218.) c*=1.+.11*(1.-uGlow)*(sin(p.x*.052+p.y*.021-uTime*1.5)+.5*sin(p.x*.09-p.y*.03-uTime*2.1)); c=mix(c,c*vec3(1.04,1.,.94),ab*3.);
      // hav: ilmek başına iki uç
      float u=(fract(f.x*2.)-.5)*2.; float v=f.y;
      float dome=sqrt(max(0.,1.-u*u*.82)); float edge=smoothstep(0.,.22,v)*(.78+.22*smoothstep(1.,.55,v));
      float fib=.5; if(det>.01) fib=n2(vec2(p.x*19.+h2(cell)*9.,p.y*3.2))*.6+n2(vec2(p.x*41.,p.y*6.))*.4;
      float s=(.44+.66*dome*edge)*(.80+.42*fib)*(1.+.13*(-u)+.10*(v-.5));
      c*=mix(1.,s*1.13,det);
      float sh=n2(p*.021+uSheen)*.6+n2(p*.06-uSheen*1.7)*.4; c*=.93+.17*sh; c+=vec3(.05,.045,.035)*smoothstep(.55,.95,sh)*(.4+dot(c,vec3(.33)));
      col=mix(col,c,k.a);
    }
    // cephede kırkılmamış uzun iplikler
    if(uDis>.5&&uW<uH&&p.y<FW+2.&&p.y>FW-34.&&ppk>1.2){
      for(int i=7;i>=0;i--){
        float r=cell.y+float(i); if(r<0.||r>=floor(FW)) continue;
        float sx=(n1(p.y*.35+cell.x*3.1+r*1.7)-.5)*.32*float(i); float cx=floor(p.x+sx); if(cx<0.||cx>239.) continue;
        float age=FW-r; if(uDis<1.&&h2(vec2(cx,r)+3.)*.18+clamp(r/24.,0.,1.)*.82>=uDis) continue; float L=smoothstep(.5,1.,uDis)*7.5*exp(-age*.11)*(.45+.8*h2(vec2(cx,r)));
        float dist=r+.2-p.y; if(dist<0.||dist>L) continue;
        vec4 kk=texelFetch(uTex,ivec2(int(cx),int(r)),0); if(kk.a<.5) continue;
        float u=(fract((p.x+sx)*2.)-.5)*2.; float s=.55+.5*sqrt(max(0.,1.-u*u*.9)); s*=.82+.36*h2(vec2(cx,r)); s*=mix(1.1,.72,dist/L);
        col=kk.rgb*mix(.95,s*1.12,smoothstep(1.2,4.,ppk)); break;
      }
    }
  } else if(ex<2.6&&((p.y>=0.&&p.y<min(FW,uH)))){
    float u=(ex-1.3)/1.3; float s=sqrt(max(0.,1.-u*u)); col=vec3(.36,.09,.10)*(.45+.7*s)*(.85+.3*sin(p.y*4.+ex*2.)*det);
  } else if(uCut<.5){
    float ry=(p.y-gu)/5.; if(abs(ry)<1.&&ex<22.) col=agacRenk(p,ry);
  } else if(uCut>.5&&p.y>uH-1.){
    float ay=(p.y-uH-5.-(1.-uAs)*150.)/5.5, ip=abs(ex-12.); float rw=max(1.3,fw.x*.9); if(ay>0.) col=mix(col,vec3(.80,.72,.56)*(.5+.5*sqrt(max(0.,1.-ip*ip/(rw*rw))))*(.8+.2*sin(p.y*2.6+ex*2.)*det),1.-smoothstep(rw-fw.x*.5,rw+fw.x*.5,ip));
    if(abs(ay)<1.&&ex<20.) col=agacRenk(p,ay);
  }
  if(inx&&uEl.y>.05&&uW<uH){ float at=(p.y-FW-2.2)/1.2; if(abs(at)<1.&&p.x<uEl.x) col=mix(col,vec3(.92,.84,.70)*(.45+.55*sqrt(1.-at*at)),min(1.,uEl.y)); } // parmağa uzanan atkı
  // uzaklık pusu
  float fog=1.-exp(-max(0.,t-uE.z*4.)*.00017); fog=max(fog,smoothstep(5e3,2.4e4,t)); col=mix(col,gk,fog*uGlow);
  // önceki pano geri çekilir
  if(ex<2.6){ float sn=(1.-smoothstep(uAlt-26.,uAlt,p.y))*(1.-uGlow); col=col*(1.-.62*sn)+uBg*.10*sn; } // önceki pano: koyulur, rengi bozulmaz
  // yazı perdesi
  if(uScr.y>uScr.x){ float m=1.-smoothstep(uScr.x,uScr.y,fc.y); col=mix(col,uBg*(.92+.08*wv),m*.97); }
  if(uYan.y>uYan.x) col=mix(col,uBg*.9,.96*(1.-smoothstep(uYan.x,uYan.y,fc.x)));
  vec2 vq=fc/uRes-.5; col*=1.-.32*dot(vq,vq)*(1.-uGlow);
  col+=(h2(fc+fract(uTime))-.5)*.012;
  o=vec4(col,1.);
}
