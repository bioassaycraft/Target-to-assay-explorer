import http from 'node:http'
import {handleTargetExplorer} from './src/worker/target-explorer-api.js'
const hosts=new Set('api-evsrest.nci.nih.gov api.fda.gov api.openalex.org api.platform.opentargets.org clinicaltrials.gov europepmc.org eutils.ncbi.nlm.nih.gov reactome.org rest.genenames.org rest.uniprot.org www.accessdata.fda.gov www.ebi.ac.uk www.ema.europa.eu www.proteinatlas.org'.split(' '))
const upstream=globalThis.fetch
globalThis.fetch=async(input,init={})=>{
 const url=new URL(input),start=Date.now()
 if(url.protocol!=='https:'||url.port||url.username||url.password||!hosts.has(url.hostname))throw Error('destination')
 const headers=new Headers(init.headers)
 for(const name of ['authorization','cookie','proxy-authorization'])headers.delete(name)
 let state='transport_error'
 try{
 const send=()=>upstream(url,{...init,headers,redirect:"manual"})
 let res=await send()
 if((init.method||"GET")==="GET" && [502,503,504].includes(res.status) && !res.headers.has("retry-after")){
 await res.body?.cancel();await new Promise(done=>setTimeout(done,350));init.signal?.throwIfAborted();res=await send()
 }
 state=res.status
 return res
 }finally{
 console.info(JSON.stringify({host:url.hostname,state:init.signal?.aborted?init.signal.reason?.name:state,ms:Date.now()-start}))
 }
}
let active=0
const server=http.createServer(async(req,res)=>{
 const fail=status=>res.writeHead(status,{'Content-Type':'application/json'}).end(JSON.stringify({error:{code:'gateway'}}))
 if(req.url==='/health'&&req.method==='GET')return res.end('ok')
 if(!/^\/api\/v1\/target-explorer\/[a-z-]+$/.test(req.url))return fail(404)
 if(req.method!=='POST')return fail(405)
 if(active>=20)return fail(429)
 active++
 const stop=new AbortController()
 res.on('close',()=>{if(!res.writableEnded)stop.abort()})
 try{
 const result=await handleTargetExplorer(new Request('http://localhost'+req.url,{method:'POST',headers:{'content-type':req.headers['content-type']||''},body:req,duplex:'half',signal:AbortSignal.any([stop.signal,AbortSignal.timeout(39000)])}))
 const data=Buffer.from(await result.arrayBuffer())
 res.writeHead(result.status,Object.fromEntries(result.headers)).end(data)
 }catch{if(!res.destroyed)fail(502)}finally{active--}
})
server.requestTimeout=10000
server.listen(Number(process.env.PORT||8787),process.env.BIND||'127.0.0.1')
