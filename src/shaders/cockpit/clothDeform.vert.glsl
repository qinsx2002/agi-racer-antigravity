
vec3 cut=p,clothN=n.xyz;
if(assembly==4||assembly==5){
vec3 axis=transpose(mat3(model))*elbowFold;
vec2 inside=axis.xy*inversesqrt(max(.0001,dot(axis.xy,axis.xy)));
if(assembly==5&&p.z>0.&&p.z<102.){
float x=p.z/102.,q=x*(1.-x),spin=.21*(inside.x+.22);
float a=16.*spin*q*q;
mat2 twist=mat2(cos(a),sin(a),-sin(a),cos(a));
cut.xy=twist*p.xy;
clothN.z-=dot(clothN.xy,vec2(-p.y,p.x))*(32./102.)*spin*q*(1.-2.*x);
clothN.xy=twist*clothN.xy;
}else if(p.z>125.&&p.z<276.){
vec2 r=normalize(p.xy),side=vec2(-r.y,r.x);
float facing=dot(inside,r),drift=dot(inside,side);
float load=smoothstep(-.93,-.54,axis.z);
float press=smoothstep(-.35,.78,facing);
float z=p.z+(assembly==4?-19.:0.);
vec2 bias=vec2(27.,-21.);
vec2 arg=(z-vec2(180.,222.)-bias*drift+vec2(12.,-9.)*load)/vec2(10.,12.);
vec2 crest=exp(-arg*arg),valley=exp(-(arg-1.26)*(arg-1.26));
vec2 amplitude=vec2(2.8,4.2)*(.41+.75*load)*press*
smoothstep(125.,151.,p.z)*(1.-smoothstep(250.,276.,p.z));
vec2 slope=2.*amplitude*(.66*(arg-1.26)*valley-arg*crest)/vec2(10.,12.);
cut.xy+=r*dot(amplitude,crest-.66*valley);
float radial=dot(r,clothN.xy);
clothN.z-=radial*(slope.x+slope.y);
clothN.xy-=side*(dot(slope,bias)*radial*facing/max(1.,length(p.xy)));
}
}
vec4 pos=model*vec4(cut,1.);