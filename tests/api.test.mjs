import test from 'node:test'
import assert from 'node:assert/strict'
import {service} from '../server.mjs'
test('daily challenge stable for all players',async t=>{
 const app=service().listen(0,'127.0.0.1')
 await new Promise(resolve=>app.once('listening',resolve))
 t.after(()=>app.close())
 const base='http://127.0.0.1:'+app.address().port
 const read=async()=> (await fetch(base+'/daily')).json()
 const data=await read()
 assert.ok(data.kg>=30&&data.kg<=60)
 assert.deepEqual(await read(),data)
 assert.equal((await fetch(base+'/unknown')).status,404)
})
