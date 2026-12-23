#version 300 es
precision highp float;
in vec3 vN,vP,vCol; in vec2 vS; flat in vec2 vI;
uniform float uGrow,uDis,uTw; uniform vec3 uE,uBg; uniform vec4 uPer; // alt perde y0,y1 · yan perde x0,x1
out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){
  if(vS.x>uGrow) discard;
  if(h2(vI+3.)*.18+clamp(vI.y/24.,0.,1.)*.82<uDis) discard;
  vec3 N=normalize(vN); vec3 V=normalize(uE-vP); vec3 L=normalize(vec3(-.45,.62,.75));
  float a=vS.y+vS.x*uTw; float ply=abs(sin(a*1.5)); // üç kat büküm
  float groove=smoothstep(0.,.55,ply);
  float fb=n2(vec2(a*9.+vS.x*30.,vS.x*26.))*.55+n2(vec2(a*23.+vS.x*70.,vS.x*60.))*.45;
  float df=max(0.,dot(N,L)*.82+.18); float rim=pow(clamp(1.-dot(N,V),0.,1.),2.5);
  float depth=smoothstep(-.42,.34,vP.z);
  vec3 c=vCol*(.24+1.02*df)*(.55+.45*groove)*(.72+.56*fb)*mix(.36,1.06,depth);
  c+=vCol*rim*.30*fb; c+=vec3(.10,.09,.07)*pow(max(0.,dot(reflect(-L,N),V)),14.)*groove;
  float m=0.; if(uPer.y>uPer.x) m=1.-smoothstep(uPer.x,uPer.y,gl_FragCoord.y); if(uPer.w>uPer.z) m=max(m,.93*(1.-smoothstep(uPer.z,uPer.w,gl_FragCoord.x)));
  o=vec4(mix(c,uBg*.9,m*.96),1.);
}
