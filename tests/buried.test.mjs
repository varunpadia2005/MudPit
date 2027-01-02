import test from 'node:test'
import assert from 'node:assert/strict'
import {model,place,finds,restore,sideFor} from '../src/world/buried.js'
test('all 24 finds have distinct renderable geometry',()=>{
 const shapes=new Set()
 assert.equal(finds.length,24)
 for(let id=0;id<24;id++){
  const mesh=model(id)
  assert.ok(mesh.length>0&&mesh.length%30===0&&mesh.every(Number.isFinite))
  shapes.add(mesh.join(','))
  assert.equal(sideFor(id),[0,-1,1][id%3])
  place({tri(...args){assert.ok(args.flat().every(Number.isFinite))}},id,0,-.2,0,1,.4,true)
 }
 assert.equal(shapes.size,24)
})
test('restore only after full clearance and retain through save',()=>{
 const s={},record={}
 assert.equal(restore(s,0,record,false),false)
 assert.ok(restore(s,0,record,true))
 assert.equal(JSON.parse(JSON.stringify(s)).display,1)
 assert.equal(restore(s,0,record,true),false)
})
