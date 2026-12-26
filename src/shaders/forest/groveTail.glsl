
float green=smoothstep(0.,.035,albedo.g-max(albedo.r,albedo.b));
float broad=spec*(1.-smoothstep(.07,.65,glint));
float energy=sq(lum(lit)*ao+broad);
float overlap=green*energy/(.0225+energy);
lit*=1.-vec3(.52,.46,.56)*overlap;
spec-=.86*broad*overlap;
vec3 bounce=vec3(.012,.016,.014)+vec3(.011,.014,.017)*(sky.x+.43*sky.y-.36);
vec3 result=lit*ao+skyFill*spec+bounce;
vec3 veiled=mist(result,d);
float stand=smoothstep(6.,15.,d)*(1.-smoothstep(28.,56.,d));
float openSky=smoothstep(.14,.66,sky.x+.14*sky.y);
float filterLeaf=green*stand*openSky*smoothstep(.047,.15,lum(veiled));
vec3 airlight=max(veiled-result,vec3(0.));
veiled-=filterLeaf*(.49*bounce+vec3(.62,.46,.69)*airlight);
color=vec4(veiled,transition?cover:probe?0.:gl_FragCoord.z);
return;
}else if(material==9){
vec2 tc=vec2(uv.x*2.,uv.y*.51)+vec2(.017*P.x,0.);
vec3 wood=rallyLinear(texture(barkMap,tc).rgb);
float ridges=vnoise(vec2(uv.x*49.,uv.y*3.75));
float lichen=vnoise(vec2(uv.x*11.,uv.y*6.3)+P.xz*2.1);
float scars=vnoise(vec2(uv.x*8.2,uv.y*42.)+ridges);
light*=.24+lum(wood)*1.12+.47*ridges;
light=mix(light,vec3(lum(light)),.33);
light*=1.-.66*smoothstep(.58,.87,scars+.14*lichen);
light=mix(light,vec3(.105,.14,.071),.62*smoothstep(.61,.94,lichen));
gloss=.009*diffuse;
}else if(material==11){
float gap=abs(uv.x)-widthM;
float fine=texture(relief,P.xz*.331).w;
float stone=rallyLinear(texture(rockMap,P.xz*.148).rgb).r;
float dry=groundNoise(vec2(.75,.25),vec2(0.));
float scar=groundNoise(vec2(4.3,2.32),vec2(0.));
float roots=smoothstep(-.074,.31,gap+.42*(fine-.21)+.36*(dry-.6)+.22*(scar-.5));
float track=uv.y-gateStation+4.6-.21*gap+.11*sin(gap*2.);
float rut=border(abs(track)-.86,.16,.55);
float threshold=1.17+1.48*exp(-gap*.39)+.59*(scar-.5);
float yard=border(track,threshold,1.4)*step(uv.x,-2.)*border(gap+scar,4.62,2.07);
vec2 tile=P.xz+P.y*.52+vec2(.23*dry,.35*dry);
vec3 loam=substrate(tile*.83,0.);
vec3 moss=mix(vec3(.056,.144,.035),vec3(.152,.15,.05),dry);
vec3 earth=mix(moss*(.64+3.8*lum(loam)),loam,.31+.52*smoothstep(.46,.78,scar));
vec3 flecks=substrate(mat2(.80,-.60,.60,.80)*tile*.92,1.);
vec3 grit=mix(flecks,vec3(.078,.069,.053),.28);
grit*=.78+.32*dry+.31*scar-.32*rut*yard;
light=mix(grit,earth,roots*(1.-yard));
light*=.51+stone*.87+fine*1.65;
gloss=.005+.011*(1.-roots)+yard*(.015+.049*rut)*scar;
}else if(material==10){
vec2 tc=vec2(P.x+P.z*.71,P.y+P.z*.31);
vec3 slab=rallyLinear(texture(rockMap,tc*.48).rgb);
light*=.66+slab*.93;
float pores=vnoise(tc*29.);
float stains=vnoise(vec2(tc.x*15.,tc.y*6.))*.59+.41*pores;
light*=1.-.71*smoothstep(.53,.76,stains);
light*=.83+.31*pores;
if(widthM>.5){
float lichen=vnoise(tc*4.3)+.44*pores;
float waterline=1.-smoothstep(1.05,2.78,widthM+uv.y);
float erosion=smoothstep(.79,1.16,lichen+.38*waterline);
vec3 damp=mix(vec3(.069,.083,.048),vec3(.19,.224,.116),pores);
vec3 chalk=albedo*vec3(1.14,1.08,.98)*(.9+.24*pores);
light=mix(light,chalk,.81*(1.-erosion)*(1.-waterline));
light=mix(light,damp,erosion*.77);
light*=1.-.36*waterline;
gloss=(.029+.068*lift)*(1.-erosion);
}
}else if(material==7){
light=mix(light,vec3(.66,.075,.038),step(.5,fract(uv.x*11.)));
}else{
light*=.86+.23*rallyLinear(texture(rockMap,P.xy).rgb).r;
gloss=.047*lift;
}
vec2 sky=canopyLight(normal);
vec3 irradiance=vec3(.85,.942,1.058);
vec3 result=light*irradiance*(.27+up*diffuse)*ao;
result*=.56+.36*sky.x+.32*sky.y;
result+=vec3(.013,.018,.017)*(.72+.61*sky.x+.32*sky.y)+gloss*ao*(.24+.44*sky.x+.43*sky.y);
if(material==11&&abs(uv.x)-widthM<.17)
result=fringe(result,abs(uv.x)-widthM);
color=vec4(mist(result,d),transition?cover:probe?0.:gl_FragCoord.z);
}