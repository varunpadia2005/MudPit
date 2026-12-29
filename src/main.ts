import {graphics,loadRig} from './engine/render'
import {initPhysics} from './engine/physics'
import {saves} from './systems/save'
import {start} from './game.js'

async function boot(){
  const canvas=document.querySelector<HTMLCanvasElement>('#world')!
  const engine=graphics(canvas)
  const [physics,storage,rig]=await Promise.all([initPhysics(),saves(),loadRig().catch(()=>[])])
  start(engine,physics,storage,rig)
}
boot().catch(error=>{
  console.error(error)
  document.getElementById('overlay')!.innerHTML='<article>Unable to start. Enable WebGL 2 and reload.</article>'
})