import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextStep, prevStep, isLast, clampStep } from '../public/app/cooking-logic.js';

test('nextStep advances, and after the last step returns to the first', () => {
  assert.equal(nextStep(0, 3), 1);
  assert.equal(nextStep(1, 3), 2);
  assert.equal(isLast(2, 3), true);
  assert.equal(isLast(1, 3), false);
  assert.equal(nextStep(2, 3), 0);
});
test('prevStep never goes below the first step', () => {
  assert.equal(prevStep(2), 1);
  assert.equal(prevStep(0), 0);
});
test('clampStep puts a stored step back into range', () => {
  assert.equal(clampStep(7, 3), 2);
  assert.equal(clampStep(-1, 3), 0);
  assert.equal(clampStep(NaN, 3), 0);
  assert.equal(clampStep(1, 3), 1);
});
