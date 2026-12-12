import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const R = require('../lib.js');
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);

test('a horizontal line turned about the axis is a cylinder', () => {
  const r = R.frustum(0, 2, 0, 3);
  assert.equal(r.radius1, 2);
  assert.equal(r.radius2, 2);
  assert.equal(r.height, 3);
  near(r.value, 12 * Math.PI);
});

test('a line through the origin is a cone', () => {
  const r = R.frustum(1, 0, 0, 2);
  assert.equal(r.radius1, 0);
  assert.equal(r.radius2, 2);
  near(r.value, 8 * Math.PI / 3);
});

test('a line that starts above the axis is a frustum', () => {
  const r = R.frustum(2, 1, 0, 1);
  assert.equal(r.radius1, 1);
  assert.equal(r.radius2, 3);
  near(r.value, 13 * Math.PI / 3);
});

test('y = x^2 turned about the x axis is pi over five', () => {
  const r = R.diskQuadratic(1, 0, 0, 0, 1);
  near(r.value, Math.PI / 5);
  near(r.diff, 0, 1e-5);
});

test('a straight line through the disk formula agrees with the frustum', () => {
  const d = R.diskQuadratic(0, 1, 0, 0, 2);
  const f = R.frustum(1, 0, 0, 2);
  near(d.value, f.value);
  near(d.value, 8 * Math.PI / 3);
});

test('the full quadratic keeps every term of the square', () => {
  const r = R.diskQuadratic(1, 1, 1, 0, 1);
  near(r.value, 3.7 * Math.PI);
  near(r.diff, 0, 1e-5);
});

test('the radii at the two limits are reported', () => {
  const r = R.diskQuadratic(1, 0, 0, 1, 2);
  assert.equal(r.radius1, 1);
  assert.equal(r.radius2, 4);
  near(r.value, Math.PI * (32 - 1) / 5);
});

test('the shell method about the y axis', () => {
  near(R.shellQuadratic(1, 0, 1).value, Math.PI / 2);
  const r = R.shellQuadratic(2, 1, 2);
  near(r.value, 15 * Math.PI);
  near(r.diff, 0, 1e-4);
});

test('every analytic volume agrees with the numerical integral', () => {
  const cases = [
    R.frustum(0, 2, 0, 3), R.frustum(1, 0, 0, 2), R.frustum(2, 1, 0, 1),
    R.diskQuadratic(1, 0, 0, 0, 1), R.diskQuadratic(0, 1, 0, 0, 2),
    R.diskQuadratic(1, 1, 1, 0, 1), R.shellQuadratic(1, 0, 1), R.shellQuadratic(2, 1, 2)
  ];
  for (const c of cases) assert.ok(c.diff < 1e-4, `diff ${c.diff}`);
});

test('the four refusals carry their Arabic messages', () => {
  assert.throws(() => R.frustum(1, 0, 2, 2), /الحدين لازم يكونوا مختلفين/);
  assert.throws(() => R.frustum(1, 0, 3, 2), /الحد الأعلى لازم يكون أكبر من الحد الأدنى/);
  assert.throws(() => R.shellQuadratic(1, -1, 2), /يجب ألا يقل الحد الأدنى عن صفر/);
  assert.throws(() => R.diskQuadratic(1, 0, 0, 0, 'x'), /قيمة غير صالحة/);
});

test('simpson refuses an odd step count', () => {
  assert.throws(() => R.simpson((x) => x, 0, 1, 3), /عدد الخطوات لازم يكون زوجي/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Revolution.frustum, 'function');
  near(sandbox.Revolution.frustum(0, 2, 0, 3).value, 12 * Math.PI);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not integrate itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Revolution\.diskQuadratic/);
  assert.match(page, /Revolution\.frustum/);
  assert.match(page, /Revolution\.shellQuadratic/);
  assert.doesNotMatch(page, /Math\.PI/);
  assert.doesNotMatch(page, /simpson/i);
});

test('radii and physical volumes are non-negative below the axis', () => {
  near(R.shellQuadratic(-2, 1, 2).value, 15 * Math.PI);
  const d = R.diskQuadratic(-1, 0, 0, 1, 2);
  assert.equal(d.radius1, 1);
  assert.equal(d.radius2, 4);
  near(d.value, 31 * Math.PI / 5);
  const f = R.frustum(0, -2, 0, 3);
  assert.equal(f.radius1, 2);
  assert.equal(f.kind, 'أسطوانة');
  near(f.value, 12 * Math.PI);
});

test('a line crossing the axis forms two cones even if their radii match', () => {
  const r = R.frustum(1, -1, 0, 2);
  near(r.value, 2 * Math.PI / 3);
  near(r.diff, 0);
  assert.equal(r.radius1, 1);
  assert.equal(r.radius2, 1);
  assert.equal(r.kind, 'مخروطان يلتقيان عند الرأس');
});

test('overflow is reported instead of returning a non-finite volume', () => {
  assert.throws(() => R.shellQuadratic(1, 1, 1e100), /خارج نطاق الحساب العددي/);
});
