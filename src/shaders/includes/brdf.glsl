
float D_GGX(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d+1e-7);}
float V_SmithC(float nv,float nl,float a){float gv=nl*(nv*(1.-a)+a),gl=nv*(nl*(1.-a)+a);return .5/max(gv+gl,1e-5);}
vec3 F_Sch(vec3 f0,float vh){return f0+(max(vec3(0.),1.-f0))*pow5(1.-vh);}
vec2 envBRDF(float nv,float r){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 k=r*c0+c1;float a=min(k.x*k.x,exp2(-9.28*nv))*k.x+k.y;return vec2(-1.04,1.04)*a+k.zw;}
