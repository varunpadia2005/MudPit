import * as T from 'three'
import vertexShader from '../shaders/game.vert?raw'
import fragmentShader from '../shaders/game.frag?raw'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export function graphics(canvas:HTMLCanvasElement){
  const renderer=new T.WebGLRenderer({canvas,antialias:false})
  renderer.autoClear=false
  const camera=new T.Camera()
  const uniforms:Record<string,T.IUniform>={}
  for(const name of ['mode','aspect','eye','rot','sky','haze','cursorSpot','time','storm']) uniforms[name]={value:0}
  const material=new T.RawShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide,glslVersion:T.GLSL3})
  function batch(data:Float32Array,previous?:T.Mesh){
    const mesh=previous??new T.Mesh(new T.BufferGeometry(),material)
    mesh.frustumCulled=false
    const attr=mesh.geometry.getAttribute('position') as T.InterleavedBufferAttribute|undefined
    if(!attr||attr.data.array.length<data.length){
      mesh.geometry.dispose()
      mesh.geometry=new T.BufferGeometry()
      const buf=new T.InterleavedBuffer(new Float32Array(Math.ceil(data.length/10240)*10240),10).setUsage(T.DynamicDrawUsage)
      for(const [name,offset] of Object.entries({position:0,col:3,norm:6,wet:9}))
        mesh.geometry.setAttribute(name,new T.InterleavedBufferAttribute(buf,offset===9?1:3,offset))
    }
    const buffer=(mesh.geometry.getAttribute('position') as T.InterleavedBufferAttribute).data
    buffer.array.set(data); buffer.clearUpdateRanges(); buffer.addUpdateRange(0,data.length); buffer.needsUpdate=true
    mesh.geometry.setDrawRange(0,data.length/10)
    return mesh
  }
  function draw(mesh:T.Mesh,mode=1){
    if(!mode) renderer.clear()
    uniforms.mode.value=mode
    material.uniformsNeedUpdate=true
    renderer.render(mesh,camera)
    if(!mode)renderer.clearDepth()
  }
  return {renderer,batch,draw,uniforms}
}

// Bake the Blender assembly into the existing world batch in game coordinates.
export async function loadRig(){
  const parts:{points:number[][],color:number}[]=[]
  const response=await fetch(import.meta.env.BASE_URL+'pump.glb',{signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error('Pump unavailable')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  scene.updateMatrixWorld(true)
  scene.traverse(obj=>{
    if(!(obj instanceof T.Mesh))return
    const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry
    const a=geo.getAttribute('position')
    for(let i=0;i<a.count;i+=3){
      const points=[0,1,2].map(j=>{
        const p=new T.Vector3().fromBufferAttribute(a,i+j).applyMatrix4(obj.matrixWorld)
        return [p.x+3,p.y,p.z+6.9]
      })
      parts.push({points,color:obj.material.color.getHex()})
    }
    geo.dispose();obj.geometry.dispose();obj.material.dispose()
  })
  return parts
}