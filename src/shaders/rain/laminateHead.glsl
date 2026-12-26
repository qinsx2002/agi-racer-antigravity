
#include <math>
in vec2 vUV;
uniform sampler2D world,inside,film,zCab,light,visor;
uniform vec4 visorRect;
uniform vec2 extent,shake,pixel,axis;
uniform float spread;
uniform float aperture,focusDistance,focalPixels;
out vec4 color;
