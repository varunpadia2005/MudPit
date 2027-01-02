import * as works from './systems/factory.js'
import {panelHTML,buildPlant,animatePlant} from './systems/factoryPanel.js'
import {finds,sideFor,restore,place,paint} from './world/buried.js'
import {unlocks,locate,claim} from './gameplay/treasure.js'
import {parts,tracks as upgradeTracks,ranks,statsFor,cost,improve,lookRate} from './gameplay/upgrades.js'
import {disk,size,cut} from './gameplay/patches.js'
import {order,deliver} from './systems/contracts'
import {weatherStep,weatherFX} from './systems/weather'
import {geometry} from './engine/geometry'
import {environment} from './world/environment'
import {equipment,practice,targetKg} from './gameplay/tools'
import {names,relics,lore,palette,sites} from './world/levels'
const {sin,cos,hypot,PI,random:R,min,max,floor}=Math
const $=id=>document.getElementById(id),canvas=$('world')
export function start({renderer,batch,draw,uniforms},physics,storage,rig){
const geo=geometry(batch)
const {box,round,quad,tri,upload,color,rand,reseed}=geo
function build(){environment(geo,S,unlocked,rig)
buildPlant(geo)
if(S.display&&finds[S.display-1]){
 box(0,.34,6.45,2.1,.68,1.8,0x223d39)
 box(0,.71,6.45,2.18,.07,1.88,0xfac358)
 place(geo,S.display-1,0,.75,6.45,.86,.86,false)
}
scene=upload(scene)}

quad([-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],0)
let skybuf=upload(),scene,ground=[],moving,tool
const key='mudpit.1',fresh=()=>({cash:0,bag:0,z:0,open:0,levels:[0,0,0,0,0,0],found:{},pits:{},end:[],sound:true})
let S=storage.initial||fresh()

function migrate(){
if(S.gear)return
S.gear=[min(6,S.levels[0]||0),-1,-1,-1,-1,-1]
S.active=0;S.uses={0:[0,4,10,18,30,50,80][S.gear[0]]}
if(S.levels[0]>6)S.cash+=14*64
for(let i of [2,3,6]){
S.cash+=[0,0,80,130,0,0,980][i]*(2**(S.levels[i]||0)-1)
S.levels[i]=0}
S.cash+=S.bot?.cargo||0
delete S.bot
}
migrate()
const usage=i=>S.uses?.[i]||0
function progress(zone,p){
 const key=p?zone+'_'+p:zone
 const total=disk(zone,p).length
 S.cuts??={}
 return S.cuts[key]??={grid:{},count:(S.harvest?.[key]||0)>=targetKg(zone)?total:0}
}
const complete=(zone,p)=>progress(zone,p).count>=disk(zone,p).length
const cleared=()=>names.reduce((n,_,i)=>n+[0,-1,1].filter(p=>complete(i,p)).length,0)
const stats=(i=S.active)=>statsFor(i,ranks(S,i))
const gearCost=i=>Math.ceil(equipment[i][2]*1.6)
function gearGate(i){
if(S.gear[i]>=0)return ''
if(cleared()<equipment[i][1])return 'Clear '+equipment[i][1]+' pits'
if(i&&S.gear[i-1]<4)return equipment[i-1][0]+' +4'
return ''}
function equip(i){
if(i<0||i>=6||S.gear[i]<0)return message('Locked · visit the workshop')
S.active=i;save();message(stats().name+' +'+S.gear[i])
if(panel==='Workshop')menu('Workshop')}
function gearBuy(i,track){
 if(!near(1)||!Number.isInteger(i)||!equipment[i])return
 if(S.gear[i]<0){
  if(track!==undefined||gearGate(i)||S.cash<gearCost(i))return
  S.cash-=gearCost(i);S.gear[i]=0
 }else if(!improve(S,i,track))return
 equip(i);beep(820)
}
let pending=0,lastSave=-1000
function flush(){clearTimeout(pending);pending=0;lastSave=performance.now();storage.write(S)}
function save(){
const wait=400-(performance.now()-lastSave)
if(wait<=0)flush()
else if(!pending)pending=setTimeout(flush,wait)
}
window.addEventListener('pagehide',flush)
let facing=0,showMiner=false
let x,y,z,yaw,pitch,t=0,dirty=true,keys={},hold=false,swing=0,tracks=[],panel='',target,notice=0,auto=0,step=0,walk=0,ac
const systems={
 2:['Cycle time','Load','Reach','Cut power'],
 3:['Drive speed','Pickup range'],
 6:['Value multiplier','Scan radius']
}
const machineLevels=i=>S.machineParts?.[i]??systems[i].map((_,j)=>i===3&&j===1?1:S.levels[i]||0)
const partLevel=(i,j)=>S.machineParts?.[i]?.[j]??(i===3&&j===1?1:S.levels[i]||0)
let L=i=>S.levels[i]||0,cap=()=>12+L(1)*10,rate=()=>2**S.z,count=(a=S.z,clean=false)=>relics.filter((_,i)=>floor(i/5)==a&&S.found[i]>=(clean?2:1)).length
function message(s){$('toast').textContent=s;notice=3}
function beep(f,d=.11,type='sine'){if(!S.sound)return;ac??=new AudioContext();let o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.42,ac.currentTime+d);g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
const unlocked=side=>!side||count()>=(side<0?1:2)
const plot=X=>X<-8?-1:X>8?1:0
const pitKey=p=>p?S.z+'_'+p:S.z
const pit=p=>S.pits[pitKey(p)]??=Array(961).fill(0)
const label=p=>p?sites[S.z][p<0?0:1]:names[S.z]
const level=p=>S.z*3+(p<0?2:p?3:1)
const quota=p=>disk(S.z,p).length
const mined=p=>progress(S.z,p).count
const done=p=>mined(p)>=quota(p)
const pricePerKg=p=>rate()*(p<0?2:p?3:1)
const dist=i=>i===2?hypot(x+2.24,z-5.65):hypot(x-i*5.45,z-4.65)
const near=i=>dist(i)<(i===2?1.48:1.75)
let guide=0,drag=null,diggerX=0,diggerZ=0,confetti=[]
const id=(X,Z)=>Math.round(X*3)+15+31*(15+Math.round(Z*3))
function height(X,Z){
let p=plot(X);X-=p*16
let r=hypot(X,Z);if(r>=size(S.z,p)/3+.24)return 0
const u=X*3+15,v=Z*3+15,i=floor(u),j=floor(v),a=u-i,b=v-j
const d=pit(p),s=sand(p),k=i+j*31
const h=q=>s[q]-d[q]
const smooth=(1-b)*((1-a)*h(k)+a*h(k+1))+b*((1-a)*h(k+31)+a*h(k+32))
return (.065+.023*sin(X*3+Z)*cos(Z*3)+.009*sin(X*7-Z*3)+.09*smooth)*min(1,(size(S.z,p)/3+.24-r)*2)}

async function toggleScreen(){
try{
if(document.fullscreenElement)await document.exitFullscreen()
else await document.documentElement.requestFullscreen()
}catch{message('Fullscreen unavailable · try F11')}
}
document.onfullscreenchange=()=>{
let on=!!document.fullscreenElement
$('full').textContent=on?'↙':'⛶'
$('full').title=on?'Exit fullscreen (G)':'Fullscreen (G)'
hover=null
}
const climate=()=>S.weather??={phase:0,left:22+R()*15,tick:0}
const sand=p=>(S.sand??={})[pitKey(p)]??=Array(961).fill(0)
let changed=new Set(),rebuild=false
function surface(){
for(let p of [-1,0,1]){
if(!dirty&&!changed.has(p))continue
reseed(81+p)
const grid=[]
for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++){
let X=16*p+i/3,Z=j/3
grid.push([X,height(X,Z),Z])
}
let point=(i,j)=>grid[(i+14)*29+j+14]
for(let i=-14;i<14;i++)for(let j=-14;j<14;j++){
let r=hypot(i+.5,j+.5)/3
let a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j)
let f=.98+rand()*.035+min(0,a[1])*.21,k=color(r>size(S.z,p)/3+.14?0x92603d:works.soil(S.z,p).color).map(v=>v*f)
let coat=min(1,sand(p)[id(i/3,j/3)]*.95)
if(coat>0)k=k.map((v,h)=>v*(1-coat)+[.92,.71,.4][h]*coat*f)
const inside=i*i+j*j<=size(S.z,p)**2
if(inside&&((progress(S.z,p).grid[id(i/3,j/3)]||0)>=2||done(p)))k=[.32,.36,.35]
quad(a,b,c,d,inside?k:palette[S.z][2],inside?.9:0)}
const record=progress(S.z,p),fraction=record.count/quota(p)
if(unlocked(p)&&!record.restored&&fraction>0){
 const width=size(S.z,p)/3*.66
 // Keep the lowest point hidden until the final patch is cleared.
 const base=fraction>=1?.36:-.58+.52*fraction
 if(fraction>=1)box(p*16,-.72,0,width*1.95,2.16,width*1.6,0x36504d)
 place(geo,level(p)-1,p*16,base,0,width,fraction>=1?width*.75:.38,true)
}
ground[p+1]=upload(ground[p+1])}
changed.clear();dirty=false}
let hunt=null,rushUntil=0
const digSpeed=()=>stats().speed*(rushUntil>t?2:1)
function treasureScan(){
 const p=plot(x),stage=progress(S.z,p).chests||0
 if(panel||rushUntil>t||stage>=unlocks.length||!unlocked(p)||100*mined(p)/quota(p)<unlocks[stage])return
 hunt={...locate(S.z,p,stage,size(S.z,p)/3),p,stage,until:t+12}
 beep(940,.25)
 message('Aim at the gold ring and dig!')
}
const scanner=$('treasure')
scanner.onclick=treasureScan
function treasureHUD(p){
 const stage=progress(S.z,p).chests||0,threshold=unlocks[stage]
 const ready=threshold!==undefined&&100*mined(p)/quota(p)>=threshold
 scanner.disabled=!ready||rushUntil>t
 scanner.textContent=rushUntil>t?'⚡ 2× speed · '+Math.ceil(rushUntil-t)+'s':
  hunt?.p===p?'◆ Dig the gold ring · '+Math.ceil(hunt.until-t)+'s':
  stage===3?'✓ All 3 chests found':ready?'Q · Treasure scan · '+stage+'/3':'◆ Next chest at '+threshold+'%'
}
function drawTreasure(){
 if(!hunt||hunt.p!==plot(x))return
 const {x:a,z:b}=hunt,h=height(a,b)+.36+(reduced.matches?0:.045*sin(t*4))
 box(a,h,b,.42,.26,.29,0x73391d)
 box(a,h+.14,b,.45,.08,.31,0xffc445)
 for(const side of [-1,1])box(a+side*.14,h,b,.043,.29,.32,0xffcf52)
 box(a,h+.03,b,.09,.1,.33,0xffeb92,0,-1)
 for(let i=0;i<16;i++){
  const angle=i*PI/8+(reduced.matches?0:t*.45)
  const u=a+.44*cos(angle),v=b+.44*sin(angle)
  round(u,height(u,v)+.05,v,.039,.04,.039,0xffda55,-1,4)
 }
}
function enter(i){if(i>S.open)return;hunt=null;rushUntil=0;guide=0;impact=null;S.z=i;diggerX=diggerZ=0;confetti=[];if(S.bot){S.bot.X=-5.45;S.bot.Z=4.5}x=0;z=-5;y=1.62;yaw=facing=0;pitch=-.32;physics.reset();tracks=[];dirty=true;build();resume();save()}
function seek(){for(let r=.15;r<8.5;r+=.08){let X=x+sin(yaw)*cos(pitch)*r,Z=z+cos(yaw)*cos(pitch)*r;if(y+sin(pitch)*r<=height(X,Z))return plot(X)===plot(x)&&hypot(X-16*plot(X),Z)<size(S.z,plot(x))/3+.16?[X,Z]:null}return null}
let returning=0
function sell(){
if(!near(-1)){guide=-1;return message('Follow the gold marker to the depot')}
let n=S.bag+(S.stock||0)
if(!n)return message('No mud to sell')
delete S.bucketMix;delete S.robotMix
S.cash+=n;S.bag=S.stock=S.load=load=0;guide=0
hold=false;drag=null;hover=null;keys={};swing=0;nextHUD=0
returning=reduced.matches?.001:.32
message('Mud sold  +$'+n+deliver(S,n));beep(880,.25);save()}
let load=S.load||0
function dig(X,Z,robot=false){
if(!robot&&load>=cap()){guide=-1;return}
let p=plot(X),depth=pit(p),k=id(X-p*16,Z)
if(!unlocked(p)||hypot(X-16*p,Z)>size(S.z,p)/3+.16)return
if(depth[k]>=17&&done(p))return
const prior=done(p),record=progress(S.z,p)
S.excavated??={}
S.excavated[S.z]??=[-1,0,1].reduce((sum,side)=>sum+pit(side).reduce((a,b)=>a+max(0,b),0),0)
let bonus=climate().phase===3&&(sand(p)[k]>.01||depth[k]<0),toolStats=stats(),amount=robot?partLevel(2,1)*2:min(cap()-load,toolStats.mass),h=height(X,Z)
const soil=works.soil(S.z,p)
const radius=robot?2+.45*partLevel(2,2):toolStats.radius
const fx=X*3-p*48+15,fz=Z*3+15
for(let i=max(0,floor(fx-radius));i<=min(30,fx+radius);i++){
 for(let j=max(0,floor(fz-radius));j<=min(30,fz+radius);j++){
  const q=i+j*31,r2=((i-fx)**2+(j-fz)**2)/(radius*radius)
  if(r2>=1)continue
  if(!prior&&(i-15)**2+(j-15)**2<=size(S.z,p)**2)
    record.count+=cut(record.grid,q,(1-r2)*soil.force*(robot?.55+partLevel(2,3)*.25:toolStats.force))
  depth[q]=min(17,depth[q]+(1-r2)**2*(robot?.48:toolStats.force)*.82)
 }
}
changed.add(p)
let value=amount*pricePerKg(p)*(bonus?2:1)
if(L(6)&&hypot(X-scanX,Z-scanZ)<scanRadius())value*=2+partLevel(6,0)
works.addSoil(S,robot?'robotMix':'bucketMix',soil,amount,value)
if(robot)S.stock=(S.stock||0)+value;else{load+=amount;S.bag+=value;S.load=load;impact={X,Z,amount,value,at:t};beep(110+R()*38,.19,'triangle')}
physics.eject(X,h,Z)
if(!robot){S.uses??={};S.uses[S.active]=usage(S.active)+1
if(ranks(S,S.active).some(r=>usage(S.active)===practice[r]))message(stats().name+' upgrade ready · Workshop')}
S.harvest??={}

S.harvest[pitKey(p)]=(S.harvest[pitKey(p)]||0)+amount
if(!robot){
 const day=new Date().toISOString().slice(0,10)
 if(S.daily?.day!==day)S.daily={day,kg:0}
 S.daily.kg+=amount
}
if(!prior&&done(p)){
for(let j=0;j<56;j++)confetti.push([16*p+4*cos(j),.25,4*sin(j),3+R()*5,0])
S.cash+=50*rate();message('Found '+finds[level(p)-1]+' · E to restore · +$'+50*rate());beep(980)}
if(depth.reduce((a,b)=>a+b,0)>5600){
for(let j=0;j<depth.length;j++)depth[j]*=.52
message('Fresh silt has settled in '+label(p))}
let m=count(),total=S.excavated[S.z]+=(robot?.48:toolStats.force)*6
if(m<5&&total>=[23,145,390,780,1360][m]*(1+S.z*.32)){
let n=S.z*5+m;S.found[n]=1;message('Unearthed '+relics[n]+'!  ·  E to wash');beep(1250,.45)}
if(count()!==m&&m<2){rebuild=true;message(relics[S.z*5+m]+' found!  '+label(m?1:-1)+' gate opened')}
const prize=!robot&&hunt?.p===p?claim(record,hunt,X,Z,t)*rate():0
if(prize){
 S.cash+=prize;hunt=null;rushUntil=t+15
 message('Treasure! +$'+prize+' · Double speed for 15s')
 beep(1280,.32)
 if(!reduced.matches)for(let j=0;j<24;j++)confetti.push([X+.36*cos(j),h+.25,Z+.36*sin(j),2+R()*3,0])
}
if(prize||!robot&&load===amount)flush();else save()}
const scanRadius=()=>1.1+.25*partLevel(6,1)
let scanX=0,scanZ=0
function steer(bot,tx,tz,speed){
let from=plot(bot.X),to=plot(tx)
let dx=tx-bot.X,dz=tz-bot.Z
if(from!==to){
let gate=(from||to)*8
if(Math.abs(bot.X-gate)>1||Math.abs(bot.Z)>1){
dx=gate-bot.X;dz=-bot.Z
}else{dx=tx-bot.X;dz=-bot.Z}}
else if(Math.abs(Math.abs(bot.X)-8)<.5&&Math.abs(tx)<7.5||Math.abs(Math.abs(bot.X)-8)<.5&&Math.abs(tx)>8.5)dz=-bot.Z
let f=min(1,speed/max(.0001,hypot(dx,dz)))
bot.X+=dx*f;bot.Z+=dz*f
}
function helpers(dt){
let p=plot(x),o=16*p
if(L(6)){
scanX=o+2.3*cos(t*.23);scanZ=2.3*sin(t*.23)
let h=height(scanX,scanZ)
for(let j=0;j<16;j++)round(scanX+scanRadius()*cos(j*PI/8),h+.12,scanZ+scanRadius()*sin(j*PI/8),.065,.065,.065,0x68ffff,-1,4)
round(scanX,1.96+.06*cos(t*5),scanZ,.42,.2,.38,0x46afcd,.5)
for(let j of [-1,1]){box(scanX+j*.43,2.09,scanZ,.5,.045,.18,0x15262e,sin(t*27)*.16);box(scanX+j*.14,1.97,scanZ-.33,.09,.06,.1,0x73ffff,0,-1)}
}
if(L(3)){
let bot=S.bot??={X:-5.45,Z:4.5,cargo:0}
let outbound=guide!==2&&!near(2)&&!bot.cargo&&(load>=cap()||(S.stock||0)>=10*rate())
steer(bot,outbound?x:-5.45,outbound?z:4.5,dt*(4+partLevel(3,0)*1.4))
if(outbound&&hypot(bot.X-x,bot.Z-z)<1.1+.3*(partLevel(3,1)-1)){
delete S.bucketMix;delete S.robotMix
bot.cargo=S.bag+(S.stock||0);S.stock=S.bag=S.load=load=0;guide=0;message('Hauler picked up $'+bot.cargo);save()}
if(bot.cargo&&hypot(bot.X+5.45,bot.Z-4.5)<.5){
S.cash+=bot.cargo;message('Delivered  +$'+bot.cargo+deliver(S,bot.cargo));bot.cargo=0;beep(790);save()}
let a=bot.X,b=bot.Z,h=height(a,b)
box(a,h+.38,b,.92,.4,.78,0x40c998)
for(let j of [-1,1]){box(a+j*.41,h+.19,b,.2,.28,.87,0x22333a);box(a+j*.2,h+.4,b-.4,.15,.1,.03,0xffffd4,0,-1)}
if(bot.cargo)box(a,h+.81,b,.73,.53,.61,0xba7939)
}}
function animate(dt){
animatePlant(geo,!!S.plant?.jobs.length,reduced.matches?0:t)
drawTreasure()
if(S.z<2){for(let i=0;i<4;i++){let a=t*.47+i*PI/2;box(4+cos(a)*1.1,4.22+sin(a)*1.1,7.36,2.3,.11,.13,0x613d30,a);box(4+cos(a)*1.6,4.22+sin(a)*1.6,7.39,1.35,.42,.08,0xffedca,a)}round(4,4.22,7.25,.25,.25,.23,0xc44721)}
physics.step(dt,height,(a,b,c)=>round(a,b,c,.08,.07,.07,0x713c1c,.8,5))
for(let [a,b] of tracks)round(a,height(a,b)+.018,b,.095,.016,.175,0x392115,.4,6)
for(let c of confetti){
c[4]+=dt;c[1]+=c[3]*dt;c[3]-=7*dt
box(c[0],c[1],c[2],.12,.17,.03,c[0]%1>.35?0x3cefea:0xffd146,c[4]*7,-1)}
confetti=confetti.filter(c=>c[1]>0)
helpers(dt)
if(L(2)){
let r=size(S.z,plot(x))/3*(.55+.44*sin(t*.37)),unit={X:diggerX,Z:diggerZ}
steer(unit,16*plot(x)+r*sin(t*.65),r*cos(t*.65),dt*4.6)
let A=diggerX=unit.X,B=diggerZ=unit.Z,h=height(A,B)
box(A,h+.45,B,1,.45,.8,0xf8a32a);box(A,h+.76,B,.65,.32,.55,0x365260);box(A,h+.79,B-.29,.46,.08,.05,0x6bffff,0,-1)
for(let i of [-1,1])box(A+.43*i,h+.21,B,.22,.35,1,0x232d32)
round(A,h,B,.32,.45,.32,0x76858b,.5,6,true)
if(hypot(A-16*plot(A),B)<4.15&&(auto-=dt)<=0){auto=2/(1+.32*(partLevel(2,0)-1));dig(A,B,true)}}
if(L(4)){let a=x+1.4*cos(yaw)+1.7*sin(yaw),b=z+1.7*cos(yaw)-1.4*sin(yaw),h=height(a,b)+.33+.035*sin(t*6)
box(a,h,b,.58,.42,.64,0xd47b31);box(a,h+.25,b-.26,.59,.48,.44,0xe4973e);box(a,h+.14,b-.51,.36,.21,.14,0xffe5ae);box(a,h+.21,b-.6,.12,.09,.1,0x20191a);for(let i of [-1,1]){box(a+i*.15,h+.3,b-.49,.065,.085,.05,0x1b1719);box(a+i*.21,h+.55,b-.27,.14,.2,.14,0x693827,i*.2);box(a+i*.19,h-.21,b,.14,.2,.32,0xffecc9)}}
if(!reduced.matches)weatherFX(climate().phase,x,z,t,tri,scale<.8||S.eco)
if(showMiner){
 const base=height(x,z),stride=reduced.matches?0:.13*sin(walk)
 function part(right,up,forward,w,h,d,color){
  box(x+right*cos(facing)+forward*sin(facing),base+up,z+forward*cos(facing)-right*sin(facing),w,h,d,color,0,0,facing)
 }
 part(0,.91,0,.56,.68,.35,0x176777)
 part(0,.96,-.23,.4,.46,.18,0x7a4228)
 part(0,1.4,0,.38,.38,.38,0xbd7745)
 part(0,1.44,.195,.39,.11,.035,0x173344)
 part(0,1.63,0,.52,.16,.54,0xf6b52e)
 part(0,1.62,.28,.14,.1,.04,0xffefb0)
 for(const side of [-1,1]){
  part(.16*side,.31,side*stride,.23,.62,.26,0x263348)
  part(.38*side,.94,-side*stride,.18,.56,.22,0xd88b32)
 }
}
moving=upload(moving);draw(moving)
if(showMiner)return
renderer.clearDepth()
let swingAngle=sin(swing*PI),a=.74-swingAngle*.43,b=-.29+.03*sin(walk)-swingAngle*.28
let steel=stats().paint,rank=S.gear[S.active],type=S.active
for(let j=0;j<rank;j++)box(a+.12+j*.018,b-.245-j*.04,1.15,.103,.018,.09,rank===6?0xffd451:steel,.42)
box(a+.16,b-.32,1.2,.083,.81,.08,0xa35328,.42);box(a+.07,b-.12,1.19,.114,.31,.11,0x364452,.42)
if(type===0||type===2){
box(a,b+.08,1.18,.39,.43,.055,steel,.42,.35)
box(a-.095,b+.293,1.18,.39,.045,.06,0xe5f1f3,.42)
for(let i of [-1,1])box(a+i*.17,b+.08+i*.076,1.135,.036,.4,.07,0x536875,.42)
box(a,b+.035,1.105,.083,.24,.05,0x465765,.42);round(a,b+.07,1.066,.022,.022,.018,0xffc253)

if(type===2)for(let j of [-1,1])box(a+j*.19,b+.1+j*.085,1.095,.05,.42,.18,steel,.42)
}else{
let iron=0x263944
function piece(dx,dy,w,h,col,angle=0,d=.09,Z=1.16){
box(a+dx*cos(.42)-dy*sin(.42),b+dy*cos(.42)+dx*sin(.42),Z,w,h,d,col,.42+angle)}
piece(0,0,.19,.17,steel)
if(type===1){
piece(0,.05,.58,.075,steel)
for(let j=-3;j<=3;j++)piece(j*.083,.17,.032,.25,0xe5ecdf)}
if(type===3){
piece(0,.09,.24,.19,steel)
piece(0,.31,.075,.37,iron)
for(let j=0;j<5;j++)piece(0,.19+j*.063,.23-j*.03,.039,0xb6cbd3,.35*cos(t*20+j),.12,1.1)}
if(type===4){
piece(0,.12,.56,.18,iron)
for(let j=-2;j<=2;j++){piece(j*.112,.23,.072,.24,steel,sin(t*13+j)*.36);piece(j*.112,.25,.092,.06,0xe3f4ed,0,.11,1.09)}}
if(type===5){
piece(0,.1,.23,.42,iron)
piece(0,.19,.28,.16,steel)
piece(0,.34,.49,.15,iron)
piece(0,.4,.52,.04,0x71f2ff)
for(let j=0;j<4;j++)piece(0,j*.063,.18,.023,0x81ffed,0,.04,1.075)}
}
if(swing>.45)round(a,b+.15,1.07,.19,.12,.09,0x704026,.9)
tool=upload(tool);draw(tool,2)}

