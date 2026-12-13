// V33: exact per-asset ledger. IDs identify a single expected event, not a whole transaction.
const ID=/^[A-Za-z0-9][A-Za-z0-9:_-]{0,191}$/;
import {publicKey,amount} from "./validation-v33.mjs";
export const atomic=amount;
export const validAsset = x=>x==='SOL'||publicKey(x);
export function reconcileV33(rows){
 if(!Array.isArray(rows)||rows.length>100000)throw Error('Expected up to 100,000 records');
 const seen=new Map(), quarantine=new Set(), invalidIds=new Set(), scales=new Map(), badAssets=new Set(), exceptions=[];
 for(const [i,r] of rows.entries()){
  try{
   if(!r||typeof r.id!=='string'||!ID.test(r.id)||!validAsset(r.asset)||!Number.isInteger(r.decimals)||r.decimals<0||r.decimals>255||(r.asset==='SOL'&&r.decimals!==9)||!['finalized','pending','failed'].includes(r.status))throw Error('Invalid record');
   const v={id:r.id,asset:r.asset,decimals:r.decimals,status:r.status,expected:String(atomic(r.expected)),actual:String(atomic(r.actual))};
   if(scales.has(v.asset)&&scales.get(v.asset)!==v.decimals)badAssets.add(v.asset);else scales.set(v.asset,v.decimals);
   if(seen.has(v.id)){const same=JSON.stringify(seen.get(v.id))===JSON.stringify(v);exceptions.push({index:i,id:v.id,reason:same?'duplicate':'conflict'});if(!same)quarantine.add(v.id);}else seen.set(v.id,v);
  }catch{exceptions.push({index:i,reason:'invalid'});if(r&&typeof r.id==='string'&&ID.test(r.id))invalidIds.add(r.id);}
 }
 const ledger=[],groups=new Map();
 for(const r of [...seen.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
  if(quarantine.has(r.id)||invalidIds.has(r.id)||badAssets.has(r.asset)){exceptions.push({id:r.id,reason:badAssets.has(r.asset)?'decimal_conflict':'quarantined'});continue;}
  if(r.status!=='finalized'){exceptions.push({id:r.id,reason:r.status});continue;}
  const d=BigInt(r.actual)-BigInt(r.expected), g=groups.get(r.asset)||{asset:r.asset,decimals:r.decimals,net:0n,absolute:0n,expected:0n,actual:0n,count:0,mismatches:0};
  g.net+=d;g.absolute+=d<0n?-d:d;g.expected+=BigInt(r.expected);g.actual+=BigInt(r.actual);g.count++;if(d!==0n){g.mismatches++;exceptions.push({id:r.id,reason:'mismatch'});}groups.set(r.asset,g);ledger.push({...r,variance:String(d)});
 }
 const assets=[...groups.values()].sort((a,b)=>a.asset<b.asset?-1:a.asset>b.asset?1:0).map(g=>({...g,net:String(g.net),absolute:String(g.absolute),expected:String(g.expected),actual:String(g.actual)}));
 return {schema:'v33.0',source:'USER_SUPPLIED_UNVERIFIED',inputCount:rows.length,ledger,assets,exceptions,clean:ledger.length>0&&exceptions.length===0,reviewState:rows.length===0?'NO_DATA':exceptions.length?'EXCEPTIONS':ledger.length?'NO_DISCREPANCY_IN_SUPPLIED_ROWS':'NO_FINALIZED_ROWS'};
}
export function csvV33(result){return 'id,asset,decimals,status,expected_atomic,actual_atomic,variance_atomic\n'+result.ledger.map(r=>[r.id,r.asset,r.decimals,r.status,r.expected,r.actual,r.variance].join(',')).join('\n')+'\n';}
export const sampleV33=[{id:'demo:1',asset:'SOL',decimals:9,status:'finalized',expected:'100',actual:'90'},{id:'demo:2',asset:'SOL',decimals:9,status:'finalized',expected:'100',actual:'110'},{id:'demo:3',asset:'So11111111111111111111111111111111111111112',decimals:9,status:'finalized',expected:'50',actual:'48'}];
