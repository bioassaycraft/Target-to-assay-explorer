export async function loadSupplement(action,body,signal){
 const response=await fetch('./api/'+action,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal,redirect:'error'})
 if([401,403].includes(response.status))throw Object.assign(Error('session'),{code:'platform_session'})
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('gateway')
 const result=await response.json()
 if(!response.ok)throw Object.assign(Error(result.error?.code||'gateway'),result.error)
 return result
}
export const queryMechanisms=(body,{signal})=>loadSupplement('mechanisms',body,signal)
export const fetchEmaApprovals=async(names,{signal})=>(await loadSupplement('ema-approvals',{names},signal)).records
