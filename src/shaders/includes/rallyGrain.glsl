float hash2d(vec2 p){
vec3 x=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
x+=dot(x,x.yzx+19.19);
return fract((x.x+x.y)*x.z);
}
float variation(vec2 p){
vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
return mix(mix(hash2d(i),hash2d(i+vec2(1,0)),f.x),mix(hash2d(i+vec2(0,1)),hash2d(i+1.),f.x),f.y);
}
vec2 roadGrain(vec3 V,float dist,float film,inout vec3 base,
out float grain,out float wet,out float paintCover){
vec2 w=P.xz;
vec2 tc=w/6.+vec2(.313,.622);
vec4 wear=texture(bitumen,tc);
vec2 gradient=(wear.xy-.5)*(1.-2.*mod(floor(tc),2.));
vec2 detail=w*.317;
vec2 parallax=V.xz/max(.17,abs(V.y))*clamp((wear.a-.382)*.016,-.003,.003);
parallax*=1.-smoothstep(4.,13.,dist);
vec4 stone=textureGrad(relief,detail+parallax*.317,dFdx(detail),dFdy(detail));
vec4 repairLayer=texture(bitumen,mat2(.8,-.6,.6,.8)*w*.071+vec2(.71,.12));
float scar=variation(w*.61);
float patchwork=variation(w*2.24);
float height=(wear.a-.382)*.72+(stone.a-.221)*.48;
float pores=stone.b-.5;
float pool=.58*scar+.31*patchwork+.11*(.5+6.*(repairLayer.w-.382));
wet=film*smoothstep(.32,.65,pool-1.32*height-.27*pores);
grain=clamp(.49+3.7*height+.32*pores+1.95*(repairLayer.w-.382),.02,1.);
vec3 asphalt=vec3(.066,.063,.062)*(.19+1.52*grain)*(1.-wet*.51);
paintCover=0.;
if(material==7){
float edge=min(uv.x,1.-uv.x);
if(P.y>.0065)edge=min(edge,min(uv.y,1.-uv.y));
float abrasion=.063*(1.-smoothstep(0.,.084,edge))+.067*(.5-patchwork);
float ink=.382+height+.084*pores-abrasion;
paintCover=smoothstep(.237,.347,ink)*smoothstep(.05,.32,peak(base));
vec3 paintTint=mix(vec3(1.),vec3(1.,.89,.78),.65*film);
base=mix(asphalt,base*paintTint*(.24+.76*grain)*(1.-.31*wet),paintCover);
}else base*=asphalt;
vec2 slope=(stone.xy-.5)*.52+gradient*.38;
vec2 broad=texture(relief,w*.061+vec2(.27,.46)).xy-.5;
return (slope+.18*broad)*(1.-.29*paintCover)*mix(1.,.12,wet);
}