function movePlayer(dx,dz){
if(returning>0)return
function allowed(a,b){
if(Math.abs(a)>23.5||Math.abs(b)>7.5)return false
if(Math.abs(a)>7.65&&!unlocked(Math.sign(a)))return false
if(Math.abs(Math.abs(a)-8)<.36&&Math.abs(b)>1.65)return false
if(Math.abs(a+2.24)<1.18&&b>5.46)return false
if(Math.abs(Math.abs(a)-5.45)<2.03&&b>5.23)return false
return true}
if(allowed(x+dx,z))x+=dx
if(allowed(x,z+dz))z+=dz
}

const icons=[
'M9 3H15V6L12 9 9 6Z M12 9V14 M7 14H17V18L12 22 7 18Z',
'M12 2V15 M4 20V15H20V20 M9 15V20 M15 15V20',
'M12 2V11 M5 10L19 10 21 20 3 20Z M8 13L7 17 M16 13L17 17',
'M4 4H20 M8 4V9H16V4 M12 9V22 M8 13L16 11 M8 17L16 15 M9 21L15 19',
'M5 2L10 13 M19 2L14 13 M3 14H21V19H3Z M6 16V22 M12 16V22 M18 16V22',
'M9 3H15V14H9Z M9 10H15 M9 14L3 18V21H21V18L15 14']
let beltState='',impact=null
function html(id,value){let el=$(id);if(el._last!==value){el.innerHTML=value;el._last=value}}
function belt(){
let state=S.gear.join(',')+':'+S.active
if(state===beltState)return
beltState=state
html('belt',icons.map((path,i)=>{
let owned=S.gear[i]>=0,title=equipment[i][0]+(owned?' +'+S.gear[i]:' · '+gearGate(i))
return '<button aria-label="'+title+'" title="'+title+'" aria-pressed="'+(S.active===i)+'" '+(owned?'onclick="equip('+i+')"':'disabled')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+(owned?path:'M6 10H18V21H6Z M8 10V7A4 4 0 0 1 16 7V10')+'"/></svg>'+(i+1)+(owned?' · +'+S.gear[i]:'')+'</button>'}).join(''))}
const radar=$('radar').getContext('2d')
function miniMap(){
let c=radar
c.clearRect(0,0,388,130)
c.save();c.translate(194,65);c.scale(7.7,-7.7)
function circle(a,b,r,k){c.fillStyle=k;c.beginPath();c.arc(a,b,r,0,2*PI);c.fill()}
for(let p of [-1,0,1]){
let a=16*p
c.fillStyle=unlocked(p)?'#344f42':'#233031';c.fillRect(a-7.85,-7.8,15.7,15.6)
circle(a,0,4.6,unlocked(p)?'#495955':'#162225')
if(unlocked(p)&&!done(p)){
 const grid=progress(S.z,p).grid,unit=4.35/(size(S.z,p)+.5)
 c.fillStyle='#cc8751'
 for(const q of disk(S.z,p))if(!(grid[q]>=2))
  c.fillRect(a+(q%31-15.5)*unit,(floor(q/31)-15.5)*unit,unit+.025,unit+.025)
}
c.lineWidth=.49;c.strokeStyle='#98f0ac';c.beginPath();c.arc(a,0,4.65,PI/2,PI/2+2*PI*min(1,mined(p)/quota(p)));c.stroke()
if(p){c.fillStyle=unlocked(p)?'#dec289':'#e77850';c.fillRect(p*8-.65,-1.75,1.3,3.5)}
c.save();c.scale(1,-1);c.font='bold 2.55px Segoe UI';c.textAlign='center';c.fillStyle='#fff3ce';c.fillText(done(p)?'✓':unlocked(p)?level(p):'×',a,unlocked(p)&&!done(p)?7.4:1);c.restore()}
for(let i of [-1,1]){c.fillStyle=i<0?'#ffbc39':'#51e9f6';c.fillRect(i*5.45-1.5,4.3,3,2.8)}
if(hunt){
 circle(hunt.x,hunt.z,1.1,'#422610')
 circle(hunt.x,hunt.z,.82,'#ffda55')
}
circle(-2.24,5.65,.91,'#ce92ff')
if(L(2))circle(diggerX,diggerZ,.66,'#ff8651')
if(L(3)&&S.bot)circle(S.bot.X,S.bot.Z,.66,'#7ae5ae')
c.translate(x,z);c.rotate(-yaw)
c.fillStyle='#ffffed';c.strokeStyle='#0a221d';c.lineWidth=.33;c.beginPath();c.moveTo(0,1.8);c.lineTo(1.15,-1.2);c.lineTo(0,-.68);c.lineTo(-1.15,-1.2);c.closePath();c.fill();c.stroke();c.restore()}
function objective(p){
if(near(2))return 'J · Open mud factory'
if(done(p)&&!progress(S.z,p).restored&&!near(-1)&&!near(1)&&load<cap())return 'E · Restore '+finds[level(p)-1]
if(near(-1))return order(S).label
if(near(1))return 'Tools, equipment and automation'
if(load>=cap())return L(3)?'Wait for the hauler':'Sell at the gold counter'
if(count()<2)return 'Find '+(count()?'one more relic for the east gate':'a relic to open the west gate')
if(!done(p)&&mined(p)>=quota(p)*.5)return 'Emerging · '+finds[level(p)-1]
if(!done(p))return Math.floor(100*mined(p)/quota(p))+'% cleared · $'+50*rate()+' bonus'
let next=[0,-1,1].find(q=>!done(q))
if(next!=null)return 'Go to '+label(next)+' · '+(quota(next)-mined(next))+' patches left'
if(S.z<S.open)return 'M · Travel to '+names[S.open]
if(S.open===7)return count()<5?'Find the remaining Core relics':count(7,true)<5?'E · Restore the Core relics':cleared()<24?'M · Finish earlier pits':'M · Choose your ending'
if(count()<3)return 'Find a third relic for the next region'
return 'M · '+names[S.open+1]+' · $'+100*2**S.open}
function navigation(){
let p=plot(x),g=guide||(load>=cap()&&!L(3)?-1:0)
let data=[]
function marker(X,Y,Z,title,ink){
let a=X-x,b=Z-z,c=Y-y,h=a*cos(yaw)-b*sin(yaw),q=b*cos(yaw)+a*sin(yaw),d=q*cos(pitch)+c*sin(pitch)
if(d<1.1)return
let left=innerWidth/2+.74*innerHeight*h/d,top=innerHeight*(.5-.74*(c*cos(pitch)-q*sin(pitch))/d)
if(left<62||left>innerWidth-62||top<50||top>innerHeight*.81)return
if((left<288&&top<178)||(Math.abs(left-innerWidth/2)<innerWidth*.17+65&&top<132)||(left>innerWidth-367&&top<98))return
data.push('<div class="pin" style="left:'+left+'px;top:'+top+'px;--ink:'+ink+'">'+title+'</div>')}
for(let i of [-1,1]){
if(i<0&&(guide===2||near(2)))marker(-2.24,2.52,6.25,'FACTORY · J','#d1a2ff')
marker(i*5.45,3.14,5.25,(i<0?'SELL · F':'UPGRADE · B')+'  '+Math.ceil(dist(i))+'m',i<0?'#ffbd39':'#59eafa')
if(!p||i===p)marker(i*8,3.33,0,p?'Base camp':label(i)+(unlocked(i)?' · ×'+(i<0?2:3):' · '+(i<0?1:2)+' finds'),unlocked(i)?'#9bed87':'#ff9661')}
html('pins',data.join(''))
const total=quota(p),left=max(0,total-mined(p))
const remaining=left?left+' of '+total+' patches left':'Pit cleared'
let info=label(p)+' · '+works.soil(S.z,p).name+' · $'+pricePerKg(p)+'/kg'
if(g&&!near(g)){
let a=p?p*8:g===2?-2.24:g*5.45,b=p?0:g===2?5.65:4.65
let angle=Math.atan2(a-x,b-z)-yaw
info=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/PI)%8+8)%8]+'  '+(p?'Base gate':g===2?'Factory':g<0?'Depot':'Workshop')+' · '+Math.ceil(hypot(a-x,b-z))+'m'
}
$('goal').textContent=info+' · '+remaining
$('fill').style.width=min(100,100*mined(p)/quota(p))+'%'
$('objective').textContent=objective(p)
belt();miniMap();treasureHUD(p)
let age=impact?t-impact.at:99
$('gain').textContent=age<.84?'+'+impact.amount+' kg · $'+impact.value:''
$('gain').style.opacity=max(0,min(1,(.84-age)*3))
$('gain').style.top=(43-min(age,1)*6)+'%'
$('depot').textContent='F · '+(near(-1)?'Sell $'+(S.bag+(S.stock||0)):'Depot '+Math.ceil(dist(-1))+'m')
$('shop').textContent='B · Workshop'+(near(1)?'':' '+Math.ceil(dist(1))+'m')
html('crew',[S.plant?.jobs.length?'Factory · '+S.plant.jobs.length+' processing':'',L(2)?'Digger · $'+(S.stock||0)+' waiting':'',L(3)?S.bot?.cargo?'Hauler · $'+S.bot.cargo+' in transit':'Hauler · ready':'',L(6)?'Drone · '+(2+partLevel(6,0))+'× in ring':''].filter(Boolean).map(a=>'<span>'+a+'</span>').join(''))
$('prompt').textContent=near(2)?'J · Open mud factory':near(-1)&&!S.bag&&!S.stock?'W · Walk back to the pit':near(-1)?'F · Sell at depot':near(1)?'B · Open workshop':load>=cap()?L(3)?'Full · Hauler approaching':works.unlocked(S)?'Full · F sell or J process':'Full · Walk to the gold depot':target?(pit(p)[id(target[0]-16*p,target[1])]>=17?'Bedrock · Aim elsewhere':document.pointerLockElement?'Hold to dig · Esc to release':'Hold left mouse to dig · L to lock'):'Move mouse or slide one finger to look'
}
function update(dt){
 const finished=works.step(S,dt)
 if(finished){
  const ledger={z:finished.zone,cash:0,orders:S.orders??={}}
  const bonus=deliver(ledger,finished.raw)
  S.cash+=ledger.cash
  message('Factory shipment +$'+finished.payout+bonus);beep(880);flush()
 }else if(S.plant?.jobs.length&&floor(t/4)!==floor((t+dt)/4))save()
if(returning>0){
const alpha=min(1,dt/returning)
const turn=Math.atan2(-x,-z)-yaw
yaw+=Math.atan2(sin(turn),cos(turn))*alpha
pitch+=(-.39-pitch)*alpha
returning-=dt
}
t+=dt;if(hunt&&hunt.until<=t)hunt=null
swing=max(0,swing-dt*digSpeed())
yaw+=((keys.ArrowRight||0)-(keys.ArrowLeft||0))*dt*1.7
pitch=max(-1.42,min(1.18,pitch+((keys.ArrowUp||0)-(keys.ArrowDown||0))*dt))
let A=(keys.KeyW||0)-(keys.KeyS||0),B=(keys.KeyD||0)-(keys.KeyA||0),v=dt*(keys.ShiftLeft?5:3)/max(1,hypot(A,B))
if(A||B){
 const turn=yaw+Math.atan2(B,A)-facing
 facing+=Math.atan2(sin(turn),cos(turn))*min(1,dt*14)
}
movePlayer((A*sin(yaw)+B*cos(yaw))*v,(A*cos(yaw)-B*sin(yaw))*v)
if(guide&&near(guide))guide=0
if(A||B){walk+=v*5;if(walk>step){step=walk+3;if(hypot(x-plot(x)*16,z)<4.3)tracks.push([x+.11*cos(yaw)*(tracks.length%2?1:-1),z]);if(tracks.length>24)tracks.shift()}}
y+=(1.62+height(x,z)+(reduced.matches?0:.036*sin(walk))-y)*min(1,dt*12)
target=seek();if((hold||keys.Space)&&!swing&&target&&load<cap()){swing=1;dig(...target)}
if(notice>0&&(notice-=dt)<=0)$('toast').textContent=''
if(t<nextHUD)return
nextHUD=t+.066
let dirtyFind=count()>count(S.z,true)
$('zone').textContent='LEVEL '+level(plot(x))+' / 24 · '+names[S.z]
html('money','<strong>$'+S.cash.toLocaleString()+'</strong> &nbsp; · &nbsp; '+count()+'/5 finds')
let i=S.active,r=S.gear[i],levels=ranks(S,i),n=practice[min(...levels)]
let available=levels.flatMap((level,j)=>level<6&&usage(i)>=practice[level]?[cost(i,j,level)]:[])
let skill=!n?'Fully upgraded':available.length?'Upgrades from $'+min(...available):usage(i)+' / '+n+' cuts to upgrade'
html('bag','<small>'+stats().name+' · '+Math.round(1000/digSpeed())+' ms · $'+S.bag+'</small>'+load+' / '+cap()+' kg <progress value="'+load+'" max="'+cap()+'"></progress><div class="skill">'+skill+'</div>')
html('museum','E · Museum'+(dirtyFind?' <strong>●</strong>':''))
navigation()
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let last=0,nextHUD=0,scale=1,frames=0,elapsed=0
const samples=[]
function frame(now){
const delta=now-last
if(delta<(S.eco?32:15.8)){requestAnimationFrame(frame);return}
const dt=min(.08,delta/1000);last=now
if(!panel){
samples.push(delta)
if(samples.length===300){
 console.info({event:'frame_ms',p95:Math.round(samples.sort((a,b)=>a-b)[284])})
 samples.length=0
}
if((elapsed+=delta)>1400){
const mean=elapsed/(frames+1)
if(mean>29)scale=max(.55,scale-.15)
else if(mean<19)scale=min(1,scale+.05)
elapsed=frames=0
}else frames++
const ratio=min(scale,Math.sqrt((S.eco?360000:1080000)/(innerWidth*innerHeight)))
const width=max(1,floor(innerWidth*ratio)),heightPx=max(1,floor(innerHeight*ratio))
if(canvas.width!==width||canvas.height!==heightPx)renderer.setSize(width,heightPx,false)
if(weatherStep(dt,t,{climate,pit,sand,message,save,$}))dirty=true;update(dt);if(rebuild){build();rebuild=false}if(dirty||changed.size)surface()
uniforms.time.value=t
const hit=!S.noRing&&target?.every(Number.isFinite)?target:null
const ok=hit&&load<cap()&&pit(plot(x))[id(hit[0]-16*plot(x),hit[1])]<17
uniforms.cursorSpot.value=[hit?hit[0]:0,hit?hit[1]:0,hit?stats().radius/3:0,ok?1:0]
let back=0
if(S.third){
 for(let d=.1;d<=2.61;d+=.1){
  const a=x-d*sin(yaw)*cos(pitch),b=z-d*cos(yaw)*cos(pitch)
  if(Math.abs(a)>23.65||Math.abs(b)>7.65||Math.abs(Math.abs(a)-8)<.42&&Math.abs(b)>1.6||
    Math.abs(Math.abs(a)-5.45)<2.22&&b>5.32||y-d*sin(pitch)+d*.29<height(a,b)+.32)break
  back=d
 }
}
showMiner=back>=1.1
if(!showMiner)back=0
const lift=back*.29
const reach=target?hypot(target[0]-x,target[1]-z)/max(.1,cos(pitch)):5
const viewPitch=Math.atan2((reach+back)*sin(pitch)-lift,(reach+back)*cos(pitch))
uniforms.eye.value=[x-back*sin(yaw)*cos(pitch),y-back*sin(pitch)+lift,z-back*cos(yaw)*cos(pitch)]
uniforms.rot.value=[cos(yaw),sin(yaw),cos(viewPitch),sin(viewPitch)];uniforms.aspect.value=innerWidth/innerHeight
let phase=climate().phase
uniforms.storm.value=[0,1,.25,.53][phase]
uniforms.sky.value=color([palette[S.z][0],0xa8693e,0x697888,0x35485f][phase])
uniforms.haze.value=color([palette[S.z][1],0xe4ab68,0xcdc2ab,0x92adbc][phase])
draw(skybuf,0);draw(scene);for(const mesh of ground)draw(mesh);animate(dt)}
requestAnimationFrame(frame)}

function resume(){ignoreMenuMove=true;hover=null;nextHUD=0;panel='';$('overlay').innerHTML='';keys={};hold=false}

const upgrades=['','Bucket','Digger','Hauler','Scout · companion','Restorer · double rewards','Survey drone'],costs=[0,22,115,620,180,250,21000],limits=[0,10,6,6,1,1,6]
const botReq={2:2,3:5,6:10}
function machineGate(i){
if(L(i))return ''
if(i===5&&!S.open)return 'Unlock Old Farm'
if(botReq[i]&&cleared()<botReq[i])return 'Clear '+botReq[i]+' pits'

if(i===3&&L(2)<3)return 'Digger Lv 3'
if(i===6&&L(3)<3)return 'Hauler Lv 3'
return ''}
function price(i){return Math.ceil(costs[i]*(botReq[i]?1.65:1.85)**L(i))}
function machineCost(i,level){return Math.ceil(costs[i]*1.65**level/systems[i].length)}
function tune(i,j){
 if(!near(1)||!systems[i]||!L(i)||!Number.isInteger(j)||!systems[i][j])return
 const levels=machineLevels(i).slice(),amount=machineCost(i,levels[j])
 if(levels[j]>=limits[i]||S.cash<amount)return
 S.cash-=amount;levels[j]++;S.machineParts??={};S.machineParts[i]=levels
 S.levels[i]=max(...levels);beep(770);save();menu('Workshop')
}
function buy(i){
if(systems[i]&&L(i))return
if(!near(1)||machineGate(i)||S.cash<price(i)||L(i)>=limits[i])return
S.cash-=price(i);S.levels[i]=L(i)+1;beep(770);save();menu('Workshop')}
let tabIndex=0
function shopTab(i){tabIndex=i;menu('Workshop')}
function catalogue(row,btn){
let html='<div class="row">'+['Tools','Gear','Automation'].map((n,i)=>btn(n,'shopTab('+i+')',tabIndex===i)).join('')+'<strong>'+cleared()+'/24 pits</strong></div>'
if(tabIndex===0){
 const i=S.active,levels=ranks(S,i)
 const values=a=>[Math.round(1000/a.speed)+' ms per cut',a.mass+' kg per cut',(a.radius/3).toFixed(2)+' m',a.force.toFixed(2)]
 const current=values(stats(i))
 const selector=equipment.map(([name],j)=>S.gear[j]<0?'':btn(name,'equip('+j+')',i===j)).join('')
 const upgrades=upgradeTracks.map((name,j)=>{
  const level=levels[j],price=cost(i,j,level),needed=practice[level]
  const next=levels.slice();next[j]++
  let detail='<b>'+name+' · '+parts[i][j]+'</b><small>Level '+level+'/6 · '+current[j]+'</small>'
  if(level===6)return row(detail,'Max')
  detail+='<small class="next">Next +'+(level+1)+' · '+values(statsFor(i,next))[j]+'</small>'
  if(usage(i)<needed)detail+='<small>'+usage(i)+' / '+needed+' cuts</small>'
  return row(detail,btn('Upgrade $'+price,'gearBuy('+i+','+j+')',!near(1)||usage(i)<needed||S.cash<price))
 }).join('')
 const locked=equipment.map(([name,,,mass,speed,,, ,style],j)=>S.gear[j]>=0?'':row(name+'<small>'+style+' · '+mass+' kg · '+Math.round(1000/speed)+' ms</small>',gearGate(j)||btn('Buy $'+gearCost(j),'gearBuy('+j+')',!near(1)||gearCost(j)>S.cash))).join('')
 return html+'<p>Choose a tool to equip it. Each part upgrades separately. Reach level 4 on any part to qualify for the next tool.</p><div class="row">'+selector+'</div><h3>'+equipment[i][0]+'</h3>'+upgrades+(locked?'<h3>More tools</h3>'+locked:'')
}
return html+(tabIndex===2?'<p>Clear two pits for a digger. Diggers stockpile, haulers deliver to the depot, and survey drones boost the marked soil.</p>':'<p>Increase carrying capacity and restoration rewards.</p>')+(tabIndex===2?[2,3,6]:[1,4,5]).map(i=>{
let r=L(i),gate=machineGate(i)
if(r&&systems[i]){
 const values=n=>({2:[(2/(1+.32*(n-1))).toFixed(2)+' s',2*n+' kg',((2+.45*n)/3).toFixed(2)+' m',(.55+n*.25).toFixed(2)],3:[(4+n*1.4).toFixed(1)+' m/s',(1.1+.3*(n-1)).toFixed(1)+' m'],6:[(2+n)+'×',(1.1+n*.25).toFixed(2)+' m']})[i]
 return '<h3>'+upgrades[i]+'</h3>'+machineLevels(i).map((n,j)=>{
  const amount=machineCost(i,n)
  return row(systems[i][j]+' · '+n+'/6<small>'+values(n)[j]+(n<6?' → '+values(n+1)[j]:'')+'</small>',n===6?'Max':btn('Upgrade $'+amount,'tune('+i+','+j+')',!near(1)||S.cash<amount))
 }).join('')
}
const effect=n=>({1:(12+n*10)+' kg capacity',2:2*n+' kg per cut · '+(2/(1+.32*(n-1))).toFixed(2)+' s interval',3:(4+n*1.4).toFixed(1)+' m/s',4:'Scout companion',5:'Double restoration rewards',6:(2+n)+'× · '+(1.1+n*.25).toFixed(2)+' m radius'})[i]
const current=r||i===1?'<small>'+effect(r)+'</small>':''
const future=r<limits[i]?'<small class="next">Next · '+effect(r+1)+'</small>':''
return row(upgrades[i]+' <strong>'+r+'/'+limits[i]+'</strong>'+current+future,gate||btn(r===limits[i]?'Max':(r?'Upgrade':'Buy')+' $'+price(i),'buy('+i+')',!near(1)||r===limits[i]||S.cash<price(i)))}).join('')}
function discovery(id){
 const zone=floor(id/3),side=sideFor(id)
 return {zone,side,record:progress(zone,side),ready:complete(zone,side)}
}
function gallery(id){
 if(!Number.isInteger(id)||!finds[id])return
 const {record,ready}=discovery(id)
 if(!ready)return
 const show=record.restored
 menu(finds[id],'<canvas id="exhibit" width="600" height="300" aria-label="Drag to rotate the find"></canvas><p>Drag to rotate · '+(show?'Restored':'Recovered from the mud')+'</p><div class="row"><button onclick="menu(\'Museum\')">Museum</button><button class="gold" id="restoreFind">'+(show?S.display===id+1?'On display':'Display at camp':'Restore & display')+'</button></div>')
 const canvas=$('exhibit'),button=$('restoreFind')
 let angle=-.42,last
 paint(canvas,id,angle,show)
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e.clientX}
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  angle+=(e.clientX-last)*.013;last=e.clientX;paint(canvas,id,angle,show)
 }
 button.disabled=show&&S.display===id+1
 button.onclick=()=>{
  if(!show&&!restore(S,id,record,ready))return
  S.display=id+1;dirty=rebuild=true;flush();beep(950);gallery(id)
 }
}
function collection(row,btn){
 const order=finds.map((_,i)=>i).filter(i=>floor(i/3)<=S.open)
 const restored=order.filter(id=>discovery(id).record.restored).length
 return '<h3>Buried World · '+restored+'/24 restored</h3><p>Clear a pit to recover its find. Your chosen piece stands between the depot and workshop.</p>'+order.reverse().sort((a,b)=>Number(floor(b/3)===S.z)-Number(floor(a/3)===S.z)||a-b).map(id=>{
  const {zone,side,record,ready}=discovery(id)
  const title=ready?finds[id]:'Buried find'
  return row('No. '+(id+1)+' · '+title+'<small>'+names[zone]+' · '+(side===0?'Center':side<0?'West':'East')+'</small>',ready?btn(record.restored?S.display===id+1?'On display':'View':'Restore','gallery('+id+')'):record.count+'/'+disk(zone,side).length+' patches')
 }).join('')+'<h3>Small relics</h3>'
}
function processMud(){
 if(panel!=='Factory'||!near(2)||!works.enqueue(S))return
 load=0;flush();resume();beep(520);message('Washer started · Keep digging')
}
function upgradeLine(i,j){
 if(panel!=='Factory'||!near(2)||!works.improveLine(S,i,j))return
 flush();menu('Factory')
 const details=document.querySelector('[data-line="'+i+'"]')
 details.open=true;details.scrollIntoView({block:'nearest'})
}
function menu(name,content=''){

guide=0;hover=null;drag=null;panel=name;hold=false;keys={};document.exitPointerLock?.()
let row=(a,b)=>'<div class="row"><span>'+a+'</span>'+b+'</div>',btn=(s,f,d=false)=>'<button '+(d?'disabled':'')+' onclick="'+f+'">'+s+'</button>'
if(name==='Factory'){
 if(!near(2)&&works.unlocked(S))guide=2
 content=panelHTML(S,near(2),row,btn)
}
if(name==='Workshop'){
 if(!near(1))guide=1
 content=(guide?'<p class="preview">Preview only · Walk '+Math.ceil(dist(1))+' m to the blue workshop to buy upgrades.</p>':'')+catalogue(row,btn)
}
if(name==='Map')content=btn('J · Mud factory','menu(&quot;Factory&quot;)')+'<p>'+document.body.dataset.daily+' · '+(S.daily?.day===new Date().toISOString().slice(0,10)?S.daily.kg:0)+' kg dug</p><p><strong>'+order(S).label+'</strong><br>Sell mud here or send the hauler. Each region tracks its own orders.</p><p>Each region has three pits. Find one relic for the west gate and two for the east. Meet all three targets and find three relics to buy the next region. Complete 24 pits and restore the five Core relics for the finale.</p>'+names.map((v,i)=>row('0'+(i+1)+' &nbsp; '+v+' · '+count(i)+'/5 finds<br><small>'+sites[i].join(' · ')+'</small><small>'+[0,-1,1].map(p=>progress(i,p).count+'/'+disk(i,p).length).join(' · ')+' patches</small>',i<=S.open?btn(i===S.z?'Here':'Travel','enter('+i+')'):i===S.open+1?btn('Buy $'+(100*2**(i-1)),'travel()',!ready()||S.cash<100*2**S.open):'Locked')).join('')+(count(7,true)==5&&cleared()===24?btn('Choose ending','finish()'):'')
if(name==='Museum')content=collection(row,btn)+'<p>'+Object.values(S.found).filter(n=>n===2).length+'/40 restored · '+names[S.z]+' collection</p>'+relics.map((v,i)=>floor(i/5)!=S.z?'':row(S.found[i]?v:'Hidden find '+(i%5+1),S.found[i]===2?'<b>Restored</b>':S.found[i]?btn('Wash','wash('+i+')'):'Buried')).join('')+'<p>'+(count(S.z,true)==5?lore[S.z]:'Keep digging to uncover the full story.')+'</p>'+ (count(7,true)==5&&cleared()===24?btn('Choose ending','finish()'):'')
if(name==='Help'||name==='Pause')content='<p>You bought an abandoned yard for $100. Dig up the mud, sell each bucket and restore what the previous owner hid. Follow the trail down to the Core.</p><p>After your first sale, press J for the purple factory. Clay and mineral soil need more power. Sandy soil clears faster. Press Q to scan for a buried chest at 0%, 30% and 65% clearance in each pit. Dig inside the gold ring for cash and 15 seconds of double digging speed. Missed scans are free to repeat. Every pit conceals a Buried World find. Clear all patches, press E to restore it, then display it at camp. V switches cameras. G toggles fullscreen. Dig every brown patch until it turns grey. Sandstorms deposit sand. Rain turns it into fresh mud worth double until the storm clears. Move your mouse or slide one finger on the trackpad to look around. No click needed. Two-finger scrolling and arrow keys also work. Right-click or press L to lock mouse look, Esc to release. Hold left mouse or Space to dig at the equipped speed. WASD to walk, Shift to run.</p><p>Walk to the gold depot and press F to sell. Walk to the blue workshop and press B to upgrade. Press either key from far away for directions. E opens the museum. M opens the map. P pauses. Progress saves in this browser.</p>'+row('Low load · 30 FPS',btn(S.eco?'On':'Off','S.eco=!S.eco;save();menu(panel)'))+row('Look sensitivity','<input aria-label="Look sensitivity" type="range" min="0.1" max="5" step="0.05" value="'+(S.sensitivity||1)+'" id="lookSpeed"><output>'+(S.sensitivity||1)+'×</output>')+row('Dig outline',btn(S.noRing?'Off':'On','S.noRing=!S.noRing;save();menu(panel)'))+row('Sound effects',btn(S.sound?'On':'Off','S.sound=!S.sound;save();menu(panel)'))+row('Endings discovered · '+S.end.length+'/4',btn('New game','resetGame()'))
$('overlay').innerHTML='<article><small>The Mud Pit &nbsp; / &nbsp; $'+S.cash+'</small><h1>'+name+'</h1>'+content+'<br><button class="gold" onclick="resume()">Back to pit</button></article>'
const slider=$('lookSpeed')
if(slider){
 slider.oninput=()=>{S.sensitivity=slider.valueAsNumber;slider.nextElementSibling.textContent=S.sensitivity.toFixed(2)+'×';save()}
 slider.onchange=flush
}
}
function resetGame(){if(confirm('Erase this save and start again?')){S=fresh();migrate();load=0;enter(0)}}
function ready(){return count(S.open)>=3&&[0,-1,1].every(p=>complete(S.open,p))}
function travel(){let cost=100*2**S.open;if(S.cash>=cost&&ready()&&S.open<7){S.cash-=cost;enter(++S.open);message(names[S.z]+'  ·  $'+rate()+' per kg')}}
function finish(){if(cleared()<24)return message('Complete all 24 pits first');menu('The last dig',['Sell the Core','Seal the pit','Wake the town','Return all 40 treasures'].map((v,i)=>'<div class="row"><button '+(i===3&&Object.values(S.found).filter(n=>n===2).length!==40?'disabled':'')+' onclick="ending('+i+')">'+v+'</button></div>').join(''))}
function ending(i){if(!S.end.includes(i))S.end.push(i);save();menu(['The buyer','Still earth','Homecoming','The keeper'][i],'<p>'+['A briefcase arrives. By dawn the yard is gone. A new deed for $100 waits in your mailbox.','You lay down the shovel. The heartbeat resumes, softer now. Wildflowers cover the fence.','The engine turns. A train rises into the sunrise, full of people who remember your name.','Each treasure clicks into place. The town unfolds above the soil. Your museum becomes its first home.'][i]+'</p><strong>Ending '+(i+1)+' of 4</strong>')}
function wash(i){
menu(relics[i],'<p>Drag over the mud to restore this find.</p><canvas id="wash" width="480" height="240"></canvas><div id="result"></div>')
let c=$('wash'),g=c.getContext('2d'),tiles=new Set()
let metal=g.createLinearGradient(0,20,0,220);['#fffbd5','#eb9521','#ffff96','#9c4e15'].forEach((v,j)=>metal.addColorStop(j/3,v))
g.fillStyle='#11282a';g.fillRect(0,0,480,240);g.fillStyle=metal;g.font='bold 146px Segoe UI Symbol';g.textAlign='center';g.fillText(Array.from('⚷◷⚊○▤♟Ω▣♞✪●◉✥⚓◒⚡♜▦⚙▥◡▧◍♛♟♜◴†✂▣☀♝♣▤◉✦◎◆❖♥')[i],240,170)
let clean=g.getImageData(0,0,480,240)
for(let j=0;j<400;j++){let a=R()*PI*2,r=Math.sqrt(R());g.fillStyle=['#663820','#814629','#542c19'][j%3];g.beginPath();g.arc(240+115*r*cos(a),120+80*r*sin(a),28,0,7);g.fill()}

function rub(e){if(!e.buttons||S.found[i]!==1)return;let b=c.getBoundingClientRect(),a=(e.clientX-b.left)*480/b.width,d=(e.clientY-b.top)*240/b.height
for(let j=0;j<48;j++)for(let k=0;k<24;k++)if(hypot(j*10-a,k*10-d)<35){g.putImageData(clean,0,0,j*10,k*10,10,10);if(hypot((j-24)/13,(k-12)/10)<1)tiles.add(j+k*48)}
let p=min(100,floor(tiles.size/3.35));$('result').textContent=p+'% clean'
if(p===100){g.putImageData(clean,0,0);let value=35*rate()*(1+L(5));S.cash+=value;S.found[i]=2;save();beep(1000,.35);$('result').innerHTML='<b>Restored · +$'+value+'</b> <button onclick="menu(\'Museum\')">Collection</button>'}}
c.onpointermove=c.onpointerdown=rub}

