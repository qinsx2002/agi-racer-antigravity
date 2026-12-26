
#include <math>
uniform sampler2D stock,hideRelief;
out vec4 color;
float grain(vec2 p,vec2 count){
vec2 i=floor(p*count),u=fract(p*count),j=mod(i+1.,count);
u=u*u*(3.-2.*u);
return mix(mix(hash12(i),hash12(vec2(j.x,i.y)),u.x),
mix(hash12(vec2(i.x,j.y)),hash12(j),u.x),u.y)-.5;
}
float fabric(vec2 p,bool nap){
vec2 at=vec2(nap?.75:.25,.75)+(p-.5)*.399;
return lum(textureLod(stock,at,1.).rgb)-(nap?.484:.28);
}
float swatch(vec2 p,bool nap){
vec2 q=fract(p+.1)-.1,w=1.-smoothstep(-.1,.1,q);
return mix(mix(fabric(q,nap),fabric(q+vec2(1,0),nap),w.x),
mix(fabric(q+vec2(0,1),nap),fabric(q+1.,nap),w.x),w.y);
}
vec3 finish(vec2 point,int tile){
vec2 p=fract(point);
float fine=grain(p,vec2(137,133));
float pore=textureLod(hideRelief,1.-abs(2.*p-1.),1.6).b-.5;
if(tile==0){
float thread=swatch(p,false);
float gather=grain(p,vec2(6,23));
return vec3(4.12*thread+.26*fine+1.83*gather,.76-.72*thread,
1.92*thread+.23*gather+.22*pore);
}
if(tile==1||tile==2){
float nap=swatch(p,true);
float comb=grain(p,vec2(42,16));
float fluff=grain(p,vec2(81,73));
if(tile==1)
return vec3(2.67*nap+.49*fluff+.66*comb+.48*pore,
.77-.25*comb-.41*nap,1.52*nap+.22*comb+.17*fluff+.41*pore);
return vec3(1.63*nap+.32*fluff+.35*comb+.74*pore,
.52-.23*comb-.46*pore,1.31*nap+.13*comb+.41*pore);
}
if(tile==3){
vec2 cord=p*vec2(38,26);
float warp=cos(TAU*cord.x),weft=cos(TAU*cord.y);
float twist=sin(PI*cord.y)*sin(PI*cord.x);
float rib=.22*warp+.08*weft+.19*twist;
return vec3(rib+.17*fine,.55-.17*rib,.53*rib+.18*fine);
}
if(tile==4){
vec2 tow=mat2(16.,12.,-12.,16.)*p;
float face=step(2.,mod(floor(tow.x)-floor(tow.y),4.));
float across=mix(tow.x,tow.y,face);
float crest=.5-.5*cos(TAU*across);
return vec3(.29*crest+.037*cos(TAU*4.*across)+.059*fine,
.34-.081*crest+.049*face,.39*(face-.5)+.16*(crest-.5)+.11*fine);
}
if(tile==5){
float pebble=grain(p,vec2(65,72));
return vec3(.34*pebble+.21*fine+.58*pore,
.65-.17*pebble,.15*pebble+.18*pore);
}
if(tile==6){
float brush=grain(p,vec2(9,142))+.72*grain(p,vec2(4,56));
return vec3(.317*brush+.117*fine,.33-.23*brush,.18*brush);
}
float peel=grain(p,vec2(46,52));
return vec3(.162*peel+.062*fine,.285-.072*peel,.034*peel);
}
void main(){
ivec2 cell=ivec2(gl_FragCoord.xy)/256;
int tile=cell.x+4*cell.y;
vec2 p=(gl_FragCoord.xy-vec2(cell)*256.-16.)/224.;
vec2 d=vec2(1./224.,0.);
vec3 f=finish(p,tile);
vec2 slope=.5*vec2(finish(p-d,tile).x-finish(p+d,tile).x,
finish(p-d.yx,tile).x-finish(p+d.yx,tile).x);
color=vec4(.5+.5*slope,sq(f.y)+.37*dot(slope,slope),.5+f.z);
}