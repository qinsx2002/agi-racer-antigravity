
#include <math>
#include <printCurve>
uniform vec2 shift;
#include <lensFocus>
uniform mat4 previousClip;
uniform vec2 lens;
uniform float shutter;
vec2 roadTravel(vec2 q,float z){
if(shutter==0.)return vec2(0.);
vec2 axis=(2.*q-1.+shift)*lens;
vec3 ray=(previousClip*vec4(axis,-1.,0.)).xyw;
vec3 parallax=previousClip[3].xyw;
vec3 guess=ray+parallax*max(1./z,1./8.);
vec2 sweep=(guess.xy-(2.*q-1.)*guess.z)/pixel;
vec2 along=sweep/max(length(sweep),.0001)*pixel;
vec4 depth=vec4(textureLod(scene,q-along*4.,2.3).a,
textureLod(scene,q+along*4.,2.3).a,
textureLod(scene,q-along*12.,3.4).a,
textureLod(scene,q+along*12.,3.4).a);
float closeZ=max(max(depth.x,depth.y),.87*max(depth.z,depth.w));
float invZ=mix(closeZ/nearPlane,max(1./z,closeZ/nearPlane),.29);
vec3 old=ray+parallax*invZ;
if(old.z<=0.)return vec2(0.);
return (.5+.5*old.xy/old.z-q)*shutter;
}
vec3 movingRoad(vec2 q,vec3 sharp,float z,float pupil2){
vec2 travel=roadTravel(q,z);
float span=length(travel/pixel);
float discLod=clamp(.5*log2(max(1.,1.12*pupil2)),0.,2.);
if(span<3.&&pupil2>1.)
sharp=mix(sharp,textureLod(scene,q,discLod).rgb,smoothstep(1.,2.5,pupil2));
if(span<.7)return sharp;
float lengthPx=min(span,.052*min(1./pixel.x,(16./9.)/pixel.y));
travel*=lengthPx/span;
float pairs=clamp(.5*lengthPx,2.,7.);
float stepPx=lengthPx/(2.*pairs);
float lod=clamp(.5*log2(1.12*pupil2+.51*sq(stepPx)),.14+.35*min(1.,pupil2),3.35);
vec3 total=vec3(0.);
float weight=0.;
for(int i=-6;i<=6;i++){
if(abs(float(i))>=pairs)continue;
float t=float(i)/pairs;
vec2 uv=q+travel*(.5*t);
vec2 margin=min(uv,1.-uv)/pixel;
float k=(1.-sq(t*t))*smoothstep(-.5,.5,min(margin.x,margin.y));
total+=k*textureLod(scene,uv,lod).rgb;
weight+=k;
}
return mix(sharp,total/weight,smoothstep(.7,3.,span));
}
in vec2 vUV;
uniform sampler2D occlusion;
out vec4 color;
float contactLight(float z,vec4 neighbours){
float centre=textureLod(occlusion,vUV,0.).r;
if(textureSize(occlusion,0).x!=textureSize(scene,0).x||z<nearPlane/64.)return centre;
vec4 k=.56*(1.-smoothstep(.015,.065,abs(neighbours-z)/z));
vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
vec4 taps=vec4(textureLod(occlusion,vUV+dx,0.).r,textureLod(occlusion,vUV-dx,0.).r,
textureLod(occlusion,vUV+dy,0.).r,textureLod(occlusion,vUV-dy,0.).r);
return (centre+dot(k,taps))/(1.+dot(k,vec4(1.)));
}
void main(){
vec4 centre=textureLod(scene,vUV,0.);
float z=nearPlane/max(.00001,centre.a);
float pupil2=min(6.25,sq(discRadius(z)*(1.+.65*smoothstep(10.,42.,z))));
vec3 x=centre.rgb;
vec4 n=textureLod(scene,vUV+vec2(pixel.x,0.),0.);
vec4 s=textureLod(scene,vUV-vec2(pixel.x,0.),0.);
vec4 w=textureLod(scene,vUV+vec2(0.,pixel.y),0.);
vec4 e=textureLod(scene,vUV-vec2(0.,pixel.y),0.);
vec3 local=(n+s+w+e).rgb*.25;
float edge=smoothstep(.032,.26,abs(lum(local)-lum(x)));
x=mix(x,local,.145+.30*edge+(.41-.21*edge)*min(1.,pupil2));
x=movingRoad(vUV,x,z,pupil2);
float visibility=contactLight(centre.a,vec4(n.a,s.a,w.a,e.a));
x*=mix(.52+.48*visibility,1.,smoothstep(.22,.66,lum(x)));
color=vec4(filmK(x,.815,.69),1.);
}