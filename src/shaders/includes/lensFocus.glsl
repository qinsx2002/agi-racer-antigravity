
uniform sampler2D scene,depthImage;
uniform vec2 pixel;
uniform float nearPlane,focusDistance,aperture;
float metres(vec2 q){
return nearPlane/max(.00001,textureLod(depthImage,q,0.).r);
}
float discRadius(float z){
return aperture*max(0.,1.-focusDistance/z);
}