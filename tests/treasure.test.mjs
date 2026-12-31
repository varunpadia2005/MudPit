import test from 'node:test'
import assert from 'node:assert/strict'
import {locate,claim} from '../src/gameplay/treasure.js'
import {statsFor} from '../src/gameplay/upgrades.js'
test('starter scoop is smaller but the final radius is unchanged',()=>{
 const shovel=n=>statsFor(0,[0,0,n,0]).radius
 assert.equal(shovel(0),1.35)
 assert.ok(Math.abs(shovel(6)-4.65)<1e-8)
 assert.equal(statsFor(1,[0,0,0,0]).radius,3.45)
})
test('only a precise, active scan pays and each chest pays once',()=>{
 const record={}
 for(let stage=0;stage<3;stage++){
  const scan={...locate(0,0,stage,2),stage,until:12}
  const {x,z}=scan
  assert.ok(Math.hypot(x,z)<2)
  assert.equal(claim(record,scan,x+.5,z,1),0)
  assert.equal(claim(record,scan,x,z,12),0)
  assert.equal(claim(record,scan,x,z,1),[6,12,20][stage])
  assert.equal(claim(record,scan,x,z,1),0)
 }
 assert.equal(record.chests,3)
})
