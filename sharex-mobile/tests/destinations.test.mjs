import test from 'node:test'; import assert from 'node:assert/strict';
import { buildRequest, parseLink } from '../src/destinations.js';
const blob = new Blob(['x'], {type:'image/png'});
test('custom: POST multipart com file', () => {
  const r = buildRequest({type:'custom', url:'https://s/up'}, blob);
  assert.equal(r.url,'https://s/up'); assert.equal(r.init.method,'POST');
  assert.ok(r.init.body.get('file'));
});
test('imgur: header Client-ID', () => {
  const r = buildRequest({type:'imgur', clientId:'abc'}, blob);
  assert.equal(r.url,'https://api.imgur.com/3/image');
  assert.equal(r.init.headers.Authorization,'Client-ID abc');
});
test('parseLink custom e imgur', () => {
  assert.equal(parseLink({type:'custom'},{url:'http://x/y'}),'http://x/y');
  assert.equal(parseLink({type:'imgur'},{data:{link:'http://i/z'}}),'http://i/z');
});
test('parseLink sem link lança erro em português', () => {
  assert.throws(()=>parseLink({type:'custom'},{}), /link/);
  assert.throws(()=>parseLink({type:'custom'},null), /link/);
});
