
#include <printCurve>
uniform uint plate;
float grainCluster(vec2 position,uint seed){
uvec2 cell=uvec2(position);
uint start=cell.x+65537u*cell.y+seed+1597334677u;
uvec4 h=start+uvec4(0u,1u,65537u,65538u);
h=(h^(h>>15u))*2246822519u;
h=(h^(h>>13u))*3266489917u;
h^=h>>16u;
vec4 samplePair=vec4((h&65535u)+(h>>16u))*(1./65535.)-1.;
vec2 f=fract(position);
vec4 weights=vec4(1.-f.x,f.x,1.-f.x,f.x)*vec4(1.-f.y,1.-f.y,f.y,f.y);
return dot(samplePair,weights)*inversesqrt(dot(weights,weights));
}
vec3 emulsion(vec3 rgb){
uvec2 xy=uvec2(gl_FragCoord.xy);
uint seed=plate*374761393u;
uint n=xy.x+xy.y*65537u+seed;
n=(n^(n>>15u))*2246822519u;
n=(n^(n>>13u))*3266489917u;
n^=n>>16u;
vec2 pair=vec2(n&65535u,n>>16u)*(1./65535.)-.5;
float y=clamp(lum(rgb),0.,1.);
float range=y*(1.-y);
float bright=smoothstep(.59,.91,y);
float sigma=.15+range*(6.2+8.*range)*(1.-.56*bright);
vec2 offset=vec2(seed&255u,(seed>>8u)&255u)*(1./256.);
float cluster=grainCluster(gl_FragCoord.xy/max(1.6,.002*focalPixels)+offset,seed);
float coarse=.63-.24*bright;
float density=sqrt(1.-coarse*coarse)*(pair.x+pair.y)+coarse*cluster;
vec3 grains=vec3(density)+vec3(.06,0.,-.06)*(pair.x-pair.y);
return rgb+grains*(2.44949/255.)*sigma;
}
vec3 rallyLens(vec3 rgb){
vec3 direct=rallyLinear(rgb);
vec2 d=min(.3/vec2(textureSize(light,4)),min(vUV,1.-vUV));
vec2 e=d*vec2(1.,-1.);
float broad=1.-.25*(textureLod(light,vUV+d,4.).a+textureLod(light,vUV-d,4.).a
+textureLod(light,vUV+e,4.).a+textureLod(light,vUV-e,4.).a);
float closeLight=1.-textureLod(light,vUV,2.25).a;
float fine=1.-textureLod(light,vUV,.62).a;
float field=1.-textureLod(light,vUV,8.).a;
float contrast=1.-smoothstep(.018,.067,field);
float spill=.017*broad+.021*smoothstep(.095,.38,broad)+.019*closeLight+.015*fine;
spill*=1.+1.35*contrast*smoothstep(.068,.40,closeLight+.66*broad);
float receiver=lum(direct);
float source=.43*closeLight+.27*fine+.30*broad;
float halo=max(0.,source-receiver);
spill*=.42+.58*halo/(source+.006);
float glint=max(0.,fine-max(closeLight,receiver));
spill+=.15*glint+(.143+.106*contrast)*halo*smoothstep(.032,.22,closeLight+.6*fine);
vec3 headroom=max(vec3(0.),vec3(.89,1.025,1.045)-direct);
vec2 ray=(vUV-.5)/(pixel*focalPixels);
float pupil=1./(1.+.165*dot(ray,ray));
float transmission=.52+.48*pupil*pupil;
return (direct+headroom*(spill))*transmission;
}
vec3 rallyGrade(vec3 rgb){
vec3 light=rallyLens(rgb);
float y=lum(light);
float peak=max(light.r,max(light.g,light.b));
float span=peak-min(light.r,min(light.g,light.b));
float saturation=span/max(peak,1.e-5);
float neutral=1.-smoothstep(.48,.86,saturation);
float shade=1.-smoothstep(.002,.013,y);
float cloud=smoothstep(.19,.66,y);
float paper=y*(.765+.17*smoothstep(.005,.025,y)+.41*smoothstep(.021,.098,y)
-.53*smoothstep(.038,.368,y)+.134*smoothstep(.36,.665,y));
float excess=max(0.,paper-.758);
float shoulder=excess/.242;
paper=min(paper,.758)+excess*inversesqrt(1.+shoulder*shoulder);
float diffuse=smoothstep(.006,.052,y)*(1.-smoothstep(.16,.38,y));
float green=max(0.,light.g-light.b);
float leaf=smoothstep(.018,.21,(light.g-max(light.r,light.b))/max(peak,1.e-5));
float muted=1.-smoothstep(.12,.375,saturation);
float cool=smoothstep(0.,.085*max(peak,1.e-5),light.b-light.g);
light*=1.+vec3(-.094,.061,-.327)*shade*neutral;
light+=mix(vec3(.072,.016,-.158),vec3(-.149,.044,-.888),muted)*green*diffuse*neutral;
float silver=smoothstep(.125,.57,y)*(1.-smoothstep(.53,1.04,y))*muted;
light*=1.+vec3(-.023,.008,-.013)*silver;
float gain=paper/max(lum(light),1.e-6);
float chroma=.221-.13*shade-.405*cloud-(.244*cool+.135*leaf)*diffuse;
vec3 tint=(light*gain-paper)*(1.+neutral*chroma);
float top=max(tint.r,max(tint.g,tint.b));
float bottom=min(tint.r,min(tint.g,tint.b));
float reach=max(top/max(1.-paper,1.e-5),-bottom/max(paper,1.e-5));
float toe=.00096*shade;
vec3 result=rallyDisplay(paper+toe+tint*gamutGain(reach,.8));
return emulsion(result);
}
