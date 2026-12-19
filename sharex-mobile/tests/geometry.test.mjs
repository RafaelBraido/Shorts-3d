import test from 'node:test'; import assert from 'node:assert/strict';
import { normalizeRect, fitSize } from '../src/geometry.js';
test('arrasto invertido', () => {
  assert.deepEqual(normalizeRect({x:50,y:50},{x:10,y:10},{w:100,h:100}),{x:10,y:10,w:40,h:40});
});
test('limita aos bounds', () => {
  assert.deepEqual(normalizeRect({x:-5,y:300},{x:20,y:10},{w:100,h:200}),{x:0,y:10,w:20,h:190});
});
test('fitSize reduz mantendo proporção', () => {
  const r=fitSize({w:4000,h:3000},10_000_000);
  assert.ok(r.w*r.h*4<=10_000_000); assert.ok(Math.abs(r.w/r.h-4/3)<0.02);
});
test('fitSize pequena igual', () => { assert.deepEqual(fitSize({w:100,h:50},10_000_000),{w:100,h:50}); });
