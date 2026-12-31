// Persistent excavation is independent of temporary storm deposits.
export const size=(zone,side)=>Math.min(12,6+zone+(side===0?0:side<0?1:2))
const disks=Array.from({length:13},(_,r)=>Array.from({length:961},(_,k)=>k)
  .filter(k=>(k%31-15)**2+(Math.floor(k/31)-15)**2<=r*r))
export const disk=(zone,side)=>disks[size(zone,side)]
export function cut(grid,q,power){
 const old=grid[q]||0
 grid[q]=Math.min(2,old+power)
 return old<2&&grid[q]>=2?1:0
}
