// Parses a jsonParsed getTransaction RESULT, not proof of provenance/finality.
// Missing balance side is UNKNOWN rather than assuming zero; net balance != instruction attribution.
import {atomic,validAsset} from './engine-v33.mjs';
import {publicKey as key,signature} from './validation-v33.mjs';
const safe=x=>{if(!Number.isSafeInteger(x)||x<0)throw Error('Unsafe lamport integer');return BigInt(x);};
export function inspectTransaction(tx){
 const m=tx?.meta, msg=tx?.transaction?.message, sig=tx?.transaction?.signatures?.[0];
 if(!m||!Object.hasOwn(m,'err')||!msg||!signature(sig)||!Number.isSafeInteger(tx.slot)||tx.slot<0)throw Error('Incomplete transaction');
 const keys=msg.accountKeys?.map(k=>k?.pubkey);if(!keys?.length||keys.some(k=>!key(k))||new Set(keys).size!==keys.length)throw Error('Expected unique jsonParsed account keys');
 if(!Array.isArray(m.preBalances)||!Array.isArray(m.postBalances)||m.preBalances.length!==keys.length||m.postBalances.length!==keys.length)throw Error('Incomplete SOL balances');
 const sol=keys.map((account,i)=>({account,delta:String(safe(m.postBalances[i])-safe(m.preBalances[i]))}));
 const fee=String(safe(m.fee));
 function side(a){if(!Array.isArray(a))return null;const out=new Map();for(const r of a){if(!Number.isInteger(r.accountIndex)||r.accountIndex<0||r.accountIndex>=keys.length||!validAsset(r.mint)||r.mint==='SOL'||!Number.isInteger(r.uiTokenAmount?.decimals)||r.uiTokenAmount.decimals<0||r.uiTokenAmount.decimals>255||(r.programId!=null&&!key(r.programId))||out.has(r.accountIndex))throw Error('Invalid token balance');out.set(r.accountIndex,{mint:r.mint,decimals:r.uiTokenAmount.decimals,amount:String(atomic(r.uiTokenAmount.amount)),programId:r.programId??null});}return out;}
 const pre=side(m.preTokenBalances),post=side(m.postTokenBalances),tokens=[];
 if(pre&&post)for(const i of new Set([...pre.keys(),...post.keys()])){const a=pre.get(i),b=post.get(i);if(!a||!b||a.mint!==b.mint||a.decimals!==b.decimals||a.programId!==b.programId){tokens.push({account:keys[i],state:'UNKNOWN',reason:'Missing or changed balance identity'});continue;}tokens.push({account:keys[i],mint:a.mint,decimals:a.decimals,programId:a.programId,delta:String(BigInt(b.amount)-BigInt(a.amount)),state:'REPORTED'});}
 const instructions=[];const add=(x,location)=>{instructions.push({location,programId:x?.programId??null,type:typeof x?.parsed?.type==='string'?x.parsed.type:null,state:'UNVERIFIED'});};
 if(Array.isArray(msg.instructions))msg.instructions.forEach((x,i)=>add(x,`${i}`));
 if(Array.isArray(m.innerInstructions))for(const g of m.innerInstructions){if(!Number.isInteger(g.index)||g.index<0||g.index>=(msg.instructions?.length??0)||!Array.isArray(g.instructions))throw Error('Invalid inner instructions');g.instructions.forEach((x,j)=>add(x,`${g.index}:${j}`));}
 return {signature:sig,slot:tx.slot,source:'IMPORTED_RPC_UNVERIFIED',state:m.err===null?'REPORTED_SUCCESS':'REPORTED_FAILED',feeLamports:fee,sol,tokens,tokenMetadata:pre&&post?'REPORTED':'UNKNOWN',instructions,innerMetadata:Array.isArray(m.innerInstructions)?'REPORTED':'UNKNOWN',finality:'UNVERIFIED',purpose:'UNVERIFIED',rent:'NOT_ATTRIBUTED'};
}
// Compare two independently acquired results; matching payloads alone are not independent proof.
export function compareReports(a,b){if(!a||!b)return 'UNKNOWN';return JSON.stringify(a)===JSON.stringify(b)?'MATCH':'MISMATCH';}
export function reconcileReceipt(report,expectation){
 if(report?.state!=='REPORTED_SUCCESS'||!expectation||expectation.signature!==report.signature)return {state:'UNKNOWN'};
 const matches=report.tokens.filter(t=>t.state==='REPORTED'&&t.account===expectation.account&&t.mint===expectation.asset&&t.decimals===expectation.decimals);
 if(matches.length!==1)return {state:'UNKNOWN'};
 const expected=atomic(expectation.amount),actual=BigInt(matches[0].delta);if(actual<0n)return {state:'UNKNOWN',reason:'Not an incoming net receipt'};
 return {state:actual===expected?'MATCH':'MISMATCH',expected:String(expected),actual:String(actual),basis:'net token account change, not verified transfer instruction or finality'};
}
