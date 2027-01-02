// A batch carries its original sale value and district through the pipeline.
export const soils=[
 {name:'Loam',color:0x79442b,mix:[.5,.4,.1],force:1},
 {name:'Red clay',color:0x984b31,mix:[.15,.8,.05],force:.8},
 {name:'Mineral soil',color:0x524656,mix:[.2,.25,.55],force:.72},
 {name:'Sandy soil',color:0x986640,mix:[.8,.15,.05],force:1.18}
]
export const soil=(zone,p)=>soils[(zone+(p===0?0:p<0?1:2))%4]
export const machines=['Mud washer','Glass furnace','Brick kiln','Refinery']
export const product=['Sand → glass','Clay → bricks','Minerals → metal']
export const upgrades=['Capacity','Cycle time','Efficiency','Storage']
export const unlocked=s=>Object.values(s.orders||{}).some(n=>n>0)
export function line(s,i){
 const [capacity,speed,yieldRank,storage]=s.plant?.levels[i]||[0,0,0,0]
 return {kg:(i?4:8)+capacity*(i?3:6),seconds:(i?6:5)/(1+speed*.28),
 multiplier:[1,1.4,1.6,2.2][i]+yieldRank*.12,slots:1+storage}
}
export const price=(i,j,n)=>Math.ceil([22,27,38,30][j]*(1+i*.2)*1.85**n)
export function plant(s){
 return s.plant??={levels:machines.map(()=>[0,0,0,0]),jobs:[],earned:0}
}
export function improveLine(s,i,j){
 if(!unlocked(s)||!Number.isInteger(i)||!machines[i]||!Number.isInteger(j)||!upgrades[j])return false
 const levels=plant(s).levels[i],n=levels[j],cost=price(i,j,n)
 if(n>=5||cost>s.cash)return false
 s.cash-=cost;levels[j]++
 return true
}
export function addSoil(s,source,type,kg,value){
 const mix=s[source]??={weight:[0,0,0],value:[0,0,0]}
 type.mix.forEach((fraction,i)=>{
  mix.weight[i]+=fraction*kg
  mix.value[i]+=fraction*value
 })
}
export function quote(s){
 const raw=s.bag+(s.stock||0),fallback=soils[0].mix
 const mixtures=[s.bucketMix,s.robotMix].filter(Boolean)
 const known=mixtures.reduce((n,m)=>n+m.value.reduce((a,b)=>a+b,0),0)
 const legacy=Math.max(0,raw-known)
 const wash=line(s,0)
 const lanes=fallback.map((fraction,i)=>{
  const kg=mixtures.reduce((n,m)=>n+m.weight[i],0)+legacy*fraction/(2**s.z)
  const value=mixtures.reduce((n,m)=>n+m.value[i],0)+legacy*fraction
  return {kg,value,worth:value*wash.multiplier*line(s,i+1).multiplier}
 })
 const kg=lanes.reduce((n,l)=>n+l.kg,0)
 return {zone:s.z,raw,kg,lanes,payout:Math.round(lanes.reduce((n,l)=>n+l.worth,0))}
}
export function space(s){
 const jobs=plant(s).jobs
 return machines.every((_,i)=>jobs.filter(j=>j.remaining[i]>0).length<line(s,i).slots)
}
export function enqueue(s){
 if(!unlocked(s)||!space(s))return false
 const job=quote(s)
 if(!(job.raw>0&&job.kg>0))return false
 job.remaining=[job.kg,...job.lanes.map(l=>l.kg)]
 plant(s).jobs.push(job)
 s.bag=s.stock=s.load=0
 delete s.bucketMix;delete s.robotMix
 return true
}
export function step(s,dt){
 const jobs=s.plant?.jobs
 if(!jobs?.length)return
 for(let i=3;i>=0;i--){
  const job=jobs.find(j=>j.remaining[i]>0&&(!i||!j.remaining[0]))
  if(!job)continue
  const spec=line(s,i)
  job.remaining[i]=Math.max(0,job.remaining[i]-dt*spec.kg/spec.seconds)
 }
 const index=jobs.findIndex(j=>j.remaining.every(n=>!n))
 if(index<0)return
 const [finished]=jobs.splice(index,1)
 s.cash+=finished.payout
 s.plant.earned+=finished.payout
 return finished
}
