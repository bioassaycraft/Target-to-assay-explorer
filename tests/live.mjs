// Explicit network check against the private service from its own network namespace.
import assert from 'node:assert/strict'
import {searchDrugs} from '../src/lib/target-to-assay/search.js'
import {explorerView} from '../src/lib/target-to-assay/presentation.js'
for(const [action,body] of Object.entries({
 mechanisms:{targets:'CD3, CD20'},'ema-approvals':{names:['epcoritamab']},
 'fda-documents':{name:'epcoritamab-bysp',brand:'Epkinly'},
 'assay-literature':{term:'("CD3"[Title/Abstract]) AND ("CD20"[Title/Abstract])',drugs:[]}
})){
 const r=await fetch('http://127.0.0.1:8787/api/v1/target-to-assay/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(43000)})
 console.log(action,r.status)
 if(!r.ok){process.exitCode=1;continue}
 const x=await r.json()
 if(x.catalog){
 const ids=x.resolvedTargets.map(t=>t.id)
 assert.deepEqual(ids,['CD3','MS4A1'])
 const result=searchDrugs({targets:ids,matchMode:'verified_scope',includeClinical:true},x.catalog)
 const view=explorerView(result,ids.join('|'))
 console.log('matches',view.active.matches.length,'candidates',view.candidates.length)
 for(const [name,checks] of Object.entries(x.sourceChecks))console.log(name,[...new Set(checks.map(c=>c.state))],checks.some(c=>c.truncated))
 }else console.log(x.state||Object.keys(x.records||{}),x.validationFailures,x.rows?.length,x.issues)
}
