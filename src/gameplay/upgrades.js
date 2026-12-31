import {equipment,practice} from './tools.ts'

export const tracks=['Speed','Load','Radius','Power']
export const parts=[
 ['Quick grip','Deep blade','Wide edge','Steel tip'],
 ['Fast swing','Tine basket','Long bar','Hardened teeth'],
 ['Lever action','Scoop depth','Flared blade','Reinforced lip'],
 ['Motor RPM','Flight capacity','Bit width','Torque'],
 ['Rotor RPM','Collection bin','Rotor span','Blade strength'],
 ['Pump speed','Tank volume','Nozzle width','Suction']
]
export const ranks=(s,i)=>s.parts?.[i]??Array(4).fill(Math.max(0,s.gear[i]))
export function statsFor(i,[speedLevel,loadLevel,radiusLevel,powerLevel]){
 const [name,,,mass,speed,radius,force,paint,style]=equipment[i]
 return {name,style,paint,mass:mass+loadLevel,speed:speed*(1+speedLevel*.075),radius:radius+radiusLevel*(i===0?.55:.35),force:force+powerLevel*.52}
}
export function cost(i,track,level){
 return Math.ceil(equipment[i][2]*[.55,.45,.5,.4][track]*1.42**level)
}
export function improve(s,i,track){
 if(!Number.isInteger(i)||!equipment[i]||s.gear[i]<0||!Number.isInteger(track)||!tracks[track])return false
 const levels=ranks(s,i).slice(),level=levels[track],price=cost(i,track,level)
 if(level>=6||(s.uses?.[i]||0)<practice[level]||s.cash<price)return false
 levels[track]++
 s.cash-=price
 s.parts??={}
 s.parts[i]=levels
 s.gear[i]=Math.max(...levels)
 return true
}
export function lookRate(value){
 return .0026*(Number.isFinite(value)?Math.max(.1,Math.min(5,value)):1)
}
