
#ifndef RALLY_TRANSFER
#define RALLY_TRANSFER
vec3 rallyLinear(vec3 c){
c=max(c,vec3(0.));
return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
}
vec3 rallyDisplay(vec3 c){
c=max(c,vec3(0.));
return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
}
#endif