function look(dx,dy){
if(panel||!Number.isFinite(dx+dy))return
if(dx||dy)returning=0
const speed=lookRate(S.sensitivity);yaw+=dx*speed;pitch=max(-1.42,min(1.18,pitch-dy*speed))
}
function lock(){
if(document.pointerLockElement){document.exitPointerLock();return}
let fallback=()=>message('Mouse lock unavailable · move to look')
try{if(!canvas.requestPointerLock)return fallback()
canvas.requestPointerLock()?.catch(fallback)}catch{fallback()}}
document.onpointerlockerror=()=>message('Move the mouse or slide one finger to look')
document.onpointerlockchange=()=>{hover=null;hold=false;drag=null;keys={}}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
if(panel)return
if(e.isPrimary===false)return
if(e.button===0&&e.pointerType!=='touch'){hold=true;scoop()}
if(document.pointerLockElement)return
drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0,button:e.button}
canvas.setPointerCapture?.(e.pointerId)
}
function scoop(){let q=seek();if(q&&!swing){swing=1;dig(...q)}}
let hover=null,ignoreMenuMove=false
canvas.onpointerenter=e=>{hover=ignoreMenuMove?null:{x:e.clientX,y:e.clientY}}
canvas.onpointerleave=()=>{hover=null}
canvas.onpointermove=e=>{
if(panel||document.pointerLockElement||e.isPrimary===false)return
if(hold&&!(e.buttons&1))hold=false
if(drag&&e.pointerId!==drag.id)return
if(!drag&&e.pointerType==='touch')return
ignoreMenuMove=false
const prev=drag||hover
if(!prev){hover={x:e.clientX,y:e.clientY};return}
const dx=prev?e.clientX-prev.x:e.movementX||0
const dy=prev?e.clientY-prev.y:e.movementY||0
hover={x:e.clientX,y:e.clientY}
if(drag){drag.d+=hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY}
look(dx,dy)
}
canvas.onpointerup=e=>{
hold=false
if(drag?.id===e.pointerId&&drag.d<6&&!panel){
if(drag.button===0&&e.pointerType==='touch')scoop()
if(drag.button===2)lock()}
drag=null}
canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;hold=false}
window.onmousemove=e=>{if(document.pointerLockElement===canvas)look(e.movementX,e.movementY)}
canvas.addEventListener('wheel',e=>{
if(panel||e.ctrlKey)return
e.preventDefault()
let k=e.deltaMode?15:1
look(k*e.deltaX,k*e.deltaY)
},{passive:false})
function camera(){
 S.third=!S.third
 $('camera').textContent=S.third?'TPP':'FPP'
 save()
}
$('camera').onclick=camera
$('camera').textContent=S.third?'TPP':'FPP'
window.onkeydown=e=>{
let k=e.code
if(e.repeat){if(k==='Space')e.preventDefault();return}
if(k==='Escape'||(panel&&k==='KeyP')){if(panel!=='Factory')guide=0;return resume()}
if(panel)return
if(k==='Space'){e.preventDefault();scoop()}
if(k==='KeyV'&&!e.repeat)return camera()
if(k==='KeyQ')return treasureScan()
if(k==='KeyG')return toggleScreen()
if(k==='KeyL')return lock()
if(/^Digit[1-6]$/.test(k))return equip(Number(k.slice(-1))-1)
keys[k]=1
let m={KeyJ:'Factory',KeyB:'Workshop',KeyE:'Museum',KeyM:'Map',KeyP:'Pause'}[k]
if(m)menu(m)
if(k==='KeyF')sell()
}
window.onkeyup=e=>keys[e.code]=0
window.onblur=()=>{hover=null;drag=null;hold=false;keys={};flush()}
document.onvisibilitychange=()=>{if(document.hidden){if(pending)flush();if(!panel)menu('Pause')}}
Object.assign(window,{processMud,upgradeLine,gallery,toggleScreen,menu,resume,tune,shopTab,gearBuy,buy,equip,enter,travel,finish,wash,resetGame,ending,sell,save})
Object.defineProperties(window,{S:{configurable:true,get:()=>S},panel:{configurable:true,get:()=>panel}})
enter(S.z);requestAnimationFrame(frame)
}