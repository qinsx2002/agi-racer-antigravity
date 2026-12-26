
in vec2 vUV;
uniform sampler2D grain;
out vec4 color;
float heightAt(vec2 uv){ return dot(textureLod(grain,uv,0.).rgb,vec3(.24,.62,.14)); }
void main(){
vec2 d=1./vec2(textureSize(grain,0));
float a=heightAt(vUV-d.xy*vec2(1,0)), b=heightAt(vUV+d.xy*vec2(1,0));
float c=heightAt(vUV-d.xy*vec2(0,1)), e=heightAt(vUV+d.xy*vec2(0,1));
float h=heightAt(vUV);
color=vec4(.5+vec2(a-b,c-e)*2.4, .5+3.5*(h-.25*(a+b+c+e)), h);
}