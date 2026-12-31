import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'
export function service(){
 let minute=0,hits=0
 return createServer((req,res)=>{
  const now=Date.now(), current=Math.floor(now/60000)
  if(current!==minute){minute=current;hits=0}
  const status=++hits>600?429:req.method==='GET'&&req.url==='/daily'?200:404
  res.writeHead(status,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Cache-Control':status===200?'public,max-age=60':'no-store'})
  res.end(JSON.stringify(status===200?{day:new Date(now).toISOString().slice(0,10),kg:30+Math.floor(now/86400000)%31}:{status}))
  if(hits<=601)console.info({event:'daily',status,ms:Date.now()-now})
 })
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)service().listen(Number(process.env.PORT||3000))
