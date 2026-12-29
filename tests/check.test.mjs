import {test} from 'node:test'
import assert from 'node:assert/strict'
import {equipment,targetKg,practice} from '../src/gameplay/tools.ts'
import {names,sites,relics} from '../src/world/levels.ts'
import {valid} from '../src/systems/save.ts'
test('all districts and tool tiers',()=>{
 assert.equal(names.length*3,24)
 assert.equal(relics.length,40)
 for(let i=0;i<8;i++){assert.equal(sites[i].length,2);assert.ok(targetKg(i)>0)}
 assert.equal(equipment.length,6)
 assert.equal(practice.length,6)
})
test('legacy save validation',()=>{
 assert.ok(valid({cash:0,z:0,levels:[],pits:{}}))
 assert.ok(!valid({cash:0,z:8,levels:[],pits:{}}))
})