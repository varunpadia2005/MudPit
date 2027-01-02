import {geometry} from '../engine/geometry.js'

export const finds=[
 'Courier bicycle','Watering can','Vintage roadster',
 'Farm tractor','Grain windmill','Fossil skeleton',
 'Fishing skiff','Admiralty anchor','Diving bell',
 'Mail plane','Salvage crane','Clockwork walker',
 'Old town clock','Stone viaduct','Lost citadel',
 'Steam locomotive','Signal tower','Rail handcar',
 'Solar pyramid','Crystal laboratory','Sun gate',
 'Orbital telescope','Moon rover','Starship Aurora'
]
export const sideFor=id=>[0,-1,1][id%3]
export const exhibitKey=id=>id+1
export function restore(s,id,record,complete){
 if(!Number.isInteger(id)||!finds[id]||!complete||record.restored)return false
 record.restored=true
 s.display=exhibitKey(id)
 return true
}

// Build each find once, then reuse its triangles in the pit and gallery.
const cache=new Map()
export function model(id){
 if(cache.has(id))return cache.get(id)
 const geo=geometry(data=>data.slice()),B=geo.box,R=geo.round
 const ink=0x243345,red=0xcf4838,brass=0xf6b743,ivory=0xffedbd,sea=0x239e99,steel=0x75899c,blue=0x335b9a
 const beam=(x,y,u,v,w,c,z=0)=>B((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),w,w,c,Math.atan2(v-y,u-x))
 function ring(x,y,r,c,z=0,w=.055){
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,b=a+Math.PI/8
   beam(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(b),y+r*Math.sin(b),w,c,z)
  }
 }
 function wheels(r=.27,span=.7){
  for(const a of [-1,1])for(const b of [-1,1]){
   R(a*span,r,b*.43,r,r,.15,ink,0,8)
   R(a*span,r,b*.56,r*.53,r*.53,.05,brass,0,7)
  }
 }
 const sides=[-1,1]
 switch(id){
 case 0:
  for(const x of [-.68,.68]){
   ring(x,.38,.37,ink)
   for(let i=0;i<4;i++)B(x,.38,0,.7,.014,.018,steel,i*Math.PI/4)
   R(x,.38,0,.07,.07,.07,brass)
  }
  for(const [a,b,c,d] of [[-.68,.38,-.22,.84],[-.68,.38,.04,.32],[-.22,.84,.04,.32],[.04,.32,.49,.84],[-.22,.84,.49,.84],[.68,.38,.41,1.09]])beam(a,b,c,d,.064,sea,-.04)
  B(-.23,.92,0,.33,.09,.18,red);B(.43,1.1,0,.12,.07,.55,ink);ring(.04,.32,.09,brass,-.1,.035);break
 case 1:
  B(0,.37,0,.82,.74,.62,sea);ring(-.48,.46,.32,brass);beam(.3,.16,1,.86,.18,sea);B(1,.88,0,.45,.12,.4,brass,-.72);ring(0,.75,.35,ink);break
 case 2: case 3: case 22:
  wheels(id===22?.34:.26)
  B(0,.41,0,1.98,.35,.85,id===2?red:id===3?sea:ivory)
  B(-.2,.76,0,.88,.43,.71,ink);B(-.2,1,0,1,.1,.83,id===2?ivory:brass)
  for(const a of sides){B(-.19,.78,a*.36,.07,.41,.05,steel);R(.99,.46,a*.29,.07,.1,.1,ivory)}
  if(id===3){B(.62,.92,0,.11,.72,.1,ink);for(const a of sides)R(-.7,.44,.52*a,.46,.46,.21,ink)}
  if(id===22){B(-.5,1.23,0,.05,.56,.05,steel);R(-.5,1.54,0,.31,.09,.3,blue);B(.66,.66,0,.54,.06,.76,blue)}
  break
 case 4:
  B(0,.69,0,.72,1.38,.76,ivory);R(0,1.37,0,.65,.67,.65,red,0,6,true)
  for(const a of [.58,2.15])B(0,1.35,-.68,2.4,.16,.08,brass,a)
  R(0,1.35,-.76,.16,.16,.16,red);break
 case 5:
  beam(-1.6,.25,-.45,.75,.09,ivory);beam(-.45,.75,.6,.8,.12,ivory);beam(.6,.8,1.02,1.24,.11,ivory)
  B(1.25,1.22,0,.61,.34,.39,ivory);B(1.36,.95,0,.41,.1,.32,ivory,-.18)
  for(const a of sides){
   B(1.17,1.26,.2*a,.14,.13,.03,ink)
   beam(-.34,.73,-.15,.34,.12,ivory,a*.21);beam(-.15,.34,-.41,.06,.11,ivory,a*.21)
   for(let i=0;i<6;i++)beam(-.31+i*.15,.75,-.24+i*.15,.4,.052,ivory,a*.15)
  }break
 case 6:
  B(0,.23,0,1.74,.44,.78,blue);for(const a of sides)B(a,.36,0,.59,.27,.78,red,a*.6)
  B(0,.93,0,.07,1.45,.07,ink);for(let i=0;i<8;i++)B(.05+i*.045,1.45-i*.12,0,.1+i*.09,.13,.05,ivory);break
 case 7:
  ring(0,1.63,.22,brass);B(0,.82,0,.15,1.35,.15,steel);B(0,1.26,0,1.1,.12,.14,brass)
  for(const a of sides){beam(0,.14,a*.72,.6,.16,steel);B(a*.72,.64,0,.37,.21,.29,steel,a*.9)}break
 case 8:
  R(0,.73,0,.68,.72,.66,brass);B(0,.15,0,1.46,.29,1.22,steel);B(0,.76,-.6,.61,.56,.15,blue);ring(0,.76,.4,ivory,-.72);break
 case 9:
  R(0,.38,0,1.4,.26,.26,ivory);B(.15,.38,0,.52,.1,3.24,red);B(-1,.44,0,.42,.1,1.19,red)
  B(-1,.67,0,.4,.58,.1,red);B(1.43,.38,0,.09,1.12,.1,ink,.4);R(.22,.6,0,.32,.16,.21,blue);break
 case 10:
  wheels();B(0,.37,0,1.93,.28,.84,brass);B(-.5,.78,0,.63,.58,.61,ink);beam(-.3,.6,.99,1.96,.19,brass);B(.97,1.5,0,.04,.88,.04,ink);ring(.97,.99,.14,red);break
 case 11:
  B(0,.92,0,.83,.71,.55,sea);B(0,1.58,0,.94,.47,.62,brass)
  for(const a of sides){B(a*.22,1.62,-.33,.16,.13,.05,ink);B(a*.27,.32,0,.25,.62,.39,steel);B(a*.62,.98,0,.24,.73,.3,red,a*.38)}break
 case 12: case 16:
  B(0,1,0,.62,2,.64,id===12?ivory:steel);R(0,2,0,.66,.63,.66,red,0,4,true)
  if(id===12){ring(0,1.53,.28,ink,-.36);beam(0,1.53,0,1.76,.04,ink,-.37);beam(0,1.53,.17,1.45,.04,ink,-.37)}
  else for(let i=0;i<3;i++)R(0,1.7-i*.45,-.37,.16,.16,.12,[red,brass,sea][i]);break
 case 13:
  B(0,1,0,2.95,.21,.84,steel);for(const a of [-1,0,1])B(a,.46,0,.29,.92,.76,ivory)
  for(let i=-5;i<=5;i++)B(i*.25,1.2,0,.16,.23,.8,brass);break
 case 14: case 18: case 19: case 20:
  for(let i=0;i<(id===18?8:2);i++)B(0,.09+i*.18,0,2.4-i*.29,.18,2.1-i*.26,id===19?steel:ivory)
  if(id===18){R(0,1.4,0,.32,.31,.32,brass,0,4,true);break}
  for(const a of sides)for(const b of sides)B(.8*a,.91,.63*b,.23,1.14,.23,id===19?sea:ivory)
  B(0,1.53,0,2.22,.22,1.83,id===19?blue:brass)
  if(id===14)for(const a of sides)R(a*.76,1.64,0,.54,.73,.58,red,0,4,true)
  if(id===19){R(0,.93,0,.4,.56,.4,0x4decea,-1,5);R(0,1.62,0,.69,.4,.69,sea)}
  if(id===20)ring(0,1.64,.51,brass,-.95,.14)
  break
 case 15: case 17:
  wheels(.29);B(0,.43,0,2,.22,.88,red)
  if(id===15){B(-.56,.99,0,.78,.93,.82,sea);B(-.56,1.49,0,.96,.12,1,ink);B(.39,.81,0,1.11,.58,.66,ink);B(.77,1.26,0,.25,.56,.25,brass)}
  else{B(0,.81,0,.16,.72,.16,steel);B(0,1.13,0,1.6,.09,.11,brass,.31)}
  break
 case 21:
  for(const a of sides)beam(0,.94,.57*a,.04,.08,steel)
  B(0,1.14,0,1.85,.4,.43,blue,.48);B(.75,1.53,0,.16,.53,.56,brass,.48);break
 case 23:
  R(0,.5,0,1.46,.33,1.46,steel,0,12);R(0,.78,0,.73,.47,.73,sea)
  for(let i=0;i<12;i++)R(1.29*Math.sin(i*.524),.48,1.29*Math.cos(i*.524),.1,.09,.1,0x77ffff,-1,5)
  break
 }
 const data=geo.upload()
 let bottom=Infinity,top=-Infinity,radius=0
 for(let i=0;i<data.length;i+=10){
  bottom=Math.min(bottom,data[i+1]);top=Math.max(top,data[i+1])
  radius=Math.max(radius,Math.hypot(data[i],data[i+2]))
 }
 data.bounds={bottom,top,scale:1/Math.max(radius,(top-bottom)*.72)}
 cache.set(id,data)
 return data
}

