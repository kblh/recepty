import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courseIconKey, COURSE_ICON_KEYS } from '../public/app/course-icon.js';

test('courseIconKey: single tag maps to itself', () => {
  assert.equal(courseIconKey(['polévka']), 'polévka');
  assert.equal(courseIconKey(['dezert']), 'dezert');
});

test('courseIconKey: ignores cuisine tags and unknown tags', () => {
  assert.equal(courseIconKey(['italská-kuchyně', 'polévka']), 'polévka');
  assert.equal(courseIconKey(['italská-kuchyně']), null);
  assert.equal(courseIconKey(['vymyšlený-tag']), null);
});

test('courseIconKey: no tags gives null', () => {
  assert.equal(courseIconKey([]), null);
  assert.equal(courseIconKey(undefined), null);
});

test('courseIconKey: specific kinds beat generic ones', () => {
  assert.equal(courseIconKey(['hlavní-jídlo', 'těstoviny']), 'těstoviny');
  assert.equal(courseIconKey(['příloha', 'rizoto']), 'rizoto');
  assert.equal(courseIconKey(['předkrm', 'polévka']), 'polévka');
});

test('courseIconKey: every key is a known icon key', () => {
  assert.ok(COURSE_ICON_KEYS.includes('hlavní-jídlo'));
  assert.equal(new Set(COURSE_ICON_KEYS).size, COURSE_ICON_KEYS.length);
});
