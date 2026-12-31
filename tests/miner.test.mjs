import test from 'node:test'
import assert from 'node:assert/strict'
import {geometry} from '../src/engine/geometry.js'
test('turning the miner preserves upright height',()=>{
 for(const yaw of [0,Math.PI/4,Math.PI/2,Math.PI]){
  const geo=geometry(data=>data)
  geo.box(0,1,0,.3,2,.5,0,0,0,yaw)
  const data=geo.upload()
  for(let i=1;i<data.length;i+=10)assert.ok(data[i]===0||data[i]===2)
 }
})