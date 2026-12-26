
layout(location=0) in vec3 p;
layout(location=1) in vec4 n;
layout(location=2) in vec2 t;
layout(location=3) in vec4 m;
layout(location=4) in vec4 c;
uniform mat4 model, vp;
out vec3 P, N;
out vec2 uv;
centroid out vec4 paint;
out float ao;
flat out int material;
out vec3 part;
void main(){
vec4 pos = model * vec4(p,1.);
P=pos.xyz;
N=mat3(model)*n.xyz;
uv=t;
paint=vec4(c.rgb*c.rgb,c.a*(abs(m.x*255.-14.)<.5?1.:8.));
ao=m.y;
material=int(m.x*255.+.5);
part=p;
gl_Position=vp*pos;
}