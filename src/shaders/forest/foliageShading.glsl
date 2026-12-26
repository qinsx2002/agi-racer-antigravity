
{
float spaceAround=.55*(uv.y-.55);
if(!blade){
float typical=material==50?.67:material==51?.64:material==52?.71:.58;
float crowd=textureLod(sprays,vec3(uv,floor(widthM*8.+.5)),4.).a;
spaceAround=(typical-crowd)*(1.-smoothstep(.032,.088,footprint));
}
float tissue=smoothstep(.31,.62,face);
float openLeaf=sat(.62+spaceAround+.52*(face-.56));
float fold=dot(wetN-normal,key);
float facetLight=clamp(1.13+.91*spaceAround+.67*(face-.56)+.62*fold,.52,1.78);
float underside=sat(-dot(V,wetN)*wetN.y);
float pale=needle?.12:material==53?.32:blade?.27:.21;
lit=mix(lit,lum(lit)*vec3(1.04,1.,.92),pale+.25*(1.-tissue)+.17*underside)*facetLight;
float through=sat(-dot(V,wetN)*dot(key,wetN));
lit+=light*vec3(1.19,1.08,.72)*thin*openLeaf*tissue*(.31+1.62*through);
spec*=(.39+.68*openLeaf)*(.57+.43*facing);
spec+=wax*openLeaf*ao*(.013+.057*glossSky+.092*glint);
}
