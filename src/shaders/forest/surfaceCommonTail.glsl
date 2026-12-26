;
float groundNoise(vec2 frequency,vec2 offset){
float a=vnoise(uv*frequency+offset);
if(uv.y<=1900.)return a;
float b=vnoise(vec2(uv.x,uv.y-circumference)*frequency+offset);
return mix(a,b,smoothstep(1900.,1984.,uv.y));
}
vec3 mist(vec3 light,float d){
float bank=vnoise((eye.xz+P.xz)*.019);
float wisp=vnoise(P.xz*.069+vec2(.031,.114)*P.y);
float crown=smoothstep(.4,10.5,P.y-eye.y+3.2*(.5-wisp));
float path=max(0.,d-1.1);
float od=path*(.0026+.000061*d)*(.82+.45*wisp-.32*crown);
float damp=path*smoothstep(3.,14.,d)/(1.+.025*path);
od+=damp*(.003+.009*bank)*(1.-.87*crown);
vec3 fog=mix(vec3(.437,.499,.506),vec3(.363,.438,.489),crown);
fog*=.84+.21*bank+.24*smoothstep(62.,140.,d);
return mix(light,fog,1.-exp(-od));
}
float border(float a,float b,float c){return 1.-smoothstep(b,b+c,abs(a));}
uniform sampler2D stock;
vec3 substrate(vec2 p,float tile){
vec2 dx=dFdx(p),dy=dFdy(p);
float span=max(length(dx),length(dy));
vec2 q=1.-abs(mod(p,2.)-1.);
vec2 signUV=1.-2.*mod(floor(p),2.);
vec2 st=vec2(.5*tile,0.)+.019+q*.462;
vec2 jac=signUV*.462*min(1.,.022/max(span,1.e-6));
return rallyLinear(textureGrad(stock,st,dx*jac,dy*jac).rgb);
}
vec3 fringe(vec3 ground,float offset){
vec2 p=P.xz;
float damp=vnoise(p*3.4),wear=vnoise(p*9.7+vec2(8.,12.));
float grit=vnoise(p*38.);
float border=offset+.31*(damp-.57)+.17*(wear-.44)+.089*(grit-.5);
vec3 roots=vec3(.081,.109,.034)*(.68+.63*damp);
vec3 peat=vec3(.098,.072,.043)*(.61+.84*wear);
vec3 soil=mix(peat,roots,smoothstep(.39,.72,damp+.22*wear));
soil=mix(vec3(.192,.169,.126),soil,smoothstep(-.14,.018,border));
soil*=.46+1.08*grit;
soil=soil*(.45+.69*ao)+vec3(.008,.016,.014);
float spread=1.-smoothstep(.012,.17,abs(offset));
return mix(ground,soil,spread);
}
