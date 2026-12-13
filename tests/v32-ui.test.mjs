import test from 'node:test';import assert from 'node:assert/strict';
const elements={};for(const id of ['input','result','export','run'])elements[id]={value:'',textContent:'',disabled:id==='export',handlers:{},addEventListener(k,f){this.handlers[k]=f;},emit(k){this.handlers[k]();}};globalThis.document={querySelector(s){return elements[s.slice(1)];}};await import('../site/app-v32.mjs');
test('V32 UI starts with three records',()=>assert.equal(JSON.parse(elements.input.value).length,3));
test('V32 UI exposes absolute difference',()=>{elements.run.emit('click');assert.equal(JSON.parse(elements.result.textContent).assets[0].absolute,'20');assert.equal(elements.export.disabled,false);});
test('V32 UI edit invalidates result',()=>{elements.input.value='{';elements.input.emit('input');assert.equal(elements.export.disabled,true);});
test('V32 UI malformed input fails closed',()=>{elements.run.emit('click');assert.match(elements.result.textContent,/Error:/);assert.equal(elements.export.disabled,true);});
test('V32 UI empty recovery',()=>{elements.input.value='[]';elements.run.emit('click');assert.deepEqual(JSON.parse(elements.result.textContent).assets,[]);assert.equal(elements.export.disabled,false);});
