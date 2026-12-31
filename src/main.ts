import {graphics,loadRig} from './engine/render'
import {initPhysics} from './engine/physics'
import {saves} from './systems/save'
import {start} from './game.js'

async function boot(){
  const canvas=document.querySelector<HTMLCanvasElement>('#world')!
  const day=new Date().toISOString().slice(0,10)
  document.body.dataset.daily='Local challenge · Collect 30 kg today'
  const api=import.meta.env.VITE_DAILY_URL
  if(api)fetch(api,{signal:AbortSignal.timeout(3000)}).then(async response=>{
    if(!response.ok)throw Error()
    const data=await response.json()
    if(data.day!==day||!Number.isInteger(data.kg)||data.kg<1||data.kg>100)throw Error()
    document.body.dataset.daily='Daily challenge · Collect '+data.kg+' kg today'
  }).catch(()=>console.warn({event:'daily_offline'}))
  const engine=graphics(canvas)
  const [physics,storage,rig]=await Promise.all([initPhysics(),saves(),loadRig().catch(()=>{console.warn({event:'model_unavailable'});document.getElementById('weather')!.title='Pump model unavailable';return []})])
  start(engine,physics,storage,rig)
}
boot().catch(error=>{
  console.error(error)
  document.getElementById('overlay')!.innerHTML='<article>Unable to start. Enable WebGL 2 and reload.</article>'
})