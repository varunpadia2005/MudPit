import {palette} from './levels'
const {sin,cos,hypot,PI}=Math
export function environment({box,round,tri,quad,rand,reseed},S,unlocked,rig){
function station(i){
let X=i*5.45,k=i<0?0xffac29:0x28cbd1,dark=0x263846,trim=0xfff2c4
const part=(a,b,c,w,h,d,col,r=0,lit=0)=>box(X+a,b,c,w,h,d,col,r,lit)
part(0,.045,5.65,3.95,.09,4.35,0x756453)
for(let j=-6;j<=6;j++)part(j*.28,.105,3.67,.17,.016,.25,j%2?k:dark)
part(0,1.32,7.2,3.75,2.65,.25,dark)
for(let j=-7;j<=7;j++)part(j*.24,1.38,7,.205,2.45,.13,i<0?0x9d5732:0x32617a)
for(let j of [-1,1]){
part(j*1.75,1.4,5.63,.2,2.85,.21,dark)
part(j*1.75,.55,5.63,.26,.8,.26,k)
part(j*1.75,2.46,5.63,.16,.88,.22,trim,j*.69)
part(j*1.7,1.45,6.9,.18,2.9,.2,trim)}
part(0,2.91,6.27,4.16,.22,2.72,dark)
for(let j=-5;j<=5;j++)part(j*.37,2.78,4.94,.37,.35,.19,i<0&&j%2?trim:k)
part(0,2.59,5.55,2.4,.055,.09,trim,0,-1)
part(0,.56,5.91,3.33,1.04,.75,dark)
part(0,1.12,5.91,3.55,.14,.95,trim)
part(0,.56,5.515,3,.71,.04,k)
if(i<0){
for(let j=-3;j<=3;j++)part(j*.23,1.22,5.84,.15,.1,.85,dark)
part(1.22,1.42,5.96,.6,.46,.48,0x24434a)
part(1.22,1.45,5.705,.43,.22,.04,0x7ef67b,0,-1)
for(let j of [-1,1])part(j*.16,.57,5.47,.34,.12,.06,dark,-j*.78)
part(0,.72,5.46,.11,.43,.07,dark)
for(let j=0;j<3;j++){part(-1+j*.69,1.54,6.59,.63,.7,.66,0xdd9347);part(-1+j*.69,1.54,6.24,.12,.69,.03,trim)}
}else{
for(let j=-2;j<=2;j++){let n=j*.54;part(n,1.96,6.83,.075,.75,.1,trim,.16);part(n-.05,2.26,6.82,.33,.15,.13,k)}
part(-.86,1.39,5.9,.98,.44,.5,0xc44c31);part(-.86,1.46,5.63,.91,.06,.05,trim)
for(let j=0;j<3;j++)part(1,1.3+j*.17,5.86,.72,.14,.59,dark)
for(let j=0;j<4;j++)part(0,.56,5.46,.16,.77,.05,dark,j*PI/4)
round(X,.56,5.41,.16,.16,.05,trim)}
}
function build(){
reseed(125+S.z);let a=S.z,grass=palette[a][2],wood=0x85502e,white=0xffe9be
box(0,-2.42,0,100,.8,100,a==2?0x449eae:grass,0,a==2?.7:0)
for(let i of [-1,1]){
box(0,-1,i*(25+7/3),100,2,50-28/3,grass)
box(i*(25+31/3),-1,0,50-124/6,2,28/3,grass)
box(i*8,-1,0,20/3,2,28/3,grass)
station(i)
for(let j=-8;j<=8;j+=2){
for(let side of [-1,1]){
let X=16*i+j
box(X,.55,side*8,.16,1.2,.16,wood)
if(j<8)box(X+1,.74,side*8,2,.17,.15,white)}
box(i*24,.55,j,.17,1.2,.17,wood)
if(j<8)box(i*24,.74,j+1,.16,.17,2,white)}
for(let j of [-1,1]){
box(i*8,1.55,j*2,.36,3.1,.36,wood)
box(i*8,3.12,j*2,.4,.18,.4,unlocked(i)?0x8efe87:0xff8840,0,-1)}
box(i*8,2.96,0,.4,.29,4.5,wood)
box(i*8,.016,0,5,.03,3,0xc79a63)
for(let j=-5;j<=5;j++)box(i*8+j*.4,.045,0,.36,.045,2.85,0xb38758)
if(!unlocked(i))for(let j=0;j<3;j++)box(i*8,.38+j*.55,0,.16,.26,4,0xe95e31)
for(let j=0;j<24;j++){
let a=j*PI/12,X=i*16+5.1*sin(a),Z=5.1*cos(a)
if(Math.abs(Z)<1.7)continue
if(i<0){round(X,.23,Z,.49,.44,.42,0x926d54,0,6);round(X,.5,Z,.23,.32,.23,0xefb647,0,5,true)}
else round(X,0,Z,.4,.65+rand(),.4,0x42cecd,.6,5,true)}
}
for(let i=0;i<48;i++){let h=rand()*6+4,r=31+rand()*12;round(r*sin(i),-2,r*cos(i),10,h*1.55,10,a>5?0x945577:0x558178,0,8,true);if(a<7)for(let j=-1;j<2;j++)round(32*sin(i)+j*2,8+h*.6+(j==0?1:0),32*cos(i),3,1.25,2,0xfffaf0,-1)}
for(let i=0;i<95;i++){let r=11+rand()*13,X=sin(i*24)*r,Z=cos(i*24)*r,h=2+rand()*6;if(Math.abs(Z)<10&&Math.abs(X)<26||a==2&&Z>0)continue
if(a==4||a==3){box(X,h/2,Z,3,h,3,a==4?0x905957:0x705252);for(let j=1;j<h;j+=1.6)box(X,j,Z-1.51,1,.75,.08,0xffce78,0,-1)}
else if(a>=6)round(X,0,Z,1,h,1,a==7?0x9959ed:0xd76035,.4,5,true)
else{box(X,1,Z,.34,2,.34,wood);for(let j=0;j<3;j++)round(X,.7+j*h*.19,Z,h*(.32-j*.06),h*.55,h*(.32-j*.06),[0x205d4d,0x308354,0x58a452][j],0,8,true)}}
for(let i=-8;i<=8;i+=2)for(let s of [-1,1]){for(let b of [0,1]){
let X=b?8*s:i,Z=b?i:8*s
box(X,.55,Z,.19,1.25,.19,wood);box(X,1.17,Z,.21,.09,.21,white)
if(i<8&&(!b||i< -2||i>=2))for(let j of [.41,.86])box(X+(b?0:1),j,Z+(b?1:0),b?.11:2,.16,b?2:.11,0xe4b378)}}
if(a<2){
box(-4,1.55,10,5,3.2,4,0xbb3827)
for(let i=0;i<19;i++)box(-6.4+i*.265,1.55,7.98,.045,3.1,.05,0x8b2b20)
tri([-6.5,3,8],[-4,5,8],[-1.5,3,8],0xc63824)
for(let s of [-1,1]){box(-4+s*1.36,4.03,10,3.6,.23,4.9,0x2c3a42,-s*.65);box(-4+s*1.36,4,7.52,3.63,.16,.14,white,-s*.65);box(-4+s*1.06,1.2,7.8,.14,2.4,.14,white);box(-4,1.24,7.73,2.97,.1,.1,white,s*.82)}
box(-4,2.45,7.8,2.3,.17,.14,white);box(-4,3.53,7.9,.86,.76,.16,white);box(-4,3.53,7.79,.65,.55,.12,0x324453)
box(4,2.15,10,1.8,4.5,1.8,white);round(4,4.4,10,1.6,1.6,1.6,0xb33729,0,8,true)}
if(a==2){
box(0,.06,21,42,.12,25,0x36a9be,0,.8)
for(let i=0;i<85;i++)box(rand()*38-19,.13,9+rand()*21,.4+rand()*2,.01,.09,0x96deda)
for(let j=0;j<14;j++)box(-3,.26,8+j*.42,2,.18,.38,wood)
for(let j of [-4,-2])box(j,.32,13,.2,1.2,.2,wood)}
if(a==5)for(let s of [-1,1]){box(s*1.4,.2,18,.22,.25,24,0x555761);for(let i=6;i<22;i++)box(0,.16,i,4,.24,.44,wood)}
if(a>=6)for(let i=0;i<7;i++)box(0,i+.5,15,15-i*2,1,14-i*2,a==6?0xeaa554:0x492655)
for(let i=0;i<1150;i++){let X=rand()*16-8,Z=rand()*16-8,r=hypot(X,Z)
if(r<4.58||Z>3.3&&Math.abs(X)>3.3||Math.abs(Z)<1.6&&Math.abs(X)>5.4)continue
if(r<5.2&&rand()<.52){let h=.07+rand()*.19;round(X,0,Z,h*1.6,h,h*1.2,rand()<.5?0x947966:0xb69b78,0,5);continue}
for(let j=-1;j<=1;j++)tri([X-.05,0,Z],[X+j*.12,.14+rand()*.24,Z+.05],[X+.05,0,Z],a>5?0xe59164:rand()<.5?0xbdd944:0x608e29,-1)
if(rand()<.15)round(X,.28,Z,.1,.08,.09,rand()<.5?0xffcc27:0xfff3d8,-1,5)}
for(const part of rig)tri(...part.points,part.color)}

build()
}