
precision highp float;
out vec4 outColor;
in vec3 c,n,v;
in float w;
uniform float mode,time,storm;
uniform vec4 cursorSpot;

uniform vec3 eye;
uniform vec3 sky,haze;
uniform vec4 rot;
void main(){
 vec3 d=normalize(v),l=normalize(vec3(-.55,.78,.32));
 if(mode<.5){
 float h=d.y*rot.z+d.z*rot.w;
 float z=d.z*rot.z-d.y*rot.w;
 vec3 ray=vec3(d.x*rot.x+z*rot.y,h,z*rot.x-d.x*rot.y);
 float s=max(0.,dot(ray,normalize(vec3(-.55,.35,1.))));
 vec3 air=mix(haze,sky,smoothstep(.0,.63,h));
 air+=vec3(1.,.78,.43)*(.42*pow(s,22.)+smoothstep(.998,.9983,s));
 air+=vec3(.16,.11,.06)*pow(s,5.)*smoothstep(.05,.27,h)*(.5+.5*cos(ray.x*48.+h*29.+time*.08));
 outColor=vec4(air,1.);return;}
 vec3 N=normalize(n);
 float light=.64+.48*max(0.,dot(N,l))+.09*N.y;
 vec3 rgb=c*light;
 vec3 P=v+eye;
 if(mode<1.5 && abs(P.y)<.008 && N.y>.9){
 vec2 f=abs(P.xz-vec2(.45,-.28));
 float rail=min(abs(f.x-8.),abs(f.y-8.));
 rgb*=.76+.24*smoothstep(.05,.24,rail);
 vec2 lot=vec2(mod(P.x+8.,16.)-8.,P.z);
 rgb*=.78+.22*smoothstep(.15,.9,abs(length(lot)-4.65));
 vec2 shade=abs(vec2(abs(P.x-.75)-5.45,P.z-5.35))-vec2(2.15,1.65);
 rgb*=.67+.33*smoothstep(-.12,.38,max(shade.x,shade.y));
 }
 if(mode<1.5 && w>.8){
 float grain=fract(sin(dot(floor(P.xz*86.),vec2(14.71,29.87)))*43758.54);
 rgb*=.975+.05*grain;
 rgb*=.76+.24*smoothstep(-1.,.12,P.y);
 }
 if(w>0. && w<.8){
 vec3 a=normalize(N+vec3(.038*sin(P.x*21.+sin(P.z*9.)),0.,.039*cos(P.z*16.+P.x*8.)));
 rgb+=w*(vec3(1.,.84,.62)*pow(max(0.,dot(reflect(d,a),l)),24.)*.48+haze*.45*pow(1.-abs(dot(a,d)),4.));}
 if(mode<1.5 && w>.8 && cursorSpot.z>0.){
 float edge=abs(length(P.xz-cursorSpot.xy)-cursorSpot.z);
 vec3 tint=cursorSpot.w>0.?vec3(.97,1.,.83):vec3(.72,.78,.76);
 float line=1.-smoothstep(.008,.023,edge);
 rgb=mix(rgb,tint,.78*line);
 }
 if(w<0.)rgb=c;
 outColor=vec4(mix(rgb,haze,smoothstep(8.-storm*5.,48.-storm*30.,length(v))),1.);
}