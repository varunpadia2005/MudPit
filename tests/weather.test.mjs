import test from 'node:test'
import assert from 'node:assert/strict'
import {weatherStep, weatherFX} from '../src/systems/weather.js'

test('sand builds up, rain converts it to mud and the sky clears',()=>{
  const state={phase:0,left:.01,tick:0}
  const cells=()=>Array.from({length:3},()=>new Float32Array(961))
  const pits=cells(), sand=cells(), hud={}
  const ctx={climate:()=>state,pit:p=>pits[p+1],sand:p=>sand[p+1],
    message(){},save(){},$:()=>hud}
  let particles=0
  for(let frame=0;frame<65*30;frame++){
    weatherStep(1/30,frame/30,ctx)
    weatherFX(state.phase,0,0,frame/30,()=>particles++,true)
    if(frame===65){
      assert.equal(state.phase,1)
      assert.ok(particles>0)
      for(const grid of sand) assert.ok(grid[480]>0)
    }
  }
  assert.equal(state.phase,0)
  for(const grid of pits) assert.ok(grid[480]<0)
})