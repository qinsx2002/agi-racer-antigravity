
layout(location=0) in vec4 bead;
layout(location=1) in vec4 motion;
uniform vec2 extent,shake;
out vec2 q;
flat out vec4 flow;
flat out float kick;
void main(){
vec2 n=motion.xy/max(.001,length(motion.xy));
if(dot(n,n)<.01)n=vec2(sin(13.6*motion.z),cos(13.6*motion.z));
vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1);
float tail=length(motion.xy)/bead.z;
if(bead.w<0.){
float bend=motion.w/bead.z;
q=mix(vec2(-2.2+min(0.,bend),-.55-tail),vec2(2.2+max(0.,bend),.55),corner);
}else{
q=mix(vec2(-1.76,-1.84-tail),vec2(1.76,1.62),corner);
}
vec2 p=bead.xy+shake-vec2(960.,540.)+(vec2(n.y,-n.x)*q.x+n*q.y)*bead.z;
gl_Position=vec4(p/extent*vec2(2.,-2.),.5,1.);
flow=vec4(tail,motion.z,bead.w,bead.z);
kick=motion.w;
}