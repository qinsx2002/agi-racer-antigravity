
#include <math>
in vec2 vUV;
uniform vec3 eye;
uniform mat4 invView;
uniform vec4 lensRay;
uniform bool probe;
out vec4 color;
void main(){
vec3 d=normalize(mat3(invView)*vec3((vUV*2.-1.+lensRay.zw)*lensRay.xy,-1.));
float altitude=max(0.,d.y);
vec3 c=mix(vec3(1.2,1.26,1.29),vec3(.493,.538,.565),smoothstep(.004,.261,altitude));
vec2 x=d.xz/(.17+altitude);
float deck=vnoise(x*1.61)+.38*vnoise(4.*x)-.72;
c*=1.+deck*.119;
vec3 north=normalize(vec3(-.211,.229,-.96));
vec3 arc=(d-north)*vec3(6.9,8.15,3.6);
vec3 east=(d-normalize(vec3(.022,.111,-.994)))*vec3(12.5,12.2,4.);
float daylight=(exp(-dot(arc,arc))+.72*exp(-dot(east,east)))*(.99+.21*deck);
for(int i=0;i<3;i++){
float layer=float(i),range=760.-layer*252.;
vec2 p=(eye.xz+d.xz*range)/range;
float rim=-p.x+.098*layer*p.y;
float rise=-.124+.193*smoothstep(.14,.64,rim);
float outcrop=1.-smoothstep(.02,.21,abs(rim-.647));
float h=rise+.121*fbm(p*5.4+19.*layer)-.048*layer+.044*outcrop;
float stand=smoothstep(.32,.68,vnoise(p*18.));
h+=.017*stand*vnoise(p*193.)+.006*vnoise(p*483.);
float depth=h-d.y-eye.y/range;
vec2 fold=vec2(p.x+.53*p.y+.41*d.y,d.y);
float wisp=.69*vnoise(fold*vec2(8.,16.)+layer)+.31*vnoise(fold*34.);
float veil=smoothstep(.08,.81,2.1*depth+.74*wisp+.13*stand);
vec3 rock=mix(vec3(.297,.342,.359),vec3(.098,.136,.123),.45*layer);
rock*=.81+.15*wisp+.18*vnoise(fold*vec2(171.,227.));
rock=mix(rock,vec3(.53,.625,.646),veil*(.78-.17*layer));
float edge=.005+.017*wisp;
float ridge=smoothstep(-edge,edge,depth);
ridge*=mix(.43,1.,smoothstep(-.075,.074,rim-.47+.23*depth-.14*wisp));
c=mix(c,rock,ridge);
daylight*=1.-ridge;
}
color=vec4(c,probe?daylight:0.);
}