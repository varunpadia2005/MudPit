const {sin,cos,hypot,PI}=Math
export function geometry(batch){
let data=[],seed=7,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function color(k){return typeof k==='number'?[(k>>16)/255,(k>>8&255)/255,(k&255)/255]:k}
function tri(a,b,c,k,w=0){let [x,y,z]=b.map((v,i)=>v-a[i]),[X,Y,Z]=c.map((v,i)=>v-a[i]),n=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],s=hypot(...n)||1;n=n.map(t=>t/s);for(let p of [a,b,c])data.push(...p,...color(k),...n,w)}
function quad(a,b,c,d,k,w){tri(a,b,c,k,w);tri(a,c,d,k,w)}
function box(x,y,z,A,B,C,k,r=0,w=0){
let p=[];for(let i=0;i<8;i++){let a=(i&1?.5:-.5)*A,b=(i&2?.5:-.5)*B;p.push([x+a*cos(r)-b*sin(r),y+a*sin(r)+b*cos(r),z+(i&4?.5:-.5)*C])}
for(let [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[2,6,7,3],[0,1,5,4],[0,4,6,2],[1,3,7,5]])quad(p[a],p[b],p[c],p[d],k,w)}
function round(x,y,z,a,b,c,k,w=0,N=8,cone=false){
let ring=(j,i)=>{let t=i*2*PI/N+j*.23,r=cone?1-j:sin(j*PI/4);return [x+a*r*cos(t),y+b*(cone?j:-cos(j*PI/4)),z+c*r*sin(t)]}
for(let j=0;j<(cone?1:4);j++)for(let i=0;i<N;i++)quad(ring(j,i),ring(j+1,i),ring(j+1,i+1),ring(j,i+1),k,w)}

return {color,box,round,quad,tri,rand,reseed:n=>seed=n,upload(old){const mesh=batch(data,old);data=[];return mesh}}
}