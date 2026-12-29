const key='mudpit.1'
export type State={cash:number;z:number;levels:number[];pits:Record<string,number[]>;[key:string]:unknown}
export function valid(s:unknown):s is State{
  const v=s as State
  return !!v&&Number.isFinite(v.cash)&&Number.isInteger(v.z)&&v.z>=0&&v.z<8&&Array.isArray(v.levels)&&!!v.pits
}
export async function saves(){
  let db:IDBDatabase|undefined
  let initial:State|undefined
  try{
    const request=indexedDB.open('mudpit',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('campaign')
    db=await new Promise<IDBDatabase>((resolve,reject)=>{
      request.onsuccess=()=>resolve(request.result)
      request.onerror=request.onblocked=()=>reject(request.error)
    })
    const read=db.transaction('campaign').objectStore('campaign').get('active')
    initial=await new Promise((resolve,reject)=>{
      read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(read.error)
    })
  }catch{db=undefined}
  try{
    const local=JSON.parse(localStorage.getItem(key)||'null')
    if(valid(local)&&(!valid(initial)||Number(local.savedAt||0)>Number(initial.savedAt||0)))initial=local
  }catch{}
  function write(state:State){
    state.savedAt=Date.now()
    const fallback=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{
      const warning=document.getElementById('toast')
      if(warning)warning.textContent='Storage unavailable'
    }}
    if(!db)return fallback()
    try{
      const tx=db.transaction('campaign','readwrite')
      tx.onabort=fallback
      tx.objectStore('campaign').put(state,'active')
    }catch{fallback()}
  }
  return {initial:valid(initial)?initial:undefined,write}
}