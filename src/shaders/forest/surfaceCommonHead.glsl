
#include <math>
in vec3 P,N,albedo;
in vec2 uv;
in float ao,widthM;
flat in float cover;
flat in int material;
uniform vec3 eye;
out vec4 color;
const float circumference=