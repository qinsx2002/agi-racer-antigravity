
in vec2 vUV;
uniform sampler2D grain;
out vec4 color;
void main(){
vec2 d=vec2(.0016,0.);
vec2 slope=vec2(textureLod(grain,vUV-d,0.).r-textureLod(grain,vUV+d,0.).r,
textureLod(grain,vUV-d.yx,0.).r-textureLod(grain,vUV+d.yx,0.).r);
float h=textureLod(grain,vUV,0.).r;
float low=textureLod(grain,vUV,5.).r;
color=vec4(.5+slope*1.32,.5+(h-low)*1.85,.5+(h-low)*.66);
}