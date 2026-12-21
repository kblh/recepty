import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GREETINGS, pickGreeting } from '../public/app/greetings.js';

test('greetings: many distinct entries, czech included', () => {
  assert.ok(GREETINGS.length >= 10);
  assert.equal(new Set(GREETINGS).size, GREETINGS.length);
  assert.ok(GREETINGS.includes('Dobrou chuť'));
});
test('pickGreeting maps random() over the whole list and never leaves it', () => {
  assert.equal(pickGreeting(() => 0), GREETINGS[0]);
  assert.equal(pickGreeting(() => 0.999999), GREETINGS[GREETINGS.length - 1]);
  assert.equal(pickGreeting(() => 1), GREETINGS[GREETINGS.length - 1]);
});
