import test from 'node:test'
import assert from 'node:assert/strict'
import {saves} from '../src/systems/save.ts'
test('recover fallback campaign after corruption',async()=>{
  const data=new Map()
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)
  }})
  const {write}=await saves()
  const campaign={cash:42,z:2,levels:[1],pits:{}}
  write(campaign)
  write({...campaign,cash:80})
  data.set('mudpit.1','{')
  assert.deepEqual((await saves()).initial,campaign)
})