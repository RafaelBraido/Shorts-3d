import test from 'node:test'; import assert from 'node:assert/strict';
import { createHistory } from '../src/history.js';
const mem = () => { const m=new Map(); return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v)}; };
test('add/list mais novo primeiro', () => {
  const h=createHistory(mem()); h.add({url:'a',dest:'custom',at:1}); h.add({url:'b',dest:'custom',at:2});
  assert.deepEqual(h.list().map(e=>e.url),['b','a']);
});
test('remove por id', () => {
  const h=createHistory(mem()); const e=h.add({url:'a',dest:'x',at:1}); h.remove(e.id); assert.equal(h.list().length,0);
});
test('limite de 200', () => {
  const h=createHistory(mem()); for(let i=0;i<205;i++) h.add({url:String(i),dest:'x',at:i});
  assert.equal(h.list().length,200); assert.equal(h.list()[0].url,'204');
});
test('JSON corrompido vira lista vazia', () => {
  const s=mem(); s.setItem('sharex.history','{{'); assert.deepEqual(createHistory(s).list(),[]);
});
