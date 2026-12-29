import RAPIER from '@dimforge/rapier3d-compat'
export async function initPhysics(){
  await RAPIER.init()
  const world=new RAPIER.World({x:0,y:-10,z:0})
  const clods=new Map<RAPIER.RigidBody,number>()
  let accumulator=0
  function reset(){
    for(const body of clods.keys())world.removeRigidBody(body)
    clods.clear()
  }
  function eject(x:number,y:number,z:number){
    for(let i=0;i<12&&clods.size<90;i++){
      const angle=i*Math.PI/6
      const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(x+.18*Math.sin(angle),y+.12,z+.18*Math.cos(angle))
        .setLinvel(1.6*Math.sin(angle),1+Math.random()*3,1.6*Math.cos(angle)))
      world.createCollider(RAPIER.ColliderDesc.ball(.045).setRestitution(.3),body)
      clods.set(body,1.2)
    }
  }
  function step(dt:number,height:(x:number,z:number)=>number,paint:(x:number,y:number,z:number)=>void){
    accumulator+=dt
    while(accumulator>=1/60){if(clods.size)world.step();accumulator-=1/60}
    for(const [body,life] of clods){
      const p=body.translation()
      if(life<=dt||p.y<=height(p.x,p.z)){
        world.removeRigidBody(body);clods.delete(body)
      }else{clods.set(body,life-dt);paint(p.x,p.y,p.z)}
    }
  }
  return {reset,eject,step}
}