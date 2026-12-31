const {sin,cos,hypot,PI}=Math
export function geometry(batch){
let data=new Float32Array(65520),used=0,seed=7,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function color(k){return typeof k==='number'?[(k>>16)/255,(k>>8&255)/255,(k&255)/255]:k}
function vertex(p,r,g,b,x,y,z,w){
data[used++]=p[0];data[used++]=p[1];data[used++]=p[2]
data[used++]=r;data[used++]=g;data[used++]=b
data[used++]=x;data[used++]=y;data[used++]=z;data[used++]=w
}
function tri(a,b,c,k,w=0){
if(used+30>data.length){const next=new Float32Array(data.length*2);next.set(data);data=next}
const u=b[0]-a[0],v=b[1]-a[1],t=b[2]-a[2],U=c[0]-a[0],V=c[1]-a[1],T=c[2]-a[2]
const x=v*T-t*V,y=t*U-u*T,z=u*V-v*U,inv=1/(Math.sqrt(x*x+y*y+z*z)||1)
const packed=typeof k==='number',r=packed?(k>>16)/255:k[0],green=packed?(k>>8&255)/255:k[1],blue=packed?(k&255)/255:k[2]
vertex(a,r,green,blue,x*inv,y*inv,z*inv,w)
vertex(b,r,green,blue,x*inv,y*inv,z*inv,w)
vertex(c,r,green,blue,x*inv,y*inv,z*inv,w)
}
function quad(a,b,c,d,k,w){tri(a,b,c,k,w);tri(a,c,d,k,w)}
function box(x,y,z,A,B,C,k,r=0,w=0,heading=0){
let p=[];for(let i=0;i<8;i++){let a=(i&1?.5:-.5)*A,b=(i&2?.5:-.5)*B;const u=a*cos(r)-b*sin(r),v=(i&4?.5:-.5)*C
p.push([x+u*cos(heading)+v*sin(heading),y+a*sin(r)+b*cos(r),z+v*cos(heading)-u*sin(heading)])}
for(let [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[2,6,7,3],[0,1,5,4],[0,4,6,2],[1,3,7,5]])quad(p[a],p[b],p[c],p[d],k,w)}
function round(x,y,z,a,b,c,k,w=0,N=8,cone=false){
let ring=(j,i)=>{let t=i*2*PI/N+j*.23,r=cone?1-j:sin(j*PI/4);return [x+a*r*cos(t),y+b*(cone?j:-cos(j*PI/4)),z+c*r*sin(t)]}
for(let j=0;j<(cone?1:4);j++)for(let i=0;i<N;i++)quad(ring(j,i),ring(j+1,i),ring(j+1,i+1),ring(j,i+1),k,w)}

return {color,box,round,quad,tri,rand,reseed:n=>seed=n,upload(old){const mesh=batch(data.subarray(0,used),old);used=0;return mesh}}
}