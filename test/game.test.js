import test from 'node:test';
import assert from 'node:assert/strict';
import { Day, DAY, clock, canPlace } from '../src/game.js';
import { simulate } from './balance.js';

function step(d, ticks) { for (let i = 0; i < ticks; i++) d.step(); }

test('the 12 hour clock matches the concept frames', () => {
  assert.deepEqual([0, 600, 1350, DAY].map(clock), ['8:00 AM', '12:00 PM', '5:00 PM', '8:00 PM']);
});

test('the opening starts calmly with plenty of free RAM and long deadlines', () => {
  const d = new Day(1);
  assert.equal(d.count('ram'), 2);
  assert.equal(d.count('inbox'), 2);
  assert.ok(d.tasks.filter(t => t.cost >= 0).every(t => t.due >= 850));
  assert.ok(d.tasks.every(t => t.prep === 0));
});

test('placement rejects overlap, wrap and off-board drops without mutating a card', () => {
  const d = new Day(13);
  for (const at of [6, 5, 10, 23, -1, 25, 1.1]) assert.equal(d.place(1, at), false);
  assert.equal(d.get(1).at, 0);
  assert.ok(d.place(1, 0));
  assert.ok(d.place(3));
  assert.equal(d.get(3).at, 4);
  assert.equal(canPlace(d.tasks, 4, 1), false);
});

test('offload pauses prep but not deadline and adds a restore cost', () => {
  const d = new Day(7);
  const t = d.add('email', 10);
  d.place(t.id);
  step(d, 10);
  d.run(t.id);
  assert.equal(d.next, t.id);
  assert.ok(d.offload(t.id));
  assert.ok(!d.next);
  step(d, 10);
  assert.equal(t.prep, 10);
  d.place(t.id);
  assert.equal(t.prep, 30);
  d.offload(t.id);
  step(d, 80);
  assert.equal(d.missed, 1);
  assert.ok(!d.get(t.id));
});

test('splitting conserves work, energy, time, slots and a single shared deadline', () => {
  const d = new Day(42);
  d.energy = 0;
  const original = d.get(1);
  original.due = 10;
  d.split(1);
  const pair = d.tasks.filter(t => t.group === 1);
  for (const k of ['work', 'cost', 'total', 'size']) assert.equal(pair[0][k] + pair[1][k], original[k]);
  assert.ok(!d.split(1));
  assert.equal(pair[1].at, pair[0].size);
  step(d, 10);
  assert.equal(d.missed, 1);
});

test('split can bank partial work, but not the full completion reward', () => {
  const d = new Day(1);
  d.energy = 12;
  d.get(1).due = 51;
  d.split(1);
  assert.equal(d.energy, 1);
  step(d, 51);
  assert.equal(d.work, 1);
  assert.equal(d.score, 100);
  assert.equal(d.missed, 1);
});

test('finishing on deadline wins the tie, ready queue is charged once', () => {
  const d = new Day(8);
  const lab = d.get(1);
  lab.due = 100;
  d.run(1);
  d.run(2);
  assert.equal(d.energy, 78);
  assert.ok(!d.offload(1));
  assert.ok(!d.place(1, 10));
  step(d, 100);
  assert.equal(d.missed, 0);
  assert.equal(d.active, 2);
  assert.equal(d.energy, 70);
});

test('rest pauses the runner, Focus speeds it up and cools down', () => {
  const d = new Day(9);
  d.run(1);
  d.takeBreak();
  step(d, 50);
  assert.equal(d.energy, 100);
  assert.equal(d.get(1).left, 200);
  d.concentrate();
  step(d, 67);
  assert.equal(d.work, 2);
  assert.ok(!d.concentrate());
  assert.equal(d.cooldown, 383);
});

test('perks expire for free and give way to full-queue arrivals', () => {
  const d = new Day(11);
  d.get(4).due = 1;
  d.step();
  assert.equal(d.missed, 0);
  for (let i = 0; i < 5; i++) d.add('lab', 40);
  d.add('tea', 10);
  d.arrive({ key: 'reply', budget: 10 });
  assert.equal(d.outcome, '');
  d.arrive({ key: 'reply', budget: 10 });
  assert.equal(d.outcome, 'overflow');
});

test('three misses end the game, and subsequent ticks are inert', () => {
  const d = new Day(41);
  step(d, DAY);
  assert.equal(d.outcome, 'deadlines');
  const t = d.time;
  d.step();
  assert.equal(d.time, t);
});

test('the last tick settles scores and checks the goal', () => {
  for (const work of [9, 10]) {
    const d = new Day(1);
    d.time = DAY - 1;
    d.tasks = [];
    d.work = work;
    d.step();
    assert.equal(d.outcome, work === 10 ? 'clear' : 'work');
    assert.equal(d.score, work === 10 ? 800 : 0);
  }
});

test('a deadline-first policy can clear 500 reproducible days', () => {
  for (let seed = 0; seed < 500; seed++)
    assert.equal(simulate(seed).outcome, 'clear', 'seed ' + seed);
});

test('sync has a short window, cannot be held by Rest or farmed by splitting', () => {
  const d = new Day(0);
  d.split(1);
  assert.equal(d.sync(), false);
  step(d, 35);
  assert.ok(d.canSync);
  d.takeBreak();
  assert.equal(d.sync(), false);
  step(d, 50);
  assert.ok(d.sync());
  assert.equal(d.score, 50);
  assert.equal(d.sync(), false);
  d.run(d.tasks.find(t => t.part === 2).id);
  step(d, 50);
  assert.ok(!d.canSync);
  assert.equal(d.energy, 89);
});
