
vec3 hideLight(float a,float NL,float nhs,float nvs,float nls,float VH){
float sh=1.;
vec3 spec;
#include <hideSpecular>
return spec;
}
vec4 hideSample(vec2 p,vec2 dx,vec2 dy){
vec4 s=textureGrad(hideRelief,p,dx,dy)-.5;
s.xy*=1.-2.*mod(floor(p),2.);
return s;
}
void hideFinish(vec3 p,vec3 dx,vec3 dy,float detail,inout vec3 base,inout float rough,inout vec3 ns){
vec3 n=transpose(mat3(model))*ns;
vec3 w=n*n;
w*=w;
w/=max(.01,w.x+w.y+w.z);
p*=5.36;dx*=5.36;dy*=5.36;
vec4 a=hideSample(p.yz,dx.yz,dy.yz);
vec4 b=hideSample(p.zx,dx.zx,dy.zx);
vec4 c=hideSample(p.xy,dx.xy,dy.xy);
vec3 slope=w.x*vec3(0.,a.xy)+w.y*vec3(b.y,0.,b.x)+w.z*vec3(c.xy,0.);
vec2 grain=a.zw*w.x+b.zw*w.y+c.zw*w.z;
base*=max(.36,1.+1.86*grain.x);
rough=clamp(.539-.67*grain.y,.47,.68);
ns=normalize(ns+mat3(model)*(slope-n*dot(n,slope))*1.24);
}
