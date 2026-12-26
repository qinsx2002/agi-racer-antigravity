
in vec2 vUV;
uniform sampler2D world,inside;
uniform vec2 stepUV;
out vec4 color;
float incident(vec2 uv){
vec4 cab=textureLod(inside,uv,0.);
float clear=1.-smoothstep(0.,.5,cab.a);
float y=lum(rallyLinear(mix(cab.rgb,textureLod(world,uv,0.).rgb,clear)));
return y*mix(.32*smoothstep(.29,.66,y),.10+.90*smoothstep(.25,.60,y),clear);
}
void main(){
vec2 d=stepUV*vec2(1.,-1.);
float sum=incident(vUV+stepUV)+incident(vUV-stepUV)
+incident(vUV+d)+incident(vUV-d);
color=vec4(0.,0.,0.,1.-.25*sum);
}