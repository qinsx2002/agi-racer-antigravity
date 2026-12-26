
#include <math>
#include <brdf>
in vec3 P,N,part;
in vec2 uv;
centroid in vec4 paint;
in float ao;
in vec3 transferData;
flat in int material;
uniform sampler2D world,light,hideRelief,ink,stock,film,relief;
uniform mat4 model,gripFrame,consoleFrame;
uniform vec3 helmetCentre;
uniform vec2 canopy,heat;
uniform vec4 iris;
uniform float gear,rpm,forwardSky,rearSky;
uniform int assembly;
out vec4 color;
