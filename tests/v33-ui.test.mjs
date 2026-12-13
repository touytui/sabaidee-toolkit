import test from 'node:test';import assert from 'node:assert/strict';
const elements={};for(const id of ['input','result','export','run'])elements[id]={value:'',textContent:'',disabled:id==='export',handlers:{},addEventListener(k,f){this.handlers[k]=f;},emit(k){this.handlers[k]();}};globalThis.document={querySelector(s){return elements[s.slice(1)];}};await import('../site/app-v33.mjs');
test('V33 UI sample',()=>{elements.run.emit('click');assert.equal(JSON.parse(elements.result.textContent).assets[0].absolute,'20');assert.equal(elements.export.disabled,false);});
test('V33 UI stale export invalidated',()=>{elements.input.value='[]';elements.input.emit('input');assert.equal(elements.export.disabled,true);});
test('V33 UI empty input no export',()=>{elements.run.emit('click');assert.equal(JSON.parse(elements.result.textContent).reviewState,'NO_DATA');assert.equal(elements.export.disabled,true);});
test('V33 UI invalid input no export',()=>{elements.input.value='{';elements.run.emit('click');assert.match(elements.result.textContent,/Error:/);assert.equal(elements.export.disabled,true);});
