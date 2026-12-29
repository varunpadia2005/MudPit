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
await page.goto('http://localhost:4173/')
await page.waitForSelector('#zone:not(:empty)')
await page.keyboard.press('Space')
await page.waitForFunction(()=>document.querySelector('#bag').textContent.includes('1 / 12'))
await page.reload()
await page.waitForFunction(()=>document.querySelector('#bag').textContent.includes('1 / 12'))
await page.keyboard.press('m')
await page.waitForSelector('article')
await page.keyboard.press('Escape')
await page.keyboard.press('p')
await page.getByText('Low load · 30 FPS').locator('..').getByRole('button').click()
await page.keyboard.press('Escape')
await page.waitForFunction(()=>document.querySelector('#world').width*document.querySelector('#world').height<=360000)
await page.keyboard.down('Space')
await page.waitForFunction(()=>document.querySelector('#bag').textContent.includes('6 / 12'))
await page.keyboard.up('Space')
assert.deepEqual(errors,[])
}finally{await browser.close();server.httpServer.close()}