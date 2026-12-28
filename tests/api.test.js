import test from 'node:test'
import assert from 'node:assert/strict'
import {handleTargetExplorer} from '../src/worker/target-explorer-api.js'
import {searchDrugs} from '../src/lib/target-explorer/search.js'
import {explorerView} from '../src/lib/target-explorer/presentation.js'
import sample from '../src/lib/target-explorer/example-cd3-cd20.json' with {type:'json'}
for (const [action,body,status,type] of [
 ['mechanisms','{',400],['mechanisms','null',422],['mechanisms','{}',415,'text/plain'],
 ['mechanisms','x'.repeat(8200),413],['mechanisms','{"targets":""}',422],
 ['chembl-indications','{"ids":["BAD"]}',422],['ema-approvals','{}',422],
 ['literature-abstracts','{}',422],['unknown','',404]
])test(action+' '+status,async()=>{
 const r=await handleTargetExplorer(new Request('http://localhost/api/v1/target-explorer/'+action,{method:action==='unknown'?'GET':'POST',headers:{'Content-Type':type||'application/json'},body:body||undefined}))
 assert.equal(r.status,status)
})
test('CD3 × CD20 sample grouping',()=>{
 const r=searchDrugs({targets:['CD3','MS4A1'],matchMode:'verified_scope',includeClinical:true},sample.discovery.catalog)
 const {active,candidates}=explorerView(r,'CD3|MS4A1')
 assert.equal(active.matches.length,4)
 assert.equal(candidates.length,31)
 assert.ok(!candidates.some(c=>active.matches.some(m=>m.drugId===c.drugId)))
})
