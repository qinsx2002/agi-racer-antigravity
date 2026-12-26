)));
float sheen=(.014+.022*nose)*(.95+.32*pore);
float lobe=pow(sat(dot(key,rf)),8.)*sat(nlRaw);
float edge=pow5(1.-nv)*smoothstep(-.12,.27,nlRaw);
tissue+=sqrt(ao)*sheen*((soft+source)*lobe+.91*source*edge);
tissue+=soft*vec3(.91,.502,.397)*.016*nose*sat(-nlRaw)*ao;
}
color=vec4(displayLight(tissue),253./255.);
return;
}
if(assembly!=3 && m!=40){
vec3 windowL=mix(leftWindow,diffuseSky*lum(leftWindow),.54);
vec3 windowR=mix(rightWindow,diffuseSky*lum(rightWindow),.54);
float balance=(lum(windowR)-lum(windowL))/(.06+lum(windowR+windowL));
vec3 upper=mix(overcast,sky,.29);
vec3 lf=normalize(vec3(.14+.44*balance-.00051*P.x,.84-.00048*P.y,-.78));
vec3 ll=normalize(vec3(-810.,241.,-738.)-P);
vec3 lr=normalize(vec3(1130.,253.,-759.)-P);
mat3 beams=mat3(ll,lf,lr);
float gap=max(0.,P.z+1172.);
float sill=P.y+251.+.084*P.x;
float front=smoothstep(-44.-.54*gap,14.+.53*gap,sill+gap);
float door=.34+.66*smoothstep(-537.,-125.,P.y);
float roof=1.-smoothstep(103.,475.,P.y);
vec3 clear=vec3(door,front,door)*roof;
float contact=ao;
bool consolePlate=false;
float polish=0.;
if(assembly!=0){
clear*=glassShadow(beams,helmetCentre-P,139.);
clear*=glassShadow(beams,vec3(-361.,-127.,-1092.)-P,70.);
clear*=glassShadow(beams,gripFrame[3].xyz-P,53.);
vec3 rim=transpose(mat3(gripFrame))*(P-gripFrame[3].xyz);
float h=max(0.,rim.z);
vec3 shaft=transpose(mat3(gripFrame))*lf;
vec2 strike=rim.xy+shaft.xy*h/max(.25,-shaft.z);
float rr=174.+8.*smoothstep(97.,178.,strike.y);
float spread=.64*h;
float shadow=(1.-smoothstep(10.,29.+spread,abs(length(strike)-rr)))*
smoothstep(4.,29.,h)*min(.91,24./max(1.,spread));
clear.y*=1.-shadow;
vec3 wn=transpose(mat3(gripFrame))*n;
float a=sign(rim.x)*