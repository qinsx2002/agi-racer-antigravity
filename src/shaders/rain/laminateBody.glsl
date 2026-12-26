
vec3 throughVisor(vec3 background){
if(any(lessThan(vUV,visorRect.xy-pixel))||any(greaterThan(vUV,visorRect.zw+pixel)))return background;
vec2 e=pixel*vec2(.89,.39),g=pixel*vec2(-.39,.89);
vec4 lens=.31*textureLod(visor,vUV,0.)+.1725*(
textureLod(visor,vUV+e,0.)+textureLod(visor,vUV-e,0.)+
textureLod(visor,vUV+g,0.)+textureLod(visor,vUV-g,0.));
if(lens.a<=0.)return background;
vec3 behind=rallyLinear(background);
vec3 lightOut=lens.rgb*lens.rgb+(1.-lens.a)*behind;
return rallyDisplay(lightOut);
}
float contactPair(vec2 offset,float z,float mm,bool tissue){
vec2 stepPx=round(offset);
vec2 d=stepPx*pixel;
vec2 depth=vec2(textureLod(zCab,vUV+d,0.).r,textureLod(zCab,vUV-d,0.).r);
vec2 rise=(depth-z)*(50./(z*z));
vec2 range2=dot(stepPx,stepPx)*mm*mm+rise*rise;
vec2 horizon=rise*inversesqrt(range2)*(1.-smoothstep(625.,11664.,range2));
if(tissue){
vec2 a=vec2(textureLod(inside,vUV+d,0.).a,textureLod(inside,vUV-d,0.).a);
horizon*=mix(vec2(.09),vec2(1.),step(.0019,abs(a-253./255.)));
}
return max(0.,horizon.x+horizon.y-.095);
}
float cabinVisibility(float z,bool tissue){
float mm=50./(z*focalPixels);
vec2 a=vec2(.914,.406)*max(1.5,3.8/mm);
vec2 b=vec2(.56,.828)*max(2.7,12.6/mm);
float nearOcc=contactPair(a,z,mm,tissue)+contactPair(vec2(-a.y,a.x),z,mm,tissue);
float wideOcc=contactPair(b,z,mm,tissue)+contactPair(vec2(-b.y,b.x),z,mm,tissue);
return exp2(-.223*nearOcc-.147*wideOcc);
}
vec3 cabinEdge(vec4 foreground,vec3 background){
vec3 code=foreground.rgb+(1.-foreground.a)*background;
vec3 lit=rallyLinear(foreground.rgb/max(.01,foreground.a));
vec3 optical=rallyDisplay(mix(rallyLinear(background),lit,foreground.a));
return mix(code,optical,.34);
}
void main(){
vec4 cabin=texture(inside,vUV);
float z=texture(zCab,vUV).r;
float disc=min(1.25,aperture*max(0.,20.*focusDistance*z-1.));
float radius=1.+(cabin.a<.9?0.:.35*disc*disc);
vec2 e=vec2(.89,.39),g=vec2(-.39,.89);
vec2 de=e*pixel*radius,dg=g*pixel*radius;
vec4 a=texture(inside,vUV+de),b=texture(inside,vUV-de);
vec4 c=texture(inside,vUV+dg),d=texture(inside,vUV-dg);
vec4 soft=.31*cabin+.1725*(a+b+c+d);
vec2 grad=(a.a-b.a)*e+(c.a-d.a)*g;
if(abs(cabin.a-.5)>.4&&dot(grad,grad)>.14){
vec2 along=pixel*normalize(vec2(-grad.y,grad.x));
vec4 ends=textureLod(inside,vUV+along*1.4,0.)+textureLod(inside,vUV-along*1.4,0.)
+textureLod(inside,vUV+along*2.8,0.)+textureLod(inside,vUV-along*2.8,0.);
soft=mix(soft,.25*ends,.29);
}
if(soft.a>.991)soft.a=1.;
if(cabin.a>.9){
bool tissue=abs(cabin.a-253./255.)<.0019;
soft.rgb*=cabinVisibility(max(z,.0001),tissue);
vec3 rgb=soft.rgb;
if(soft.a<.996)rgb=cabinEdge(soft,texture(world,vUV).rgb);
color=vec4(rallyGrade(throughVisor(rgb)),1.);
return;
}
vec2 p=(vUV-.5)*extent*vec2(1.,-1.)+vec2(960.,540.)-shake;
vec2 v=(p-vec2(1133.,639.))*vec2(1.,-1.);
float along=dot(axis,v);
vec2 normal=vec2(axis.y,-axis.x);
float across=dot(normal,v);
vec3 exterior=texture(world,vUV).rgb;
vec3 result=exterior;
vec2 raw=texture(film,vUV).rg;
if(raw.r+raw.g>.002){
vec2 footprint=pixel*1.32;
vec2 l=texture(film,vUV-footprint*e).rg,r=texture(film,vUV+footprint*e).rg;
vec2 b=texture(film,vUV-footprint*g).rg,t=texture(film,vUV+footprint*g).rg;
vec2 layer=.268*raw+.183*(l+r+b+t);
vec2 cap=.76*((l.r-r.r)*e+(b.r-t.r)*g);
vec2 trace=.76*((l.g-r.g)*e+(b.g-t.g)*g);
vec2 tilt=cap+.31*trace;
vec2 delta=tilt*vec2(.052,.092);
vec3 bg=rallyLinear(exterior);
vec3 bent=texture(world,vUV-delta).rgb;
vec3 through=rallyLinear(bent);
vec3 bounce=textureLod(light,vUV-delta*1.86,1.86).rgb;
vec2 sky=vec2(.063+.874*vUV.x-.21*tilt.x,.902-.13*tilt.y);
vec3 local=textureLod(light,sky,2.55).rgb;
vec2 gap=vec2(.317+.39*vUV.x-.13*tilt.x,.94-.32*tilt.y);
vec3 rim=textureLod(light,gap,3.73).rgb;
float broad=smoothstep(.41,.75,layer.r-.13*length(tilt));
float upward=smoothstep(-.04,.29,tilt.y);
vec3 incident=mix(local,rim,.12+.29*upward+.23*broad);
float access=smoothstep(.012,.3,lum(incident));
vec3 cloud=max(incident,vec3(.073,.082,.091));
float crest=1.-smoothstep(.056,.64,length(tilt*vec2(.72,1.)-vec2(.046,.31)));
float fresnel=pow5(1.-inversesqrt(1.+8.*dot(tilt,tilt)));
float bright=smoothstep(.36,.68,lum(bg));
float pool=smoothstep(.0,.106,raw.r+raw.g)*smoothstep(.008,.23,layer.r+.89*layer.g);
float shape=layer.r/(.065+layer.r+.49*layer.g);
vec3 refracted=mix(through,bounce,.66-.18*broad);
vec3 water=mix(bg,refracted,(.39+.28*shape)*(1.-.68*bright)*mix(.74,1.,access));
float crown=smoothstep(.06,.49,layer.r)*smoothstep(-.17,.19,tilt.y+.075*abs(tilt.x));
float glint=1.-smoothstep(.063,.264,length(tilt-vec2(.094,.26)));
float capLight=.34+.66*smoothstep(.039,.37,layer.r);
float reflection=min(.83,.054+.085*fresnel+.29*crest*crest+.67*crown)*shape*capLight;
float opening=max(.68*broad,access);
cloud+=(.103*crown+.076*glint)*vec3(.97,.984,1.)*mix(.17,1.,opening);
cloud*=mix(.24+.18*broad,1.,smoothstep(.008,.045,lum(local)+.12*lum(bg)));
water=mix(water,cloud,reflection*(1.-.79*bright));
water+=cloud*layer.g*(.35+.35*shape)*(1.-bright);
vec3 wet=mix(bg,water,pool);
result=rallyDisplay(wet);
}
float side=1.-smoothstep(240.+.48*p.y,340.+.48*p.y,p.x);
result*=1.-.278*side;
float frit=p.y-41.-.000026*sq(p.x-1570.);
if(frit<7.){
vec2 grid=p/3.6;grid.x+=.5*mod(floor(grid.y),2.);
float dotSize=length(fract(grid)-.5);
result*=1.-.39*(1.-smoothstep(.08,.45,dotSize+.04*frit))*(1.-smoothstep(3.,7.,frit));
}
vec2 hit=vec2(vUV.x,.43-.58*(vUV.y-.4));
vec3 trim=texture(inside,hit).rgb;
result+=trim*(.027+.041*smoothstep(.75,1.,vUV.y))*(1.-smoothstep(.21,.82,lum(result)));
float blur=max(0.,spread*along);
if(along>-10.&&along<708.&&abs(across)<37.+blur){
vec3 cover=vec3(0.);float total=0.;
vec2 sweepUV=blur/extent;
vec2 shutter=normal*sqrt(sweepUV*sweepUV+3.92*pixel*pixel);
for(int i=-11;i<=11;i++){
float t=float(i)/11.;
float offset=fract(float(i)*.618034+.5)-.5;
vec4 sampleAt=texture(inside,vUV+shutter*t+axis*pixel*(1.65*offset));
float weight=(1.-.71*t*t)/17.0618;
float amt=weight*max(0.,1.-abs(2.*sampleAt.a-1.));
total+=amt;
cover+=amt*sampleAt.rgb/max(.065,min(1.,2.*sampleAt.a));
}
result=result*(1.-sat(total))+cover;
}else if(cabin.a>.3)result=cabin.rgb;
else if(soft.a>.003)result=cabinEdge(soft,result);
color=vec4(rallyGrade(throughVisor(result)),1.);
}