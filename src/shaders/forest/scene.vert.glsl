
layout(location=0) in vec3 p;
layout(location=1) in vec4 n;
layout(location=2) in vec2 t;
layout(location=3) in vec4 m;
layout(location=4) in vec4 c;
layout(location=5) in vec4 origin;
layout(location=6) in vec4 shape;
layout(location=7) in vec3 tint;
uniform mat4 vp;
uniform bool placed;
uniform float seconds;
out vec3 P,N,albedo;
out vec2 uv;
out float ao,widthM;
flat out float cover;
flat out int material;
void main(){
material=int(m.x*255.+.5);
cover=placed?tint.z:1.;
P=p;N=n.xyz;albedo=c.rgb*c.rgb;uv=t;ao=m.y;widthM=c.a*8.;
if(placed){
mat2 frame=mat2(shape.y,shape.x,-shape.x,shape.y);
P.xz=frame*p.xz;
P.y*=shape.z;
N.xz=frame*n.xz;
N.y/=shape.z;
P=P*origin.w+origin.xyz;
float ripple=sin(seconds*1.9+P.z*.9+P.x*.36)*.043+sin(P.x*1.6+seconds*.8)*.084;
P.x+=ripple*m.z*min(1.,origin.w*shape.z);
ao*=mix(mix(.31,1.,tint.x),1.,smoothstep(1.6,14.,p.y*shape.z*origin.w));
albedo*=tint.y;
if(material==8||material>=50){
float bud=.5+.5*sin(p.y*2.37+p.z*1.61+p.x*.91+origin.x*.31);
float age=smoothstep(.21,.89,shape.w+.31*(bud-.5));
float g=albedo.g;
if(material==8){
albedo=mix(albedo,vec3(1.24,.94,.37)*g,age);
albedo*=.89+.28*bud;
}else if(material==53){
vec3 summer=mix(vec3(.37,.78,.27),vec3(.61,1.13,.36),bud);
vec3 russet=mix(vec3(.63,.36,.16),vec3(1.52,1.09,.53),t.y);
albedo=g*mix(summer,russet,age);
}else if(material==50){
vec3 green=mix(vec3(.39,.77,.31),vec3(.61,.94,.38),bud);
vec3 gold=mix(vec3(1.,.59,.14),vec3(1.62,1.11,.27),bud);
albedo=mix(green,gold,age)*g;
}else{
albedo*=mix(vec3(.99,.86,.91),vec3(1.19,1.,.79),bud);
}
}
}
gl_Position=vp*vec4(P,1.);
}