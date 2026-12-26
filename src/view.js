const $=s=>document.querySelector(s),out=$('#result'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),enc=encodeURIComponent
const link=(u,t)=>/^https:\/\/(www\.accessdata\.fda\.gov|www\.ema\.europa\.eu|platform\.opentargets\.org|europepmc\.org|www\.uniprot\.org|clinicaltrials\.gov)\//.test(u)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(t)+' ↗</a>':''
let stamp='',term='CD20',tab=0,data={},generation=0,demo=true,filter='全部',controller
const file=location.protocol==='file:'
$('#hint').textContent=(file?'离线版仅含 CD20 示例与 CD3、CD19、CD20 本地目录。':'检索将向外部数据库发送公开靶点。请勿输入项目号或客户信息。')+' 最多 3 个靶点，用 × 分隔。'
function local(){
 const r=searchDrugs({targets:term},sampleCatalog),ids=r.combinations.at(-1).matches.map(m=>m.drugId)
 return {...r,drugs:r.drugs.filter(d=>ids.includes(d.id)),status:'local'}
}
async function get(k,q){
 const r=await fetch('api/'+k+'?q='+enc(q),{signal:controller.signal})
 if(!r.ok)throw Error('HTTP '+r.status)
 return r.json()
}
function start(){
 const q=$('#q').value.trim().replace(/\s*[+,，×]\s*/g,'×')
 if(!/^[a-zA-Z0-9][a-zA-Z0-9-]{0,19}(×[a-zA-Z0-9][a-zA-Z0-9-]{0,19}){0,2}$/.test(q)){ $('#q').setCustomValidity('请输入有效基因符号或靶点组合');$('#q').reportValidity();return }
 term=[...new Map(q.split('×').map(x=>[canonicalTargetKey(x),x.toUpperCase()])).values()].join('×')
 controller?.abort();controller=new AbortController()
 stamp=new Date().toLocaleTimeString();const g=++generation;data={};demo=file&&term==='CD20';filter='全部';tab=0
 if(demo)data={...example}
 else if(file){try{data.drugs=local()}catch{data.drugs={error:'本地目录没有该靶点'}}}
 else for(const key of ['drugs','bio','papers'])get(key,term).catch(e=>({error:'查询未完成 · '+e.message})).then(v=>{if(g===generation){data[key]=v;if(tab===['drugs','bio','papers'].indexOf(key)||tab===3&&key==='drugs')render()}})
 render()
}
$('#q').oninput=()=>$('#q').setCustomValidity('')
$('form').onsubmit=e=>{e.preventDefault();start()}
const overview=id=>link('https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo='+enc(id.replace(/\D/g,'')),'FDA Application Overview')
function docs(records){return records.map(x=>'<details open><summary>'+esc(x.name+' · '+x.id)+'</summary>'+overview(x.id)+x.docs.map(d=>link(d.url.replace(/^http:/,'https:'),d.type+' '+d.date)).join('')+'</details>').join('')||'无返回记录'}
function render(){
 $('#summary').innerHTML='<div class="line"><h1>'+esc(term.replaceAll('×',' × '))+'</h1><small>'+ (demo?'示例快照 · 2026-12-26':file?'本地目录 · 2026-11':'联网查询 · '+stamp)+'</small></div>'
 $('nav').innerHTML=['药物与机制','靶点概览','研究文献','审评资料'].map((x,i)=>'<button aria-pressed="'+(i===tab)+'">'+x+'</button>').join('')
 document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{tab=i;render()})
 const r=data[['drugs','bio','papers','drugs'][tab]]
 if(!r||r.error){out.textContent=r?.error||(file?'离线版未收录该项，请使用联网部署版。':'正在查询…');return}
 if(tab===1){out.innerHTML=r.map(x=>'<div class="sheet"><h2>'+esc(x.n)+'　'+(x.id?link('https://www.uniprot.org/uniprotkb/'+x.id,x.id):'')+'</h2><p>'+esc(x.info)+'</p>'+(x.notes||[]).map(([k,v])=>'<b>'+esc(k)+'</b><p>'+esc(v)+'</p>').join('')+'</div>').join('');return}
 if(tab===2){out.innerHTML='<p>Europe PMC · 标题或摘要同时提及各检索词，前 15 条。相关性需核读原文。</p>'+r.map(x=>'<div class="sheet">'+link('https://europepmc.org/article/'+enc(x.source)+'/'+enc(x.id),x.title)+'<br><small>'+esc(x.journalTitle)+' · '+esc(x.pubYear)+'</small></div>').join('')||'';if(!r.length)out.append('未匹配文献');return}
 const stage=d=>d.approval.status==='approved'?'有批准记录':'临床阶段'
 const rows=r.drugs.filter(d=>tab===3||filter==='全部'||stage(d)===filter)
 out.innerHTML='<div class="line"><b>'+rows.length+' 条记录</b>'+(tab===0?'<select aria-label="筛选阶段">'+['全部','有批准记录','临床阶段'].map(x=>'<option '+(filter===x?'selected':'')+'>'+x+'</option>').join('')+'</select>':'')+'</div><p>'+({partial:'部分数据缺失。',failed:'实时数据不可用。',not_queried:'仅查内置资料。',local:'仅查本地目录。',empty:'实时源未返回匹配记录。'}[r.status]||'')+'按药物汇总匹配。关联基因不等于直接结合靶点，多靶点需核对原文。最高阶段不代表当前上市状态或适应证获批。</p>'+rows.map((d,i)=>{
 const s=r.sources.find(x=>x.id===d.sourceId),name=d.name.replace(/-[a-z]{4}$/,'')
 return '<article><div><h2>'+esc(d.name)+'</h2><small>'+esc(d.brand)+'</small><em>'+esc(d.approval.identifier||d.clinicalStage||stage(d))+'</em></div><div>'+(tab===3?(d.approval.identifier?overview(d.approval.identifier)+'<br>':'')+link('https://www.ema.europa.eu/en/search?search_api_fulltext='+enc(name),'EMA 检索')+'<div id="doc'+i+'">'+(demo&&name==='rituximab'?docs(example.fda):!demo&&!file?'<button data-i="'+i+'">查询 FDA 文件</button>':'')+'</div>':(d.targetIds.length>4?'<details><summary>机制关联基因 · '+d.targetIds.length+' 项</summary>'+esc(d.targetIds.join(' · '))+'</details>':'<b>'+esc(d.targetIds.join(' · '))+'</b>')+'<p>'+esc(d.mechanisms.join(' · '))+'</p>')+'</div><div>'+(s?link(s.url,s.title)+'<small>'+esc(s.checkedAt)+'</small>':'')+link('https://clinicaltrials.gov/search?term='+enc(name),'临床试验')+'</div></article>'
 }).join('')
 if(!rows.length)out.append('当前条件下无匹配记录。')
 if($('select'))$('select').onchange=e=>{filter=e.target.value;render()}
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=async()=>{const box=b.parentNode;b.disabled=true;b.textContent='查询中…';try{box.innerHTML=docs(await get('fda',rows[b.dataset.i].name.toLowerCase().replace(/-[a-z]{4}$/,'')))}catch{b.disabled=false;b.textContent='未取得文件，重试'}})
}
data={...example};render()
