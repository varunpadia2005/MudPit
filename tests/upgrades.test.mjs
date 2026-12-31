import assert from 'node:assert/strict'
import test from 'node:test'
import {statsFor,ranks,improve,lookRate} from '../src/gameplay/upgrades.js'
test('legacy ranks preserved and each purchase changes exactly one stat',()=>{
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const s={gear:Array(6).fill(2),cash:100000,uses:{[i]:100}}
  assert.deepEqual(ranks(s,i),[2,2,2,2])
  const before=statsFor(i,ranks(s,i))
  assert.ok(improve(s,i,j))
  const after=statsFor(i,ranks(s,i))
  assert.deepEqual(Object.keys(after).filter(k=>after[k]!==before[k]),[['speed','mass','radius','force'][j]])
  assert.deepEqual(ranks(s,(i+1)%6),[2,2,2,2])
  assert.ok(s.cash<100000)
 }
})
test('respect skill, cap and balance',()=>{
 const s={gear:[0,-1],uses:{0:3},cash:500}
 assert.equal(improve(s,0,0),false)
 s.uses[0]=80
 for(let i=0;i<6;i++)assert.equal(improve(s,0,0),true)
 assert.equal(improve(s,0,0),false)
 assert.equal(improve(s,1,1),false)
 s.cash=0
 assert.equal(improve(s,0,1),false)
})
test('sensitivity scales linearly',()=>assert.equal(lookRate(2),4*lookRate(.5)))
