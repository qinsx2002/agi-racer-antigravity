
void main(){
vec3 sum=vec3(0.);
for(int j=0;j<4;j++){
vec2 uv=vUV+vec2((j&1)==0?-.25:.25,j<2?-.25:.25)/vec2(256.,144.);
vec3 c=textureLod(world,uv,0.).rgb;
sum+=rallyLinear(c);
}
color=vec4(sum*.25,1.);
}