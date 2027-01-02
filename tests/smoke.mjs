import {preview} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
assert.ok(fs.existsSync('dist/pump.glb'))
const server=await preview({preview:{port:4173,strictPort:true}})
const browser=await chromium.launch({channel:process.env.CI?'chrome':undefined,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage()
const errors=[]
page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
page.on('console',m=>{if(m.type()==='error'){console.log(m.text());if(m.text().includes('Shader'))errors.push(m.text())}})
// Reject invalid shader coordinates before they can flood the pit with the cursor tint.
await page.addInitScript(()=>{
 const gl=WebGL2RenderingContext.prototype, upload=gl.uniform4fv
 gl.uniform4fv=function(location,values,...args){
  if(!values.every(Number.isFinite)) throw Error('Non-finite shader coordinates')
  return upload.call(this,location,values,...args)
 }
})
await page.goto('http://localhost:4173/')
await page.waitForSelector('#zone:not(:empty)')
await page.getByText(/113 of 113 patches left/).waitFor()
await page.keyboard.press('q')
await page.getByText(/Dig the gold ring/).waitFor()
await page.keyboard.press('Space')
await page.getByText(/2× speed/).waitFor()
await page.waitForFunction(()=>document.querySelector('#bag').textContent.includes('1 / 12'))
// The HUD updates before the debounced IndexedDB transaction commits.
await page.waitForFunction(async()=>{
 const db=await new Promise((resolve,reject)=>{
  const r=indexedDB.open('mudpit')
  r.onsuccess=()=>resolve(r.result)
  r.onerror=()=>reject(r.error)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const read=db.transaction('campaign').objectStore('campaign').get('active')
   read.onsuccess=()=>resolve(read.result?.load===1)
   read.onerror=()=>reject(read.error)
  })
 }finally{db.close()}
},null,{polling:150,timeout:10000})
await page.reload()
await page.waitForFunction(()=>document.querySelector('#bag').textContent.includes('1 / 12'))
await page.keyboard.press('v')
await page.waitForFunction(()=>document.querySelector('#camera').textContent==='TPP')
await page.keyboard.press('v')
await page.waitForFunction(()=>document.querySelector('#camera').textContent==='FPP')
await page.keyboard.press('b')
await page.getByText(/Preview only/).waitFor()
assert.equal(await page.getByText(/Next \+1/).count(),4)
await page.getByRole('button',{name:'Automation'}).click()
await page.getByText(/Next · 2 kg per cut/).waitFor()
await page.keyboard.press('Escape')
await page.keyboard.press('m')
await page.waitForSelector('article')
await page.keyboard.press('Escape')
await page.keyboard.press('p')
const sensitivity=page.getByLabel('Look sensitivity')
await sensitivity.press('ArrowRight')
assert.equal(await sensitivity.inputValue(),'1.05')
await sensitivity.press('ArrowLeft')
await page.getByText('Low load · 30 FPS').locator('..').getByRole('button').click()
await page.mouse.move(640,360)
await page.keyboard.press('Escape')
await page.waitForFunction(()=>document.querySelector('#world').width*document.querySelector('#world').height<=360000)
await page.mouse.down()
await page.waitForFunction(()=>document.querySelector('#bag').textContent.includes('6 / 12'))
await page.mouse.up()
const released=await page.evaluate(()=>window.S.load)
await page.waitForTimeout(650)
assert.equal(await page.evaluate(()=>window.S.load),released)
// Approach the counter, sell with F, then leave using forward movement.
await page.keyboard.down('a')
await page.waitForFunction(()=>parseInt(document.querySelector('#shop').textContent.match(/([0-9]+)m/)?.[1])>=15)
await page.keyboard.up('a')
await page.keyboard.down('w')
await page.waitForFunction(()=>document.querySelector('#depot').textContent.includes('Sell'))
await page.keyboard.up('w')
await page.keyboard.press('f')
await page.waitForFunction(()=>document.querySelector('#bag').textContent.includes('0 / 12'))
await page.keyboard.down('w')
await page.waitForFunction(()=>document.querySelector('#depot').textContent.includes('4m'))
await page.keyboard.up('w')
await page.keyboard.press('Space')
await page.waitForFunction(()=>document.querySelector('#bag').textContent.includes('1 / 12'))
// Corrupt only the disposable test profile, then recover its previous campaign.
await page.route('**/restore-test',route=>route.fulfill({contentType:'text/html',body:'<p>Recovery test</p>'}))
await page.goto('http://localhost:4173/restore-test')
await page.evaluate(async()=>{
  const db=await new Promise(resolve=>{const r=indexedDB.open('mudpit');r.onsuccess=()=>resolve(r.result)})
  const tx=db.transaction('campaign','readwrite'),store=tx.objectStore('campaign')
  const backup=store.get('backup')
  store.put({},'active')
  await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=reject})
  if(!backup.result) throw Error('Missing backup')
  db.close()
})
const recovery=page.waitForEvent('console',{predicate:m=>m.type()==='warning'&&m.text().includes('save_restored'),timeout:10000})
await page.goto('http://localhost:4173/')
await recovery
await page.waitForSelector('#zone:not(:empty)')
// Simulate an existing completed pit in this disposable browser profile.
await page.evaluate(()=>{window.S.cuts[0].count=113})
await page.keyboard.press('e')
await page.getByText(/Courier bicycle/).first().waitFor()
await page.getByRole('button',{name:'Restore',exact:true}).first().click()
await page.getByRole('button',{name:'Restore & display'}).click()
await page.getByRole('button',{name:'On display'}).waitFor()
await page.keyboard.press('Escape')
await page.waitForFunction(async()=>{
 const db=await new Promise((resolve,reject)=>{
  const r=indexedDB.open('mudpit')
  r.onsuccess=()=>resolve(r.result)
  r.onerror=()=>reject(r.error)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const read=db.transaction('campaign').objectStore('campaign').get('active')
   read.onsuccess=()=>resolve(read.result?.display===1&&read.result.cuts[0].restored)
   read.onerror=()=>reject(read.error)
  })
 }finally{db.close()}
},null,{polling:150,timeout:10000})
await page.reload()
await page.waitForFunction(()=>window.S?.display===1&&window.S.cuts[0].restored)
// Exercise the production path with a small test load in the disposable profile.
await page.evaluate(()=>{window.S.orders={0:6};window.S.bag=2;window.S.load=2;delete window.S.bucketMix;window.save()})
await page.keyboard.press('j')
await page.getByText(/Follow the purple marker/).waitFor()
assert.ok(!await page.getByRole('button',{name:'Process load'}).isEnabled())
await page.keyboard.press('Escape')
await page.keyboard.down('a')
await page.waitForFunction(()=>parseInt(document.querySelector('#shop').textContent.match(/([0-9]+)m/)?.[1])>=13)
await page.keyboard.up('a')
await page.keyboard.down('w')
await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('Open mud factory'))
await page.keyboard.up('w')
await page.keyboard.press('j')
await page.getByRole('button',{name:'Process load'}).click()
await page.waitForFunction(()=>window.S.plant.earned>0)
assert.equal(await page.evaluate(()=>window.S.bag),0)
assert.deepEqual(errors,[])
}finally{await browser.close();server.httpServer.close()}