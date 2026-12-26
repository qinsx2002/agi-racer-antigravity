;
mat2 unwind=mat2(cos(aGrip),-sin(aGrip),sin(aGrip),cos(aGrip));
wheel.xy=unwind*wheel.xy;wheelN.xy=unwind*wheelN.xy;
float occ=ao*gripVisibility(wheel,wheelN);
if(assembly==0)occ*=1.-.75*smoothstep(-32.,389.,P.y);
if(assembly==1){
float facing=smoothstep(-.293,.77,ns.y);
float sideShade=smoothstep(-532.,-262.,P.x);
occ*=(.42+.51*facing)*(.53+.47*sideShade);
}
if(assembly==2)occ*=.34+.25*smoothstep(-391.,-146.,P.x);
if(assembly==7)occ*=.57;
if(assembly==3)occ*=.56-.22*smoothstep(-.041,.026,p.y);
if(assembly==4||assembly==5)occ*=.39+.43*smoothstep(-.41,.81,ns.y);
vec3 hand=(vec3(abs(wheel.x),wheel.y,wheel.z)-vec3(.171,.026,.026))*vec3(13.,9.,12.);
float palm=exp2(-2.74*dot(hand,hand));
occ*=1.-.55*palm*(1.-smoothstep(.011,.063,wheel.z));
vec3 gauge=(P-vec3(-348.,-156.,-1120.))*vec3(.006,.007,.007);
occ*=1.-.56*exp2(-2.36*dot(gauge,gauge))*smoothstep(1120.,1200.,-P.z);
float post=smoothstep(728.,1120.,P.x)*smoothstep(923.,1150.,-P.z);
occ*=1.-.57*post;
vec3 fill=vec3(.019,.021,.022)*daylight+ambient*(.117+.13*ns.y+.94*nl);
fill+=banks*(.056+.32*max(0.,abs(ns.x)-.44));
float sideLight=smoothstep(-.45,.9,dot(ns,normalize(vec3(.77,.54,.26))));
float key=smoothstep(-.38,.67,ns.y);
fill+=ambient*(.074+.165*sideLight+.088*key);
if(hide)fill+=ambient*(.048+.165*sideLight+.32*key);
fill=max(fill,vec3(.006));
float a=rough*rough;
vec3 f0=metal?sqrt(base)*.7:vec3(.037);
vec2 env=envBRDF(nv,rough);
vec3 refl=textureLod(light,coord,rough*6.8).rgb*aperture;
float band=exp2(-20.*sq(ray.y-.35))*smoothstep(.12,.92,abs(ray.x));
vec3 spec=(refl+.27*band*ambient)*(f0*env.x+env.y);
if(metal){
base*=.36;
float lobe=D_GGX(nh,max(a,.21))*V_SmithC(nv,nl+.001,max(a,.21))*nl;
float softBox=exp2(-22.*sq(ray.y-.31))*smoothstep(.21,.95,abs(ray.x));
spec+=ambient*(min(lobe,1.6)*F_Sch(f0,vh)+f0*(.071+.25*ns.y*ns.y+.29*softBox));
}else if(hide){
spec=spec*.42+ambient*min(vec3(.149),hideLight(a,nl,nh,nv,nl,vh));
}else if(garment){
float pile=m==42?1.:.71;
float grazing=pow(1.-min(nv,1.),2.4);
float fuzz=pow(max(0.,1.-nh*nh),.74)*nl/(nv+nl-nv*nl+.07);
spec=spec*(.084+.16*pile)+ambient*pile*(.037*fuzz+.013*nl);
spec+=mix(ambient,sky,.32)*(.057*pile*grazing)*smoothstep(-.28,.77,ns.y);
if(m==42){
float raised=smoothstep(-218.,-54.,P.y)*smoothstep(.18,.89,ns.y);
spec+=mix(overcast,sky,.38)*raised*(.059+.097*grazing);
}
}else if(cloth){
float velvet=pow(max(0.,1.-nh*nh),.73)*nl/(nv+nl-nv*nl+.07);
spec=spec*.163+ambient*(.052*velvet+.022*nl+.021*pow5(1.-nv));
float skyRim=pow5(1.-nv)*smoothstep(-.21,.73,ns.y);
spec+=vec3(.022,.025,.027)*skyRim;
}else spec+=ambient*(.034*nl+.028*pow5(1.-nv));
vec3 guide=(P-vec3(-364.,-125.,-1070.))*.008;
vec3 bounce=vec3(.053,.087,.103)/(1.+dot(guide,guide));
vec3 lit=(base*(fill*exposure+bounce)+spec*exposure)*occ;
if(m==40){
float lip=smoothstep(.015,.026,base.g)*smoothstep(-.07,.77,n.y+.23*abs(n.x));
vec3 edge=mix(sky,cloud,.52)*(.082+.44*lip);
float wetLip=smoothstep(.28,.85,n.y+.31*abs(n.x));
lit=base*(.55*fill+.18*daylight)+edge*(lip+.16*wetLip+.086*nl)+.044*ambient*max(0.,n.y);
float shoulder=part.x-10.*sin(PI*(part.y-116.)/924.)-4.;
float width=max(1.64,940.*(abs(dx.x)+abs(dy.x)));
float line=exp2(-sq((shoulder-5.6)/width))*1.64/width;
float upper=smoothstep(-.44,.93,model[0].y*shoulder*.19+.39*n.y);
float spring=smoothstep(115.,132.,part.y)*(1.-smoothstep(8.,12.,abs(shoulder)));
vec3 openLight=.36*sky+.24*cloud+.31*overcast+.09*diffuseSky;
float filmLine=.88+.076*sin(.058*part.y)+.044*sin(.141*part.y+.45);
lit+=openLight*daylight*spring*filmLine*(.19*line+.43*upper+.041);
}
color=vec4(displayLight(max(lit,vec3(.00027))),m==40?.5:1.);
}