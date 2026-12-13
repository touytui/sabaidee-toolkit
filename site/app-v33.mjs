import {reconcileV33,csvV33,sampleV33} from './engine-v33.mjs';
let result=null;const input=document.querySelector('#input'),output=document.querySelector('#result'),exp=document.querySelector('#export');input.value=JSON.stringify(sampleV33,null,2);
input.addEventListener('input',()=>{result=null;exp.disabled=true;output.textContent='Input changed; run again.';});
document.querySelector('#run').addEventListener('click',()=>{try{if(input.value.length>2000000)throw Error('Maximum 2,000,000 input characters');result=reconcileV33(JSON.parse(input.value));output.textContent=JSON.stringify(result,null,2);exp.disabled=result.ledger.length===0;}catch(e){result=null;exp.disabled=true;output.textContent='Error: '+e.message;}});
exp.addEventListener('click',()=>{if(!result)return;const url=URL.createObjectURL(new Blob([csvV33(result)],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='sabaidee-v33-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
