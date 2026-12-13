import test from 'node:test';import assert from 'node:assert/strict';
// In-memory DOM contract; not a real browser or network test.
const elements={};for(const id of ['input','result','export','run'])elements[id]={value:'',textContent:'',disabled:id==='export',handlers:{},addEventListener(k,f){this.handlers[k]=f;},emit(k){this.handlers[k]();}};
globalThis.document={querySelector(s){return elements[s.slice(1)];}};
await import('../site/app.mjs');
test('initial sample exists and export disabled',()=>{assert.equal(JSON.parse(elements.input.value).length,4);assert.equal(elements.export.disabled,true);});
test('run sample updates result and enables export',()=>{elements.run.emit('click');assert.equal(JSON.parse(elements.result.textContent).variance,'-4');assert.equal(elements.export.disabled,false);});
test('edit invalidates previous result',()=>{elements.input.value='{';elements.input.emit('input');assert.equal(elements.export.disabled,true);assert.match(elements.result.textContent,/Input changed/);});
test('malformed JSON is handled without enabling export',()=>{elements.run.emit('click');assert.match(elements.result.textContent,/^Error:/);assert.equal(elements.export.disabled,true);});
test('oversized input is rejected',()=>{elements.input.value=' '.repeat(2000001);elements.run.emit('click');assert.match(elements.result.textContent,/Maximum/);assert.equal(elements.export.disabled,true);});
test('valid input recovers after error',()=>{elements.input.value='[]';elements.run.emit('click');assert.equal(JSON.parse(elements.result.textContent).variance,'0');assert.equal(elements.export.disabled,false);});
