const key='mudpit.1'
export type State={cash:number;z:number;levels:number[];pits:Record<string,number[]>;[key:string]:unknown}
export function valid(s:unknown):s is State{
  const v=s as State
  return !!v&&Number.isFinite(v.cash)&&Number.isInteger(v.z)&&v.z>=0&&v.z<8&&Array.isArray(v.levels)&&!!v.pits&&typeof v.pits==="object"&&!Array.isArray(v.pits)
}
export async function saves(){
  let db:IDBDatabase|undefined
  let initial:State|undefined
  let backup:State|undefined
  try{
    const request=indexedDB.open('mudpit',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('campaign')
    db=await new Promise<IDBDatabase>((resolve,reject)=>{
      request.onsuccess=()=>resolve(request.result)
      request.onerror=request.onblocked=()=>reject(new Error("Storage unavailable"))
    })
    const store=db.transaction('campaign').objectStore('campaign')
    const read=store.get('active'), previous=store.get('backup')
    previous.onsuccess=()=>{backup=previous.result}
    initial=await new Promise((resolve,reject)=>{
      store.transaction.oncomplete=()=>resolve(read.result)
      store.transaction.onabort=()=>reject(new Error("Read failed"));read.onerror=()=>reject(read.error)
    })
  }catch{db=undefined}
  const localRead=(name:string)=>{try{return JSON.parse(localStorage.getItem(name)||'null')}catch{return null}}
  const localBackup=localRead(key+'.backup')
  if(valid(localBackup)&&(!valid(backup)||Number(localBackup.savedAt||0)>Number(backup.savedAt||0)))backup=localBackup
  try{
    const local=JSON.parse(localStorage.getItem(key)||'null')
    if(valid(local)&&(!valid(initial)||Number(local.savedAt||0)>Number(initial.savedAt||0)))initial=local
  }catch{}
  if(!valid(initial)&&valid(backup)){
    initial=backup
    console.warn(JSON.stringify({event:'save_restored'}))
  }
  function write(state:State){
    state.savedAt=Date.now()
    const fallback=()=>{try{const old=localRead(key)
      if(valid(old))localStorage.setItem(key+".backup",JSON.stringify(old))
      localStorage.setItem(key,JSON.stringify(state))}catch{
      const warning=document.getElementById('toast')
      if(warning)warning.textContent='Storage unavailable'
    }}
    if(!db)return fallback()
    try{
      const tx=db.transaction('campaign','readwrite')
      tx.onabort=fallback
      const store=tx.objectStore('campaign')
      const old=store.get('active')
      store.put(state,'active')
      old.onsuccess=()=>{if(valid(old.result))store.put(old.result,'backup')}
    }catch{fallback()}
  }
  return {initial:valid(initial)?initial:undefined,write}
}