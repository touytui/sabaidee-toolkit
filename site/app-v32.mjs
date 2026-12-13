import {reconcileV32,csvV32,sampleV32} from './engine-v32.mjs';
let result=null;const input=document.querySelector('#input'),output=document.querySelector('#result'),exp=document.querySelector('#export');input.value=JSON.stringify(sampleV32,null,2);
input.addEventListener('input',()=>{result=null;exp.disabled=true;output.textContent='Input changed; run again.';});
document.querySelector('#run').addEventListener('click',()=>{try{if(input.value.length>2000000)throw Error('Maximum 2,000,000 input characters');result=reconcileV32(JSON.parse(input.value));output.textContent=JSON.stringify(result,null,2);exp.disabled=false;}catch(e){result=null;exp.disabled=true;output.textContent='Error: '+e.message;}});
exp.addEventListener('click',()=>{if(!result)return;const url=URL.createObjectURL(new Blob([csvV32(result)],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='sabaidee-v32-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
