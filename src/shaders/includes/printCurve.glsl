const float FM=.28,FA=1.32,FL=.22,FC=1.50;
vec3 curve(vec3 x){const float l0=(1.-FM)*FL/FA,S0=FM+l0,S1=FM+FA*l0,C2=FA/(1.-S1);vec3 w0=1.-smoothstep(vec3(0.),vec3(FM),x),w2=step(vec3(FM+l0),x);return FM*pow(max(x,vec3(1e-6))/FM,vec3(FC))*w0+(FM+FA*(x-FM))*(1.-w0-w2)+(1.-(1.-S1)*exp(-C2*(x-S0)))*w2;}
float gamutGain(float reach,float knee){
float spill=max(reach-knee,0.);
return 1.-spill*spill/(max(reach,1e-5)*(1.-knee+spill));
}
vec3 filmK(vec3 v,float sa,float keep){
float y=lum(v),peak=max(v.r,max(v.g,v.b));
float key=max(mix(y,peak,.36*sat(keep)),1e-6);
float paper=curve(vec3(key)).x,grey=y*paper/key;
vec3 tint=(v-y)*(paper/key)*(sa*(1.+.20*(1.-smoothstep(.32,.88,paper))));
float high=max(tint.r,max(tint.g,tint.b)),low=min(tint.r,min(tint.g,tint.b));
float reach=max(high/max(1.-grey,1e-5),-low/max(grey,1e-5));
vec3 r=sat(grey+tint*gamutGain(reach,mix(.64,.83,sat(keep))));
return mix(r*12.92,1.055*pow(max(r,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,r));
}
