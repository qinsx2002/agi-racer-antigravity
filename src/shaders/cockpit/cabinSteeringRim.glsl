;
mat2 g=mat2(cos(a),-sin(a),sin(a),cos(a));
rim.xy=g*rim.xy;wn.xy=g*wn.xy;
contact*=gripVisibility(rim*.001,wn);
vec3 d=vec3(abs(rim.x)-175.,rim.y-10.,rim.z-23.)/vec3(51.,61.,56.);
float hand=exp2(-1.61*dot(d,d))*(1.-smoothstep(11.,55.,rim.z));
contact*=1.-.76*hand;
}else{
vec3 gauge=(P-vec3(-361.,-127.,-1092.))/vec3(121.,94.,151.);
contact*=1.-.69*exp2(-1.52*dot(gauge,gauge))*smoothstep(1100.,1184.,-P.z);
float jamb=smoothstep(796.,1092.,P.x)+1.-smoothstep(-743.,-531.,P.x);
if(m==29)contact*=1.-.71*jamb;
vec3 q=transpose(mat3(consoleFrame))*(P-consoleFrame[3].xyz);
consolePlate=abs(q.x)<137.&&abs(q.y)<177.&&q.z> -15.&&q.z<39.;
if(consolePlate){
vec2 spacing=q.y>54.?vec2(79.,73.):vec2(52.,69.);
vec2 centre=q.y>54.?vec2(0.,113.):vec2(26.,9.);
vec2 cell=round((q.xy-centre)/spacing);
vec2 offset=q.xy-cell*spacing-centre;
float scuff=vnoise((q.xy+17.)*vec2(.104,.33));
float use=.13+.73*hash12(cell+centre);
polish=use*exp2(-dot(offset,offset)*.0026)*(.59+.81*scuff);
rough=clamp(rough+polish*(m==31?.19:-.131),.18,.86);
float edge=min(132.-abs(q.x),173.-abs(q.y));
float rub=exp2(-sq((length(offset)-19.)/10.))*use;
float chip=smoothstep(.61,.93,.36*scuff+.64*vnoise(q.xy*vec2(.47,.81)));
float worn=chip*(rub+.9*(1.-smoothstep(2.,12.,abs(edge))));
base*=.88+.22*scuff;
base+=vec3(.15,.152,.146)*worn;
rough=mix(rough,.48,sat(worn));
}
}
bool installed=assembly==0||(assembly==1&&m!=42&&m!=43&&m!=4);
vec3 bent=vec3(0.);
float bounce=0.;
if(installed&&transferData.x>.01){
vec2 side=transferData.xy-.5;
bent=assembly==1?mat3(model)*vec3(side,0.):consolePlate?
mat3(consoleFrame)*vec3(side,0.):vec3(side.x,.752*side.y,-.659*side.y);
clear*=clamp(1.+2.07*(bent*beams),.39,1.11);
bounce=transferData.z;
vec3 grips=gripFrame[3].xyz+37.5*gripFrame[1].xyz+21.*gripFrame[2].xyz-P;
vec3 halfSpan=170.*gripFrame[0].xyz;
clear*=glassShadow(beams,grips-halfSpan,44.)*glassShadow(beams,grips+halfSpan,44.);
}
vec3 projected=sat((ns*beams+.12)/1.12)*clear;
float catchL=1.-.00032*clamp(P.x,-730.,930.);
float catchR=1.+.00032*clamp(P.x,-730.,930.);
vec3 flank=adapt*(windowL*projected.x*catchL+windowR*projected.z*catchR);
vec3 direct=dome*projected.y*1.43+flank*2.03;
float shoulder=smoothstep(-510.,-114.,P.x);
float rearGate=smoothstep(-504.,-207.,P.y)*(.21+.79*shoulder)*roof;
vec3 rearBeam=vec3(.15,.65,.745);
float upward=smoothstep(-.1,.79,assembly==0&&m==29?mix(ns.y,n.y,.66):ns.y);
vec3 backLight=diffuseSky*(back*rearGate*sat(dot(rearBeam,ns))*(.038+1.43*upward));
if(installed)backLight*=clamp(1.05+1.89*dot(bent,rearBeam),.37,1.18);
direct+=backLight;
vec3 roadLight=mix(road,diffuseSky*lum(road),.58);
vec3 indirect=overcast*(.105+.074*door)+roadLight*(.039+.092*sat(-ns.y)*front);
indirect+=roadLight*(.165*front*sat(ns.y)*roof);
vec3 screen=(P-vec3(-361.,-127.,-1079.))*.009;
indirect+=vec3(.047,.079,.095)*sat(-ns.z)/(1.+dot(screen,screen));
indirect*=.59+.41*smoothstep(-555.,-142.,P.y);
if(installed){
vec3 surroundings=.38*dome+.21*roadLight+.31*diffuseSky*back;
indirect+=surroundings*bounce*.56;
indirect+=diffuseSky*back*(.014+.046*door)*sat(ns.z+.43*ns.y);
}
bool rim=assembly==1&&(m==29||m==4);
bool glove=m==42||((assembly==5||assembly==1)&&m==43);
float blur=rim?.36+.36*(rough-.53):strap?.43+.28*(rough-.55):rough;
vec3 reflected=glassImage(ray,blur,clear,windowL,upper,windowR);
float rake=smoothstep(.15,.96,ns.y)*clear.y;
vec3 broad=dome*rake+flank*.81+.43*backLight;
reflected+=broad*sat(.42+.51*ray.y-.39*ray.z);
vec2 brdf=envBRDF(nv,blur);
vec3 flux;
if(cloth||hide){
float grazing=sq(sat(1.-nv));
float suede=glove?1.:.22;
float pile=.007+.016*suede+(.024+.195*suede)*grazing;
float weight=rim?.48:glove?1.54:m==29?.91:.51;
if(assembly==2||assembly==7){weight*=.52;pile*=.48;}
if(assembly==4){
weight=.45;
pile*=.19;
}
if(assembly==2&&m==29)weight=.27;
if(strap)weight=.46;
float gloss=rim?1.24:strap?1.57:glove?.38:.058;
vec3 fibre=(.039*brdf.x+brdf.y)*reflected*gloss;
if(assembly==4)fibre*=.17;
if(rim){
pile*=.25;
float high=smoothstep(-361.,-104.,P.y);
float skyReach=.18+.82*high;
float upperArc=smoothstep(.32,.94,ns.y+.14*ns.x);
fibre+=broad*(.35*grazing+.114)*upperArc;
fibre+=diffuseSky*back*upperArc*(.16+.21*grazing);
fibre*=skyReach*(1.+.47*clearing);
}
if(glove&&assembly==1){
float face=smoothstep(-.24,.78,ns.y+.22*ns.x);
float raised=smoothstep(-.16,.42,ns.y)*smoothstep(-375.,-142.,P.y);
vec3 spill=(.17*roadLight+.21*upper)*face+
.22*(.65*sky+.35*dome)*raised;
float reach=smoothstep(-334.,-124.,P.y);
float local=sat(dot(ns,lf)*1.42+.22);
float openSky=clear.y*(.51+.49*reach)*(.54+.46*local);
fibre+=(spill+.16*grazing*upper*face)*openSky;
weight+=face*(.93+.42*reach);
fibre+=clear.z*windowR*(.21*face*(1.-reach));
}
if(m==29&&assembly==0)pile*=.49;
flux=(base*weight+pile)*direct+base*indirect+fibre;
if(assembly==0&&m==29&&paint.g>.12){
float opening=smoothstep(.16,.33,gapAhead)*smoothstep(.68,1.13,adapt);
float absorption=.66+.21*opening+.23*back+.10*(1.-smoothstep(.10,.36,lum(dome)));
flux*=mix(1.,absorption,smoothstep(.42,.94,n.y));
vec2 fold=vec2(p.x,p.y+.043*p.x+.051*p.x*p.x);
float scrape=vnoise(fold*vec2(12.,94.));
float tips=vnoise(fold*vec2(233.,383.)+scrape);
float worn=smoothstep(.63,.87,.58*scrape+.42*tips)
*exp2(-sq((fold.y+.294)/.017));
vec3 wash=.48*dome+.26*flank+.64*backLight;
flux+=wash*(.021*upward+.12*worn)*(.43+.57*front);
}
}else{
vec3 f0=metal?sqrt(max(base,vec3(0.)))*.76:vec3(.038);
if(installed){
float rear=smoothstep(.13,.69,ray.z);
float band=smoothstep(-.41-rough,.47+rough,ray.y+.15*ray.x);
vec3 incident=overcast*.105+upper*.036+diffuseSky*(.228*back);
reflected+=incident*rear*(.22+.78*band)*sat(.73+dot(bent,ray))*(.45+.55*door);
}
vec3 mirror=reflected*(f0*brdf.x+brdf.y);
vec3 returnLight=indirect*(metal?.43*f0:base);
if(metal&&assembly==1){
float hubShade=1.-.65*smoothstep(-6.,54.,gripFrame[3].y-P.y);
mirror+=broad*(.14+.44*clearing)*smoothstep(.16,.85,ns.y);
mirror*=hubShade*(.57+.43*sat(1.17-rough));
float turn=smoothstep(-87.,86.,P.y-gripFrame[3].y+21.*balance);
returnLight*=.76+.47*clearing+.49*turn;
returnLight+=f0*(dome*.039+diffuseSky*back*.136)*(.18+.82*turn)*sat(ns.z);
}
if(assembly==0&&metal&&abs(P.x)>510.){
float cage=smoothstep(-299.,-58.,P.y)*smoothstep(510.,630.,abs(P.x))
*(1.-smoothstep(263.,492.,P.y));
if(paint.g<.039){
float arc=smoothstep(.43,.94,-sign(P.x)*ns.x-.25*ns.z);
vec3 sideLight=P.x<0.?windowL:windowR;
mirror+=cage*sq(arc)*(.042*upper+.026*dome+.061*sideLight);
}else contact*=1.-.75*cage;
}
if(consolePlate){
float facing=sat(.62*ns.z+.76*ns.y-.19*ns.x);
float lift=smoothstep(-581.,-293.,P.y);
vec3 padWash=.52*dome+.22*roadLight+.43*flank+.47*backLight;
returnLight+=dome*(.0068+.0087*clearing)*facing*(1.-.31*polish);
returnLight+=padWash*(.011+.023*clearing)*facing*(.46+.54*lift);
returnLight+=diffuseSky*back*(.006+.023*lift)*facing;
mirror*=.84+.28*clearing+.14*polish;
}
if(assembly==0&&m==31){
returnLight+=.055*(flank+indirect);
}
flux=base*direct*(metal?.31:.98)+returnLight+mirror;
}
color=vec4(rallyDisplay(max(vec3(.00047),flux*contact)),1.);
return;
}
float reach=clamp((-P.z-340.)/925.,0.,1.);
float height=smoothstep(-419.,-112.,P.y);
float exposure=(.58+.42*reach)*(.51+.49*height);
vec3 wheel=transpose(mat3(gripFrame))*(P-gripFrame[3].xyz)*.001;
vec3 wheelN=transpose(mat3(gripFrame))*n;
float aGrip=sign(wheel.x)*