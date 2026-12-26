
float gripVisibility(vec3 p,vec3 n){
n.x*=sign(p.x);
p.x=abs(p.x);
vec3 thumb=p-vec3(.148,.032,.033),palm=p-vec3(.186,.002,.041);
float a=(1.-smoothstep(.016,.053,length(thumb*vec3(1.,.55,.86))))*sat(-dot(thumb,n)*46.);
float b=(1.-smoothstep(.027,.069,length(palm*vec3(1.,.71,.93))))*sat(-dot(palm,n)*32.);
vec3 rim=vec3(p.xy*(1.-.174/max(.001,length(p.xy))),p.z);
float c=(1.-smoothstep(.019,.043,length(rim)))*sat(-dot(rim,n)*48.);
return 1.-.73*max(max(a,b),c);
}
