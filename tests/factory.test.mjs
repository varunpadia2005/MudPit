import test from 'node:test'
import assert from 'node:assert/strict'
import {soil,plant,step,addSoil,quote,enqueue,line,improveLine} from '../src/systems/factory.js'
const fresh=()=>({orders:{0:10},z:0,cash:0,bag:12,load:12})
test('soil changes yields, mixed sources conserve mass and value',()=>{
 const s=fresh()
 s.stock=6
 addSoil(s,'bucketMix',soil(0,-1),12,12)
 addSoil(s,'robotMix',soil(0,1),3,6)
 const q=quote(s)
 assert.equal(q.raw,18)
 assert.ok(Math.abs(q.kg-15)<1e-6)
 assert.ok(q.lanes[1].kg>q.lanes[2].kg)
 assert.ok(q.payout>q.raw)
})
test('committed batch survives reload, cannot be sold twice or overwritten',()=>{
 let s=fresh()
 const q=quote(s)
 assert.ok(enqueue(s));assert.equal(s.bag+s.load+s.stock,0)
 s.bag=s.load=4
 assert.equal(enqueue(s),false)
 step(s,2)
 s=JSON.parse(JSON.stringify(s))
 for(let i=0;i<500;i++)step(s,.1)
 assert.equal(s.cash,q.payout)
 assert.equal(s.bag,4)
 assert.equal(s.plant.jobs.length,0)
})
test('each upgrade changes one stat, obeys lock and price',()=>{
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const s=fresh()
  assert.ok(!improveLine(s,i,j))
  s.cash=10000
  const before=line(s,i)
  assert.ok(improveLine(s,i,j))
  assert.equal(Object.keys(before).filter(k=>line(s,i)[k]!==before[k]).length,1)
 }
 const s=fresh();delete s.orders
 assert.ok(!enqueue(s))
 assert.equal(s.bag,12)
})
