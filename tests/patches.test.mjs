import test from 'node:test'
import assert from 'node:assert/strict'
import {disk,cut} from '../src/gameplay/patches.js'
test('every patch required once and upgrades reduce strokes',()=>{
 const grid={},cells=disk(0,0)
 assert.ok(cells.length<disk(7,1).length)
 assert.equal(cut(grid,480,1),0)
 assert.equal(cut(grid,480,1),1)
 assert.equal(cut(grid,480,2),0)
 assert.equal(cells.reduce((n,q)=>n+cut(grid,q,3),0),cells.length-1)
})