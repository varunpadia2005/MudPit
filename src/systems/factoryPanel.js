import {machines,product,upgrades,unlocked,plant,line,price,quote,space} from './factory.js'
const fmt=(n,j)=>[n.kg+' kg',n.seconds.toFixed(1)+' s',n.multiplier.toFixed(2)+'×',n.slots+' loads'][j]
export function panelHTML(s,near,row,btn){
 const factory=plant(s),batch=quote(s),open=unlocked(s)
 let html='<p>'+(open?near?'Load the washer, then keep digging. Finished goods sell automatically.':'Preview · Follow the purple marker beside the gold depot.': 'Sell your first bucket at the depot to unlock production.')+'</p>'
 html+='<div class="batch"><strong>'+batch.kg.toFixed(1)+' kg · $'+batch.raw+' raw → $'+batch.payout+' processed</strong>'
 html+=batch.lanes.map((l,i)=>'<small>'+product[i]+' · '+l.kg.toFixed(1)+' kg</small>').join('')
 html+=btn(!space(s)?'Storage full':batch.raw?'Process load':'Bring mud','processMud()',!near||!open||!batch.raw||!space(s))+'</div>'
 html+='<p>In production · '+factory.jobs.length+' loads · $'+factory.earned+' earned</p>'
 if(factory.jobs.length)html+='<small>Production resumes when you return to the pit.</small>'
 return html+machines.map((name,i)=>{
  const spec=line(s,i),levels=factory.levels[i]
  const waiting=factory.jobs.filter(j=>j.remaining[i]>0)
  const left=waiting.reduce((n,j)=>n+j.remaining[i],0)
  const summary=name+' · '+waiting.length+'/'+spec.slots+' loads · '+left.toFixed(1)+' kg left'
  return '<details data-line="'+i+'"><summary>'+summary+'</summary>'+upgrades.map((label,j)=>{
   const n=levels[j],cost=price(i,j,n)
   const next=levels.slice();next[j]++
   const preview=line({plant:{levels:{[i]:next}}},i)
   return row(label+' · '+n+'/5<small>'+fmt(spec,j)+(n<5?' → '+fmt(preview,j):'')+'</small>',n===5?'Max':btn('Upgrade $'+cost,'upgradeLine('+i+','+j+')',!near||!open||s.cash<cost))
  }).join('')+'</details>'
 }).join('')+'<p>Capacity and cycle time set throughput. Efficiency increases the value of new loads. Each load reserves one slot per line until that stage finishes.</p>'
}
export function buildPlant({box,round}){
 const purple=0x9555d2,metal=0x273546
 box(-2.24,.1,6.46,2.1,.2,1.6,metal)
 box(-2.24,.78,6.48,2,1.18,1.43,purple)
 box(-2.24,1.44,6.48,2.13,.15,1.58,metal)
 box(-2.24,1.42,5.67,2.1,.065,.05,0xe5baff,0,-1)
 for(let i=0;i<3;i++){
  const x=-2.35+i*.41
  box(x,.78,5.73,.3,.73,.1,metal)
  box(x,.74,5.66,.17,.5,.06,[0x5eeada,0xf79058,0xffd65c][i],0,-1)
  box(x,1.68+i*.09,6.7,.25,.47+i*.18,.25,metal)
  box(x,1.94+i*.18,6.7,.34,.1,.34,purple)
 }
 round(-2.9,.78,5.72,.33,.34,.09,metal)
 box(-2.85,1.72,6.25,.62,.44,.62,0x647587)
 box(-2.85,1.99,6.25,.78,.13,.78,metal)
}
export function animatePlant({box},working,t){
 const angle=working?t*3:0
 for(const r of [angle,angle+Math.PI/2])box(-2.9,.78,5.6,.54,.08,.06,working?0x7bffb7:0xb89cda,r)
}
