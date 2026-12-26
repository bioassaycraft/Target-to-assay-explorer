import http from 'node:http'
import {readFileSync} from 'node:fs'
import {searchOnline} from './src/online.js'
import {canonicalAlias} from './src/target-aliases.js'
const assets=new Map(['index.html','app.js','style.css'].map(f=>['/'+f,readFileSync('dist/'+f)]))
const enc=encodeURIComponent
let active=0
async function json(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(16000),redirect:'error'})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
async function query(kind,q){
 const names=q.split('×').map(x=>canonicalAlias(x).toUpperCase())
 if(kind==='drugs'){
 const r=await searchOnline({targets:q,includeClinical:true})
 const ids=new Set(r.combinations.filter(c=>c.targetIds.length===r.resolvedTargets.length).flatMap(c=>c.matches.map(m=>m.drugId)))
 return {drugs:r.drugs.filter(d=>ids.has(d.id)).map(({name,brand,approval,clinicalStage,targetIds,mechanisms,sourceId})=>({name,brand,approval,clinicalStage,targetIds,mechanisms,sourceId})),sources:r.sources,status:r.openTargetsStatus}
 }
 if(kind==='bio')return Promise.all(names.map(async n=>{
 if(n==='CD3')return {n,info:'CD3 为复合物。请分别查询 CD3D、CD3E、CD3G 或 CD247 查看亚基注释。'}
 const data=await json('https://rest.uniprot.org/uniprotkb/search?query='+enc('gene_exact:'+n+' AND organism_id:9606 AND reviewed:true')+'&format=json&size=5')
 const rows=data.results.filter(x=>x.genes?.some(g=>g.geneName?.value.toUpperCase()===n))
 if(rows.length!==1)return {n,info:'未唯一匹配人源主基因名，请核查符号。'}
 const x=rows[0]
 return {n,id:x.primaryAccession,info:x.proteinDescription.recommendedName?.fullName?.value,notes:x.comments?.filter(c=>['FUNCTION','TISSUE SPECIFICITY','SUBCELLULAR LOCATION'].includes(c.commentType)).map(c=>[c.commentType,[...(c.texts||[]).map(t=>t.value),...(c.subcellularLocations||[]).map(t=>t.location.value)].join(' ')])}
 }))
 if(kind==='papers')return (await json('https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=15&query='+enc(names.map((n,i)=>'(TITLE_ABS:"'+n+'" OR TITLE_ABS:"'+q.split('×')[i]+'")').join(' AND ')))).resultList.result
 if(kind==='fda'){
 const data=await json('https://api.fda.gov/drug/drugsfda.json?search='+enc('products.active_ingredients.name:"'+q+'"')+'&limit=8')
 return data.results.map(x=>({id:x.application_number,name:x.products[0].brand_name,docs:x.submissions.flatMap(s=>s.application_docs||[]).filter(d=>d.url).sort((a,b)=>Number(/review|approval package/i.test(b.type))-Number(/review|approval package/i.test(a.type))).slice(0,12)}))
 }
 throw Error()
}
http.createServer(async(req,res)=>{
 const send=(code,data,type='application/json')=>{res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});res.end(data)}
 if(req.method!=='GET'||req.headers['sec-fetch-site']==='cross-site')return send(403,'{}')
 const path=req.url==='/'?'/index.html':req.url
 if(assets.has(path))return send(200,assets.get(path),path.endsWith('js')?'text/javascript':path.endsWith('css')?'text/css':'text/html')
 const m=path.match(/^\/api\/(bio|drugs|papers|fda)\?q=([^&]{1,130})$/)
 if(!m)return send(404,'{}')
 let q
 try{q=decodeURIComponent(m[2])}catch{}
 if(!(m[1]==='fda'?/^[A-Za-z][A-Za-z0-9 -]{1,55}$/:/^[A-Za-z0-9][A-Za-z0-9-]{0,19}(×[A-Za-z0-9][A-Za-z0-9-]{0,19}){0,2}$/).test(q||''))return send(400,'{}')
 if(active>=16)return send(429,'{}')
 active++
 try{send(200,JSON.stringify(await query(m[1],q)))}catch(e){send(502,JSON.stringify({error:e.code||'provider_error',status:e.details?.status||Number(e.message)||null}))}finally{active--}
}).listen(Number(process.env.PORT||8787),'127.0.0.1')
