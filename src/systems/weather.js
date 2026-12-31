const {sin,min,max,random:R}=Math
const cells=[]
for(let k=0;k<961;k++){
 const i=k%31-15,j=Math.floor(k/31)-15
 if(i*i+j*j<=169)cells.push({k,offset:i*.48+j*.23,deposit:0})
}
export function weatherStep(dt,t,{climate,pit,sand,message,save,$}){
let w=climate()
w.left-=dt
if(w.left<=0){
w.phase=(w.phase+1)%4
w.left=[50+R()*65,12+R()*7,4+R()*8,19+R()*9][w.phase]
message(['Clear skies','Sandstorm · fresh sand blowing in','Rain approaching','Heavy rain · double value on fresh mud'][w.phase]);save()}
let rain=w.phase===3,wind=w.phase===1
const label=['Clear skies','Sandstorm','Clouds gathering','Rain · 2× fresh mud'][w.phase]+(w.phase?' · '+Math.ceil(w.left)+'s':'')
if($('weather').textContent!==label)$('weather').textContent=label
if((w.tick+=dt)<1)return
w.tick=0
if(!rain&&!wind)return
if(wind)for(const cell of cells)cell.deposit=.075*(1+.65*sin(cell.offset+t*.3))
for(let p of [-1,0,1]){
let d=pit(p),a=sand(p)
for(const {k,deposit} of cells){
if(wind)a[k]=min(2,a[k]+deposit)
else{
let soak=min(a[k],.16)
a[k]-=soak
d[k]=max(-1.5,d[k]-soak-.055*(d[k]>0?1:0))
}
}}

if(Math.ceil(w.left)%4===0)save()
return true
}
export function weatherFX(phase,x,z,t,tri,low){
if(phase!==1&&phase!==3)return
let rain=phase===3
for(let i=0;i<(low?52:140);i++){
let X=x+(i*7.83+t*(rain?1.4:11))%16-8,Z=z+(i*5.135)%16-8
let Y=rain?7-(t*11+i*.781)%8:1.9+1.8*sin(i*2.9+t*1.4)
const dx=rain?.02:.14,dy=rain?.26:.04
tri([X,Y,Z],[X+dx,Y-dy,Z],[X+.014,Y+.015,Z+.017],rain?0xbcd9ec:0xefbb73,-1)
}}