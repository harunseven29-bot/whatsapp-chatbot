#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aS; // boy, açı
layout(location=3) in vec3 iO; layout(location=4) in vec3 iC;
uniform vec2 uC,uRes; uniform float uF,uT; uniform vec3 uE; uniform float uKal;
out vec3 vN,vP,vCol; out vec2 vS; flat out vec2 vI;
void main(){
  vec3 w=aP+aN*uKal+iO; vec3 r=w-uE; float ct=cos(uT),st=sin(uT);
  float x=r.x, y=r.y*ct+r.z*st, z=r.y*st-r.z*ct; // z ileri
  vec2 px=uC*z+vec2(x,y)*uF;       // piksel*z
  vec2 nd=px/uRes*2.-z;
  gl_Position=vec4(nd,(z*1.002-.2),z);
  vN=aN; vP=w; vS=aS; vCol=iC; vI=iO.xy;
}
