precision highp float;

in vec3 position,col,norm;
in float wet;
uniform vec3 eye;
uniform vec4 rot;
uniform float aspect,mode;
out vec3 c,n,v;
out float w;
void main(){
 c=col;n=norm;w=wet;
 vec3 p=position-eye;
 float z=p.z*rot.x+p.x*rot.y;
 vec3 q=vec3(p.x*rot.x-p.z*rot.y,p.y*rot.z-z*rot.w,z*rot.z+p.y*rot.w);
 if(mode>1.5){q=position;p=position;}
 v=p;
 gl_Position=vec4(q.x*1.48/aspect,q.y*1.48,q.z*1.001-.08,q.z);
 if(mode<.5){gl_Position=vec4(position.xy,.999,1.);v=vec3(position.x*aspect,position.y,1.48);}
}