// Bake discoveries into the existing ground batch, never the per-frame batch.
export function place(geo,id,x,y,z,width,vertical,old){
 const data=model(id),{bottom,scale}=data.bounds
 const point=i=>[x+data[i]*scale*width,y+(data[i+1]-bottom)*scale*vertical,z+data[i+2]*scale*width]
 for(let i=0;i<data.length;i+=30){
  const col=[data[i+3],data[i+4],data[i+5]]
  if(old)for(let j=0;j<3;j++)col[j]=col[j]*.62+[.26,.14,.055][j]
  geo.tri(point(i),point(i+10),point(i+20),col,old?0:data[i+9])
 }
}

export function paint(canvas,id,angle,restored){
 const ctx=canvas.getContext('2d'),data=model(id),{bottom,top,scale}=data.bounds
 const c=Math.cos(angle),s=Math.sin(angle),tris=[]
 const point=i=>{
  const x=data[i],y=data[i+1]-(bottom+top)/2,z=data[i+2],depth=z*c-x*s
  return [300+(x*c+z*s)*scale*150,153-(y*.91+depth*.41)*scale*150,depth*.91-y*.41]
 }
 const bg=ctx.createLinearGradient(0,0,0,300)
 bg.addColorStop(0,'#112f34');bg.addColorStop(1,'#356158')
 ctx.fillStyle=bg;ctx.fillRect(0,0,600,300)
 ctx.fillStyle='#122c30';ctx.beginPath();ctx.ellipse(300,257,174,27,0,0,Math.PI*2);ctx.fill()
 for(let i=0;i<data.length;i+=30){
  const a=point(i),b=point(i+10),d=point(i+20)
  const light=.74+.24*data[i+7]-.17*data[i+6]
  const rgb=[3,4,5].map((k,j)=>Math.round(255*light*(restored?data[i+k]:data[i+k]*.52+[.3,.16,.06][j])))
  tris.push({a,b,d,depth:a[2]+b[2]+d[2],color:'rgb('+rgb.join(',')+')'})
 }
 for(const {a,b,d,color} of tris.sort((a,b)=>b.depth-a.depth)){
  ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(d[0],d[1]);ctx.closePath()
  ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=.55;ctx.fill();ctx.stroke()
 }
}
