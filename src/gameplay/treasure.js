export const unlocks=[0,30,65]
export function locate(zone,side,stage,radius){
 const angle=zone*1.73+side*2.1+stage*2.45
 const distance=stage===0&&zone===0&&!side?0:radius*(.42+.16*stage)
 return {x:side*16+distance*Math.cos(angle),z:distance*Math.sin(angle)}
}
export function claim(record,scan,x,z,now){
 if(!scan||scan.until<=now||scan.stage!==(record.chests||0)||
    Math.hypot(x-scan.x,z-scan.z)>.44)return 0
 record.chests=scan.stage+1
 return [6,12,20][scan.stage]
}
