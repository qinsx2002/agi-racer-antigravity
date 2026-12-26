
vec3 displayLight(vec3 flux){
flux=max(vec3(0.),flux);
return rallyDisplay(flux);
}
vec3 glassShadow(mat3 beams,vec3 delta,float radius){
float d2=max(1.,dot(delta,delta));
vec3 along=delta*beams;
vec3 width=max(vec3(3.),along*vec3(.55,.68,.53));
vec3 outer=radius+width,inner=max(vec3(0.),radius-width);
vec3 missed=smoothstep(inner*inner,outer*outer,d2-along*along);
return 1.-(1.-missed)*smoothstep(0.,radius,along)*
min(vec3(.94),radius*radius/(width*width));
}
vec3 glassImage(vec3 r,float rough,vec3 clear,vec3 left,vec3 upper,vec3 right){
float cone=.035+.46*rough*rough;
float rake=r.y-1.14*r.z;
float t=max(1.,1562.-P.y+1.14*P.z)/max(.025,rake);
vec3 hit=P+t*r;
float edge=min(min(hit.x+620.+.24*hit.y,1118.-.26*hit.y-hit.x),
min(485.-hit.y,hit.y+156.));
float front=smoothstep(-cone,cone,edge/t)*smoothstep(0.,.18,rake);
float dir=r.x<0.?-1.:1.;
float s=max(1.,dir<0.?P.x+775.:1100.-P.x);
s/=max(.025,abs(r.x));
vec2 pane=P.yz+r.yz*s;
float rim=min(min(pane.x+216.,424.-pane.x),min(pane.y+1298.-.64*pane.x,-94.-pane.y));
float flank=smoothstep(-cone,cone,rim/s)*smoothstep(.12,.47,abs(r.x));
vec2 at=.5+vec2(.49,.872)*r.xy/max(.39,-r.z);
vec3 view=textureLod(light,clamp(at,.008,.992),1.1+5.6*rough).rgb;
vec3 sky=mix(view,upper,smoothstep(.92,1.54,at.y));
vec3 side=dir<0.?left*clear.x:right*clear.z;
return (sky+upper*.18)*front*clear.y+
side*(1.-front)*flank*(.26+1.27*smoothstep(-.12,.46,r.y));
}
float clothStock(vec2 p,vec2 dx,vec2 dy,bool suede){
float size=max(length(dx),length(dy));
vec2 mirror=1.-abs(mod(p,2.)-1.);
vec2 at=vec2(suede?.524:.024,.524)+.452*mirror;
vec2 scale=sign(1.-mod(p,2.))*.452*min(1.,.018/max(.00001,size));
float y=lum(textureGrad(stock,at,dx*scale,dy*scale).rgb);
return (y-(suede?.484:.28))*(1.-smoothstep(.012,.03,size));
}
vec4 reliefAt(int tile,vec2 p,vec2 dx,vec2 dy){
vec2 size=vec2(1024.,512.);
vec2 origin=256.*vec2(tile%4,tile/4)+16.;
float extent=max(length(dx),length(dy))*224.;
vec2 scale=(224./size)*min(1.,8./max(.01,extent));
vec4 f=textureGrad(relief,(origin+fract(p)*224.)/size,dx*scale,dy*scale);
vec2 slope=f.xy*2.-1.;
float resolved=1.-smoothstep(7.,14.,extent);
return vec4(slope*resolved,sqrt(max(.032,f.z-.37*dot(slope,slope))),(f.w-.5)*resolved);
}
vec3 weaveNormal(vec3 n,vec3 px,vec3 py,vec2 gx,vec2 gy,vec2 slope){
vec3 t=px*gy.y-py*gx.y,b=py*gx.x-px*gy.x;
t-=n*dot(n,t);
t*=sign(gx.x*gy.y-gx.y*gy.x)*inversesqrt(max(1.e-18,dot(t,t)));
vec3 v=cross(n,t);
v*=sign(dot(v,b)*(gx.x*gy.y-gx.y*gy.x));
return normalize(n+t*slope.x+v*slope.y);
}
vec2 castRelief(int tile,float repeats,vec3 p,vec3 dx,vec3 dy,inout vec3 ns){
vec3 local=transpose(mat3(model))*ns;
vec3 w=local*local;
w*=w;
w/=max(.001,w.x+w.y+w.z);
p*=repeats; dx*=repeats; dy*=repeats;
vec4 a=reliefAt(tile,p.yz,dx.yz,dy.yz);
vec4 b=reliefAt(tile,p.zx,dx.zx,dy.zx);
vec4 c=reliefAt(tile,p.xy,dx.xy,dy.xy);
vec3 slope=mat3(model)*(w.x*vec3(0.,a.xy)+w.y*vec3(b.y,0.,b.x)+w.z*vec3(c.xy,0.));
ns=normalize(ns+slope-ns*dot(ns,slope));
return a.zw*w.x+b.zw*w.y+c.zw*w.z;
}
void main(){
int m=material;
vec3 V=normalize(-P), n=normalize(N+vec3(1.e-7));
if(assembly==7){
vec3 axis=model[1].xyz;
vec3 rest=n-axis*n.y/axis.y;
n=normalize(vec3(rest.x,(n.y/axis.y-dot(rest,axis))/axis.y,rest.z));
}
if(dot(n,V)<0.)n=-n;
vec3 base=paint.rgb, p=part*.001;
vec3 dx=dFdx(p),dy=dFdy(p);
vec3 px=dFdx(P),py=dFdy(P);
vec2 du=dFdx(uv),dv=dFdy(uv);
float footprint=max(length(dx),length(dy));
float detail=1.-smoothstep(.00074,.0024,footprint);
vec3 sky=textureLod(light,vec2(.57,.848),5.24).rgb;
vec3 leftBank=textureLod(light,vec2(.31,.738),4.31).rgb;
vec3 rightBank=textureLod(light,vec2(.89,.73),4.43).rgb;
float side=smoothstep(-490.,715.,P.x);
float windowWeight=.317+.47*side;
vec3 banks=mix(leftBank,rightBank,windowWeight);
const float daylight=1.;
vec3 cloud=textureLod(light,vec2(.57+P.x*.00021,.981),4.65).rgb;
vec3 road=textureLod(light,vec2(.672,.511),4.77).rgb;
vec3 opening=textureLod(light,vec2(.64,.71),4.98).rgb;
float meter=lum(.45*opening+.35*sky+.20*road);
float adapt=clamp(.182/(.02+meter),.48,1.46);
vec2 clearSky=max(vec2(0.),canopy-.25);
vec3 diffuseSky=vec3(.874,.993,1.052);
if(assembly!=3&&m!=40){
vec2 edge=max(vec2(0.),vec2(lum(leftBank),lum(rightBank))-.158);
vec2 limit=1.+1.97*edge*smoothstep(.59,1.16,adapt);
leftBank/=limit.x;
rightBank/=limit.y;
adapt/=1.+1.68*(edge.x+edge.y)*smoothstep(.58,1.13,adapt);
}
vec3 leftWindow=.81*leftBank+diffuseSky*(.026+.356*clearSky.x);
vec3 rightWindow=.81*rightBank+diffuseSky*(.026+.356*clearSky.y);
vec3 incoming=mix(leftWindow,rightWindow,windowWeight)+.041*sky+.083*road;
vec3 overcast=mix(incoming,lum(incoming)*diffuseSky,.66)*(2.05*adapt);
vec3 ambient=overcast;
float nv=max(.025,dot(n,V));
float gapAhead=max(0.,forwardSky-.5*(canopy.x+canopy.y));
float crown=smoothstep(.59,1.39,adapt);
vec3 dome=overcast*(1.15+.51*crown)+diffuseSky*(.033+.052*crown+
gapAhead*adapt*(.24+.88*crown));
float clearing=smoothstep(.38,.96,lum(dome));
float cover=.5*(canopy.x+canopy.y);
float back=smoothstep(.37,.91,rearSky)*smoothstep(.055,.46,rearSky-cover)
*(1.-smoothstep(.38,.67,cover))*(1.-smoothstep(.42,.64,forwardSky));
if(m==5||m==23){
float on=m==23?step(uv.x,rpm):1.;
color=vec4(displayLight(base*(.016+on*(.38+.56*nv))),1.);
return;
}
if(m>=33&&m<=36){
vec2 at=uv;
if(m==33)at+=gear<0.?vec2(.75):vec2((gear-1.)*160./1024.,0.);
if(m==36)at+=uv.x<.75?heat.x*vec2(.25,0.):heat.y*vec2(-.75,.125);
float mark=texture(ink,at).a;
if(mark<.06)discard;
vec3 print=m==35?vec3(.32,.35,.352)*displayLight(ambient)+.12:vec3(.814,.868,.892)*(m==34?.8:1.);
vec3 backing=vec3(.086,.104,.114);
if(m==35){
print*=.86+.44*clearing;
print+=vec3(.265,.275,.28)*back;
}
else backing+=.042*dome;
color=vec4(mix(backing,print,mark),1.);
return;
}
if(m==32){
vec3 pane=vec3(.096,.135,.172)+.125*displayLight(ambient)*(uv.y+.1);
color=vec4(pane+.044*dome*(.28+uv.y),1.);
return;
}
bool garment=m==41||m==42||m==43;
bool metal=m==1, cloth=m==29||m==30||garment, hide=m==4;
float rough=metal?.33:m==3?.18:.62;
vec3 ns=n;
vec3 wn=abs(transpose(mat3(model))*n);
vec2 st=wn.y>max(wn.x,wn.z)?p.xz:(wn.x>wn.z?p.zy:p.xy);
if(hide)hideFinish(p,dx,dy,detail,base,rough,ns);
bool strap=assembly==2&&m==30&&paint.r>paint.g*2.;
bool wheelSuede=assembly==1&&m==29;
if(assembly!=3&&m!=40&&!hide){
int tile=wheelSuede?2:(strap||m==43)?3:(m==41||m==30)?0:
(m==29||m==42)?1:m==31?4:metal?6:m==3?7:5;
vec2 response;
if(m==41||m==43||strap||wheelSuede){
vec2 repeatUV=wheelSuede?vec2(10.,1.):strap?vec2(1.,9.44):
m==43?vec2(.106,.019):vec2(assembly==4?6./.441:5./.342,13.9);
vec2 gx=du*repeatUV,gy=dv*repeatUV;
vec4 f=reliefAt(tile,uv*repeatUV+vec2(.231,.124),gx,gy);
if(m==43){
float cord=abs(uv.x-.5)-.264;
float span=max(.066,.76*(abs(du.x)+abs(dv.x)));
float d=cord/span;
f.x+=.026*sign(uv.x-.5)*d*exp(-d*d)/span;
}
ns=weaveNormal(n,px,py,gx,gy,f.xy);
response=f.zw;
}else{
float repeatAt=m==29?5.87:m==42?8.4:m==30?13.3:m==31?15.75:metal?10.3:13.7;
response=castRelief(tile,repeatAt,p,dx,dy,ns);
}
rough=response.x;
float wear=vnoise3(p*vec3(39.,46.,27.))-.5;
float mark=response.y;
if(cloth){
mark+=wear*(garment?.36:.19);
rough-=.18*wear+(m==42?.077:0.);
if(assembly==0&&m==29&&paint.g>.12){
vec2 bed=vec2(p.x,p.y-p.z);
float comb=vnoise(bed*vec2(6.4,16.)+wear*.29)-.5;
mark=.52*mark+.28*comb;
rough-=.17*comb;
ns=normalize(mix(n,ns,.58)+vec3(.018*comb,0.,.029*comb));
}
}else if(metal){
rough+=.18*wear-.172*base.g;
if(assembly==1&&paint.g>.38){
float a=round(atan(part.x,part.y)*6./TAU)*TAU/6.;
vec2 centre=vec2(sin(a),cos(a))*42.;
vec2 off=part.xy-centre;
float use=hash12(floor(centre+.5));
float head=1.-smoothstep(4.5,6.,length(off));
float turn=TAU*use;
vec2 cut=vec2(cos(turn),sin(turn));
vec3 machining=mat3(model)*vec3(cut,0.);
ns=normalize(ns+(machining-ns*dot(ns,machining))*
(.122*head*clamp(dot(cut,off),-1.,1.)));
mark-=head*(.22+.49*use);
rough+=head*(.01+.24*use);
}
}
base*=clamp(1.+mark,.55,1.49);
rough=clamp(rough,.18,.94);
nv=clamp(dot(ns,V),.025,1.);
if(m==43){
vec2 width=max(abs(du)+abs(dv),vec2(.01));
float fromCord=abs(uv.x-.5);
float span=max(.049,.57*width.x);
float edge=abs(fromCord-.264);
float row=(1.-smoothstep(.11*span,1.47*span,edge))*.049/span;
float dash=mix(.69,.5+.5*cos(uv.y*1.797),1.-smoothstep(.7,2.2,width.y));
base*=.73+.42*exp2(-47.*fromCord*fromCord);
base+=row*dash*(.033+base*.52);
}
}else if(hide||cloth){
bool nap=m==29;
mat3x2 cut=nap?mat3x2(2.22,.0,.32,1.67,-.41,2.64):
mat3x2(6.14,1.54,-1.03,5.58,4.62,-3.78);
vec2 at=cut*p+vec2(.175,.36),gx=cut*dx,gy=cut*dy;
float pile=clothStock(at,gx,gy,nap);
float tooth=clothStock(at+vec2(.0019,.00092),gx,gy,nap)-pile;
base*=clamp(1.+(nap?1.48:1.72)*pile,.58,1.54);
vec3 tangent=mat3(model)*normalize(vec3(cut[0].x,cut[1].x,cut[2].x));
ns=normalize(ns+cross(n,tangent)*tooth*.94);
rough=clamp(rough+.32*pile,.41,.91);
}
if(assembly==3&&(cloth||m==31)){
vec3 k=textureLod(hideRelief,st*4.7,clamp(log2(max(1.,footprint*3900.)),0.,5.)).rgb-.5;
float grain=k.b*1.8+(vnoise3(p*350.)-.5)*detail*.36;
float wave=vnoise3(p*vec3(18.,39.,35.))-.5;
if(m==31){
vec2 tow=mat2(.81,.586,-.586,.81)*st*315.;
float warp=step(2.,mod(floor(tow.x)-floor(tow.y),4.));
float fibre=cos(TAU*mix(tow.x,tow.y,warp));
grain=detail*(.55*warp-.23-.14*fibre)+k.b*.4;
rough=.313+.184*grain;
}else{
grain=.42*grain+.246*wave+.098*(vnoise3(p*vec3(39.,46.,17.))-.5);
rough+=m==29?.16:.09;
}
base*=clamp(1.+grain,.49,1.65);
ns=normalize(ns+vec3(k.xy,0.)*.24);
}
if(assembly==3&&metal){
float brush=(vnoise3(p*vec3(81.,857.,214.))-.5)*detail;
rough+=.164*brush-.175*base.g;
ns=normalize(n+vec3(0.,.11*brush,.037*brush));
}
vec3 ray=reflect(-V,ns);
vec2 coord=vec2(.49+.367*atan(ray.x,-ray.z),.591+.906*ray.y);
vec2 border=min(coord,1.-coord);
float aperture=smoothstep(-.026,.055,min(border.x,border.y))*
smoothstep(.275,.455,coord.y);
if(assembly==3&&(m==2||m==3)){
float az=atan(ray.x,-ray.z);
float fresnel=pow5(1.-nv);
if(m==2){
float wing=smoothstep(.229,.339,abs(uv.x-.5-az/7.2));
vec2 brow=vec2(.505+.325*az+.737*az*az*az,.554+.812*ray.y-.17*az*az);
vec2 temple=vec2(.498+.088*az,.766+.79*ray.y-.027*az*az);
vec2 front=mix(brow,temple,wing);
front.x+=.064*(ray.y-.28)+.00018*(P.x+330.);
vec2 axis=vec2(.00184,.00291);
float imprint=textureLod(film,front,0.).r;
vec2 ridge=vec2(textureLod(film,front+vec2(axis.x,0.),0.).r,
textureLod(film,front+vec2(0.,axis.y),0.).r)-imprint;
vec2 ripple=vec2(vnoise3(p*62.),vnoise3(p*91.+.27))-.5;
front+=ridge*.044+ripple*.008;
float farEdge=mix(.502,.76,wing);
float rail=smoothstep(-.56,-.31,az)*(1.-smoothstep(farEdge,farEdge+.13,az));
float elevation=ray.y-.089*sq(az+.08);
rail*=smoothstep(.077-.074*wing,.237-.066*wing,elevation)*(1.-smoothstep(.431,.578,ray.y));
float broadSky=smoothstep(.265,.532,lum(textureLod(light,vec2(.438,.821),4.2).rgb));
rail*=1.-.672*broadSky*smoothstep(.245,.52,nv);
float sidePane=smoothstep(.97,1.10,az)*(1.-smoothstep(1.56,1.85,az));
sidePane*=smoothstep(-.44,-.22,ray.y)*(1.-smoothstep(.18,.46,ray.y));
vec2 door=vec2(.946-.36*(az-1.03),.72+.58*ray.y);
front=mix(front,door,smoothstep(.89,1.04,az));
rail+=.047*sidePane;
front.y-=max(0.,front.y-.94)*.77;
vec2 image=clamp(front,.001,.999);
float glazing=rail;
vec3 sampleAt=textureLod(world,image,0.).rgb;
vec3 skyImage=textureLod(light,image,.19).rgb;
float cosIn=sqrt(1.-(1.-nv*nv)/sq(1.58));
float smoke=exp(-.636/cosIn);
float outer=.182+.818*fresnel,inner=.051+.949*fresnel;
float transit=smoke*(1.-outer)/(1.-outer*inner*smoke*smoke);
float transmission=transit*(1.-inner);
float reflectance=outer+transit*inner*smoke*(1.-outer);
vec3 incident=mix(rallyLinear(sampleAt),skyImage,.68);
float flank=smoothstep(.21,.263,abs(uv.x-.5-az/7.2));
vec2 farUV=vec2(.624+.204*az+.063*az*az,.674+.786*ray.y-.041*az*az);
vec3 farSky=textureLod(light,clamp(farUV,.005,.985),.38).rgb;
float overlap=smoothstep(.052,.342,lum(farSky)-lum(incident));
incident=mix(incident,farSky,flank*overlap);
float cloudGain=.47+4.72*smoothstep(.152,.536,lum(incident));
float weight=min(.985,reflectance*cloudGain);
vec3 reflected=incident*vec3(.925,.991,1.02)*(glazing*weight);
reflected+=ambient*(.0041*reflectance*(1.-glazing));
color=vec4(sqrt(max(reflected,vec3(0.))),1.-transmission);
return;
}
vec3 tint,coat;
{
float curve=.131*atan(p.x,-p.z);
vec2 tow=mat2(.805,.593,-.593,.805)*vec2(curve,p.y)*1260.;
float fibre=.5-.5*cos(TAU*mix(tow.x,tow.y,step(2.,mod(floor(tow.x)-floor(tow.y),4.))));
float weave=(1.-smoothstep(.00033,.00071,footprint))*(.5-fibre)*(1.-smoothstep(.025,.17,base.r));
float top=smoothstep(.027,.131,p.y);
float jaw=smoothstep(.003,.085,-p.y);
vec3 jawBounce=road*(.065+.13*smoothstep(-.12,.64,-n.z))*jaw;
vec3 sideBounce=.055*mix(leftBank,rightBank,.5+.5*n.x)*abs(n.x);
tint=(.00104+base*(ambient*sq(.402+.183*max(0.,n.y))+jawBounce+sideBounce))*
(1.+.317*weave)*(1.-.53*top);
float flank=smoothstep(.77,1.01,az)*(1.-smoothstep(1.54,1.81,az));
float front=smoothstep(-.65,-.28,az)*(1.-smoothstep(.69,.95,az));
float height=ray.y+.099*sin(az);
float roof=1.-smoothstep(.49,.83,height);
float edgeLight=exp2(-170.*sq(height-.577))+.44*exp2(-511.*sq(az-.765));
float sideLight=smoothstep(-.58,-.25,ray.y)*(1.-smoothstep(.25,.61,ray.y));
vec2 openingUV=vec2(.505+.43*az+P.x*.00052,.713+.565*height);
vec2 sideUV=vec2(.963-.48*(az-.8),.77+.574*ray.y);
vec3 through=textureLod(light,clamp(openingUV,.006,.986),1.6+1.7*nv).rgb;
vec3 along=textureLod(light,clamp(sideUV,.006,.99),2.1+1.5*nv).rgb;
vec3 window=through*(roof*front)+along*(sideLight*flank*.48);
float post=az-1.057+.19*ray.y;
vec3 glint=mix(cloud,sky,.38)*edgeLight*front+along*exp2(-740.*sq(post))*sideLight;
float rim=smoothstep(.027,.077,p.y)*exp2(-15.*sq(az+.18)-85.*sq(ray.y-.436));
vec2 crest=vec2(.558+.295*az,.666+.555*ray.y);
vec3 high=textureLod(light,clamp(crest,.007,.988),.55+2.7*nv).rgb;
float spec=rim*(.24+1.36*fresnel+.46*rim*rim)*smoothstep(.072,.458,lum(high));
float mouth=jaw*exp2(-180.*sq(az-.235)-16.*sq(ray.y+.166));
vec3 returnLight=road*(mouth*.212+.069*jaw*fresnel);
coat=(window*(.014+.208*fresnel)+glint*(.036+.201*fresnel)+spec*high+returnLight)*
vec3(.94,1.,1.034);
}
vec3 gloss=displayLight(tint+coat);
color=vec4(gloss,1.);
return;
}
vec3 L=normalize(vec3(-P.x*.00042+.21,.89,-.65)),H=normalize(L+V);
float nl=max(0.,dot(ns,L)),nh=max(0.,dot(ns,H)),vh=max(0.,dot(V,H));
if(m==37||m==38){
mat3 local=transpose(mat3(model));
vec3 nf=local*ns,vf=local*V,rf=reflect(-vf,nf);
vec3 key=normalize(vec3(.32,.61,-.79)+.33*local*L);
float nlRaw=dot(nf,key);
vec3 wrap=vec3(.49,.36,.294);
vec3 lambert=clamp((nlRaw+wrap)/(1.+wrap),0.,1.);
vec3 source=mix(sky,max(opening,cloud),.58);
vec3 cool=vec3(.956,.986,1.032);
vec3 soft=ambient/(.66+.64*lum(ambient));
vec3 bounce=soft*.070+road*.133*sat(.8-.58*nf.y);
vec3 scatter=cool*(bounce+(.228*soft+.189*source)*lambert);
vec3 tissue=mix(base,vec3(lum(base)),.081)*scatter*ao;
if(m==38){
vec2 centre=p.x>0.?iris.zw:iris.xy;
vec2 offset=p.xy*1000.-centre;
vec3 cornea=normalize(vec3(offset,-sqrt(max(1.,63.2-dot(offset,offset)))));
vec3 surface=normalize(mix(cornea,nf,smoothstep(5.2,7.7,length(offset))));
vec3 glint=reflect(-vf,surface);
vec3 reflected=mat3(model)*glint;
vec2 at=vec2(.548+.469*atan(reflected.x,-reflected.z),.676+.71*reflected.y);
float gap=smoothstep(-.12,.07,glint.y)*(1.-smoothstep(.36,.63,glint.y))*sat(-glint.z);
float visible=smoothstep(-.09,.19,-reflected.z);
vec3 reflection=textureLod(light,at,.77).rgb*visible;
vec2 catchRay=glint.xy-key.xy*.6;
float catchment=exp2(-35.*dot(catchRay,catchRay))*sat(-glint.z);
float coat=.036+.45*pow5(1.-nv);
tissue*=mix(1.8,1.07,smoothstep(5.6,9.2,length(offset)));
tissue+=sqrt(ao)*(reflection*coat*gap+max(source,soft*.47)*catchment*1.24);
}else{
float variation=(vnoise3(p*201.)-.5)*.125+(vnoise3(p*433.)-.5)*.112;
float pore=(vnoise3(p*1723.)-.5)*detail;
tissue*=1.+variation+vec3(.121,.192,.239)*pore;
float nose=1.-smoothstep(.011,.031,length(p.xy-vec2(0.,