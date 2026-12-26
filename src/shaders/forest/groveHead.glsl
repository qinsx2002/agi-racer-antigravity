
uniform sampler2DArray sprays;
uniform sampler2D rockMap,barkMap,relief;
uniform sampler2DShadow branches;
uniform sampler3D skylight;
uniform mat4 toCloud;
uniform vec3 cloudKey,groveMin,groveSpan;
uniform float gateStation;
uniform bool probe,transition;
vec2 canopyLight(vec3 n){
vec3 q=(P+vec3(0.,.39,0.)+.93*n).xzy;
float dome=textureLod(skylight,(q-groveMin)/groveSpan,0.).r;
vec3 st=(toCloud*vec4(P+.082*n,1.)).xyz;
st.z+=.135/groveSpan.z;
vec2 pitch=1./vec2(textureSize(branches,0));
vec3 a=vec3(pitch*vec2(.88,.42),0.);
vec3 b=vec3(pitch*vec2(-.42,.88),0.);
float direct=.25*(texture(branches,st+a)+texture(branches,st-a)+
texture(branches,st+b)+texture(branches,st-b));
return vec2(dome,direct);
}
void main(){
vec3 delta=eye-P,normal=normalize(N);
float d=length(delta),lift=normal.y*.5+.5;
float up=.34+.64*lift;
vec3 V=delta/max(.001,d);
vec3 key=normalize(cloudKey);
float diffuse=.62+.38*max(0.,dot(normal,key));
float gloss=0.;
vec3 light=albedo;
if(material==8||material>=50){
bool blade=material==8,needle=material==51||material==52;
vec2 slope=vec2(0.);
float face=.68;
vec2 U=dFdx(uv),W=dFdy(uv);
vec3 X=dFdx(P),Y=dFdy(P);
float footprint=max(length(U),length(W));
if(!blade){
vec3 lookup=vec3(uv,floor(widthM*8.+.5));
vec4 leaf=textureGrad(sprays,lookup,U,W);
float limit=mix(.45,material==50?.51:needle?.32:.42,smoothstep(.006,.077,footprint));
if(leaf.a<limit)discard;
vec3 sampleGB=leaf.rgb/leaf.a;
slope=(sampleGB.gb-.5)*1.85;
face=sampleGB.r;
light*=mix(.34,1.39,face);
}else{
float across=(uv.x-4.5)*2.;
float rib=exp(-98.*across*across)*(1.-smoothstep(.05,.44,footprint));
slope=vec2(.34*across,.42*(uv.y-.5));
face=.51+.25*uv.y;
light*=.89+.25*rib+.16*uv.y;
}
float signUV=sign(U.x*W.y-W.x*U.y);
vec3 T=signUV*(X*W.y-Y*U.y),B=signUV*(Y*U.x-X*W.x);
T*=inversesqrt(max(1.e-16,dot(T,T)));
B*=inversesqrt(max(1.e-16,dot(B,B)));
vec3 wetN=normalize(normal+slope.x*T+slope.y*B);
vec3 viewN=dot(V,wetN)<0.?-wetN:wetN;
float facing=sat(dot(viewN,V));
float wrapLight=sat(.42+.58*dot(key,wetN));
float back=sat(dot(-V,key));
float thin=needle?.14:blade?.26:.37;
float scatter=thin*(.28+.72*back*back)*(.48+.52*lift)*(1.-.43*face);
float cloudy=.32+.43*lift+.35*wrapLight;
vec3 ray=reflect(-V,viewN);
float fresnel=.021+.979*pow5(1.-facing);
float glossSky=smoothstep(-.13,.84,ray.y);
float glint=pow(max(0.,dot(ray,key)),needle?4.:8.);
vec2 sky=canopyLight(wetN);
light*=vec3(.46,.49,.54)+sky.x*vec3(.42,.41,.38)+sky.y*vec3(.31,.29,.25);
float wax=(needle?.39:blade?.54:.78)*(.46+.54*face);
wax*=.31+.39*sky.x+.41*sky.y;
float spec=(.006+.12*fresnel)*(.23+.56*glossSky+.93*glint)*wax;
spec*=.32+.68*smoothstep(.08,.82,ao);
vec3 skyFill=vec3(.87,.97,1.075);
vec3 lit=light*(skyFill*cloudy+vec3(1.09,1.05,.76)*scatter);
