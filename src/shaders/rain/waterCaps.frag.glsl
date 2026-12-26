
in vec2 q;
flat in vec4 flow;
flat in float kick;
out vec4 color;
void main(){
float trail=clamp(-q.y/max(.05,flow.x),0.,1.);
float ph=13.6*flow.y;
if(flow.z<0.){
float swept=step(.00001,abs(kick));
float bow=4.*trail*(1.-trail);
float wave=sin(ph-.48*q.y);
float ripple=cos(1.67*ph+1.04*q.y);
float ridge=bow*(kick/flow.w+mix(.55,.18,swept)*(wave+.29*ripple));
float drain=sin(.45*ph+.34*q.y+.81*swept*wave+.41*ripple);
float width=max(.18,.39+.12*wave+.19*drain+.3*flow.z*flow.z+
(1.-swept)*(.23+.09*ripple));
float end=max(q.y,-flow.x-q.y);
float crossLine=(q.x-ridge)/width;
float wet=exp2(-crossLine*crossLine)*(1.-smoothstep(-.31,.55,end));
wet*=-flow.z*min(1.,flow.w*.96)*mix(.38-.23*swept,1.,smoothstep(-.84,.21,drain+.32*swept*wave));
color=vec4(wet*mix(.34,.052,swept),wet*mix(.82,.39,swept),0.,1.);
return;
}
if(abs(kick)>1.5){
float across=q.x-kick*(.16+.061*sin(ph+3.8*q.y));
float h=exp2(-5.7*across*across)*(1.-smoothstep(.21,1.58,abs(q.y)));
h*=flow.z*min(.77,.139*flow.w);
color=vec4(.65*h,.56*h,0.,1.);
return;
}
float x=q.x+.51*flow.y*q.y/(1.+abs(q.y))+.33*sin(q.y*1.09+ph)*trail;
float stretch=smoothstep(.0,2.1,flow.x);
float heavy=smoothstep(4.3,9.,flow.w);
float taper=1.03+.12*heavy-(.27+.12*heavy)*stretch*(1.-smoothstep(-1.32,.45,q.y));
vec2 pt=vec2(x/taper,q.y*(1.02+.22*flow.y+.17*heavy-.17*stretch));
float angle=atan(pt.y,pt.x+.0001);
float ridge=.105*sin(2.*angle+ph)+.061*cos(3.*angle-1.4*ph)+.039*sin(5.*angle+.71*ph);
float r=length(pt)*(1.+ridge-.12*kick);
float cap=1.-smoothstep(.18,1.23,r);
float skirt=smoothstep(.46,.88,r)*(1.-smoothstep(.89,1.24,r));
cap+=.075*skirt*(1.-.82*trail*stretch);
cap+=kick*(.45+.55*heavy)*(.43*exp2(-27.*(r-.81)*(r-.81))-.29*cap);
float neck=.61-.24*trail+.165*sin(1.68*q.y+ph);
float thread=exp2(-1.31*x*x/(neck*neck))*(1.-smoothstep(.8,1.,trail));
thread*=stretch*(1.-smoothstep(-1.22,-.24,q.y));
float wet=flow.z*min(.91,.233+flow.w*(.13+.088*flow.y));
color=vec4(max(cap,.39*thread)*wet,thread*wet*.75,0.,1.);
}