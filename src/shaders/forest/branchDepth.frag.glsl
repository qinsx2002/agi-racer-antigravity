
uniform sampler2DArray sprays;
in vec2 uv;
in float widthM;
flat in int material;
void main(){
if(material>=50){
float a=texture(sprays,vec3(uv,floor(widthM*8.+.5))).a;
if(a<(material==50?.48:material==53?.42:.34))discard;
}
}