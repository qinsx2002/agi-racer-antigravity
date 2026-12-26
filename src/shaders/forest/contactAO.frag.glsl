
in vec2 vUV;
uniform sampler2D z;
uniform vec2 pixel,lens;
uniform float nearPlane;
out vec4 color;
vec3 at(vec2 uv){
vec2 p=(floor(uv/pixel)+.5)*pixel;
float d=nearPlane/max(.00001,texture(z,p).r);
return vec3((2.*p-1.)*lens,-1.)*d;
}
void main(){
vec2 q=(2.*gl_FragCoord.xy-.5)*pixel;
vec3 p=at(q);
float depth=-p.z;
if(depth>64.){color=vec4(1.); return;}
vec3 l=p-at(q-vec2(pixel.x,0)),r=at(q+vec2(pixel.x,0))-p;
vec3 d=p-at(q-vec2(0,pixel.y)),u=at(q+vec2(0,pixel.y))-p;
float cabin=1.-smoothstep(1.3,2.5,depth);
vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u)+
vec3(cabin>0.?1.e-13:1.e-7));
float angle=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
vec2 dir=vec2(cos(angle),sin(angle));
float closeUp=1.-smoothstep(6.,14.,depth);
float radius=mix(clamp(depth*.087,.31,1.22),clamp(depth*.145,.024,.19),cabin);
float occ=0.;
for(int i=0;i<16;i++){
float t=(float(i)+1.)/16.;
vec3 v=at(q+dir*(mix(.015-.007*closeUp,.002,cabin)+t*t*radius)/lens/(2.*depth))-p;
float len=max(length(v),.001);
float influence=max(0.,dot(n,v)-mix(.009-.005*closeUp,.001,cabin))/len;
occ+=influence*(1.-smoothstep(radius*.32,radius,len));
dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
}
float vis=exp(-occ*(.367+.083*closeUp-.22*cabin)*(1.-smoothstep(24.,64.,depth)));
color=vec4(vis);
}