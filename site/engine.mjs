// V29 independent prototype; normalized synthetic records, not raw Solana RPC.
export function reconcile(rows) {
  if(!Array.isArray(rows)) throw Error('Expected an array');
  if(rows.length>100000) throw Error('Maximum 100,000 normalized rows');
  const seen=new Map(), conflicts=new Set(), exceptions=[]; let total=0n;
  for (let i=0;i<rows.length;i++) {
    const r=rows[i];
    if(!r || typeof r.id!=='string' || !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,127}$/.test(r.id) || !['finalized','pending','failed'].includes(r.status) || typeof r.expected!=='string' || typeof r.actual!=='string' || !/^\d{1,30}$/.test(r.expected) || !/^\d{1,30}$/.test(r.actual)) {exceptions.push({index:i,reason:'invalid'});continue;}
    const normalized={id:r.id,status:r.status,expected:BigInt(r.expected).toString(),actual:BigInt(r.actual).toString()};
    if(seen.has(r.id)){if(JSON.stringify(seen.get(r.id))===JSON.stringify(normalized)) exceptions.push({index:i,id:r.id,reason:'duplicate'});else{conflicts.add(r.id);exceptions.push({index:i,id:r.id,reason:'conflict'});}continue;}
    seen.set(r.id,normalized);
  }
  const ledger=[];
  for(const r of [...seen.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
    if(conflicts.has(r.id)){exceptions.push({id:r.id,reason:'quarantined'});continue;}
    if(r.status!=='finalized'){exceptions.push({id:r.id,reason:r.status});continue;}
    const variance=BigInt(r.actual)-BigInt(r.expected);total+=variance;
    ledger.push({...r,variance:String(variance)});if(variance!==0n)exceptions.push({id:r.id,reason:'mismatch'});
  }
  return {ledger,exceptions,variance:String(total)};
}
export function csv(result){return 'id,status,expected,actual,variance\n'+result.ledger.map(r=>[r.id,r.status,r.expected,r.actual,r.variance].join(',')).join('\n')+'\n';}
export const sample=[{id:'demo:1',status:'finalized',expected:'100',actual:'100'},{id:'demo:2',status:'finalized',expected:'200',actual:'196'},{id:'demo:3',status:'pending',expected:'50',actual:'0'},{id:'demo:1',status:'finalized',expected:'100',actual:'100'}];
