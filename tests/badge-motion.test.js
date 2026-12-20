import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceBadgeSpring, badgeEntranceState, badgeTetherPath } from '../src/components/badgeMotion.js';

const limits = { x: 110, minY: -75, maxY: 55 };

test('entrance swing fits narrow screens, alternates direction and comes to a full stop', () => {
  const narrow = { x: 20, minY: -110, maxY: 95 };
  for (const index of [0, 1, 2]) {
    let state = badgeEntranceState(index, narrow);
    assert.equal(state.x, 0, 'entrance starts at rest without a position jump');
    assert.equal(state.y, 0);
    assert.equal(state.vx, index % 2 === 0 ? 2 : -2);
    let crossedRest = false;
    for (let frame = 0; frame < 500 && !state.settled; frame += 1) {
      state = advanceBadgeSpring(state, 1000 / 60, narrow);
      crossedRest ||= index % 2 === 0 ? state.x < 0 : state.x > 0;
    }
    assert.ok(crossedRest);
    assert.deepEqual(state, { x: 0, y: 0, vx: 0, vy: 0, settled: true });
  }
});

test('opening swing begins gradually and a zero-time frame does not move the card', () => {
  const initial = badgeEntranceState(0, limits);
  assert.equal(advanceBadgeSpring(initial, 0, limits).x, 0);
  const next = advanceBadgeSpring(initial, 1000 / 60, limits);
  assert.ok(next.x > 0 && next.x < 6);
});

test('released badge swings through rest and settles without an endless animation', () => {
  let state = { x: 100, y: -65, vx: 12, vy: -10 };
  let swungPastRest = false;
  let frames = 0;
  while (!state.settled && frames < 500) {
    state = advanceBadgeSpring(state, 1000 / 60, limits);
    swungPastRest ||= state.x < 0;
    assert.ok(state.x >= -110 && state.x <= 110);
    assert.ok(state.y >= -75 && state.y <= 55);
    frames += 1;
  }
  assert.ok(swungPastRest);
  assert.ok(state.settled);
  assert.deepEqual([state.x, state.y, state.vx, state.vy], [0, 0, 0, 0]);
});

test('spring remains stable at varied refresh rates and after a background-tab pause', () => {
  for (const elapsed of [1000 / 144, 1000 / 60, 32, 5000]) {
    let state = { x: -110, y: 55, vx: -18, vy: 18 };
    for (let frame = 0; frame < 1000 && !state.settled; frame += 1) {
      state = advanceBadgeSpring(state, elapsed, limits);
      assert.ok(Object.values(state).every(v => typeof v === 'boolean' || Number.isFinite(v)));
    }
    assert.ok(state.settled);
  }
});

test('ribbon keeps its top anchor while its endpoint follows the card', () => {
  assert.equal(badgeTetherPath(255, 170, 80, -30), 'M 127.5 0 C 127.5 49, 187.5 100.8, 207.5 140');
  assert.equal(badgeTetherPath(245, 140, 0, 0), 'M 122.5 0 C 122.5 49, 122.5 100.8, 122.5 140');
});
