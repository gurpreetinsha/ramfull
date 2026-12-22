import test from 'node:test';
import assert from 'node:assert/strict';
import { Day, DAY, clock, canPlace } from '../src/game.js';
import { simulate } from './balance.js';

function step(d, ticks) { for (let i = 0; i < ticks; i++) d.step(); }

test('the 12 hour clock matches the concept frames', () => {
  assert.deepEqual([0, 600, 1350, DAY].map(clock), ['8:00 AM', '12:00 PM', '5:00 PM', '8:00 PM']);
});

test('placement rejects overlap, wrap and off-board drops without mutating a card', () => {
  const d = new Day(13);
  for (const at of [6, 5, 10, 23, -1, 25, 1.1]) assert.equal(d.place(1, at), false);
  assert.equal(d.get(1).at, 0);
  assert.ok(d.place(1, 0));
  assert.ok(d.place(5));
  assert.equal(d.get(5).at, 5);
  assert.equal(canPlace(d.tasks, 5, 1), false);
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
  for (const k of ['work','cost','total','size']) assert.equal(pair[0][k] + pair[1][k], original[k]);
  assert.ok(!d.split(1));
  assert.equal(pair[1].at, pair[0].size);
  step(d, 10);
  assert.equal(d.missed, 1);
});

test('split can bank partial work, but not the full completion reward', () => {
  const d = new Day(1);
  d.energy = 12;
  d.get(3).due = 51;
  d.split(3);
  assert.equal(d.energy, 1);
  step(d, 51);
  assert.equal(d.work, 1);
  assert.equal(d.score, 100);
  assert.equal(d.missed, 1);
});

test('finishing on deadline wins the tie, ready queue is charged once', () => {
  const d = new Day(8);
  d.get(2).due = 90;
  d.run(2);
  d.run(4);
  assert.equal(d.energy, 80);
  assert.ok(!d.offload(2));
  assert.ok(!d.place(2, 6));
  step(d, 90);
  assert.equal(d.missed, 0);
  assert.equal(d.active, 4);
  assert.equal(d.energy, 72);
});

test('rest pauses the runner, Focus speeds it up and cools down', () => {
  const d = new Day(9);
  d.run(2);
  d.takeBreak();
  step(d, 50);
  assert.equal(d.energy, 100);
  assert.equal(d.get(2).left, 180);
  d.concentrate();
  step(d, 60);
  assert.equal(d.work, 1);
  assert.ok(!d.concentrate());
  assert.equal(d.cooldown, 390);
});

test('perks expire for free and give way to full-queue arrivals', () => {
  const d = new Day(11);
  d.get(7).due = 1;
  d.step();
  assert.equal(d.missed, 0);
  for (let i = 0; i < 4; i++) d.add('lab', 40);
  d.add('tea', 10);
  d.arrive({key:'reply',budget:10});
  assert.equal(d.outcome, '');
  d.arrive({key:'reply',budget:10});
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
  d.split(3);
  assert.equal(d.sync(),false);
  step(d,35);
  assert.ok(d.canSync);
  d.takeBreak();
  assert.equal(d.sync(),false);
  step(d,50);
  assert.ok(d.sync());
  assert.equal(d.score,50);
  assert.equal(d.sync(),false);
  d.run(d.tasks.find(t => t.part === 2).id);
  step(d,50);
  assert.ok(!d.canSync);
  assert.equal(d.energy,89);
});


test('Classic gets an energy drink at the start and later, Daily stays unchanged', () => {
  const classic = new Day(42, {easy:true});
  const daily = new Day(42);
  assert.equal(classic.tasks.filter(t => t.key === 'drink').length, 1);
  assert.equal(classic.schedule.filter(t => t.key === 'drink').length, 1);
  assert.ok(!daily.tasks.some(t => t.key === 'drink'));
  assert.ok(!daily.schedule.some(t => t.key === 'drink'));
  assert.ok(classic.tasks.some(t => t.key === 'scroll'));
});

test('energy drink restores energy and speeds up execution for exactly 15 seconds', () => {
  const d = new Day(2, {easy:true});
  d.schedule = [];
  d.energy = 50;
  const drink = d.tasks.find(t => t.key === 'drink');
  assert.ok(d.place(drink.id));
  assert.ok(d.run(drink.id));
  step(d, 19);
  assert.equal(d.energy, 50);
  assert.equal(d.drinkBoost, 0);
  d.step();
  assert.equal(d.energy, 75);
  assert.equal(d.drinkBoost, 150);
  assert.equal(d.cooldown, 0);
  assert.equal(d.get(drink.id), undefined);
  assert.ok(d.run(2));
  step(d, 59);
  assert.equal(d.get(2).left, 3);
  d.step();
  assert.equal(d.get(2), undefined);
  assert.equal(d.drinkBoost, 90);
  step(d, 90);
  assert.equal(d.speedTicks, 0);
  const lab = d.get(3);
  d.run(lab.id);
  d.step();
  assert.equal(lab.left, lab.total - 2);
});

test('drink boost caps energy, overlaps with Focus and expires even while resting', () => {
  const d = new Day(2, {easy:true});
  d.schedule = [];
  d.energy = 90;
  const drink = d.tasks.find(t => t.key === 'drink');
  d.place(drink.id);
  d.run(drink.id);
  step(d, 20);
  assert.equal(d.energy, 100);
  d.concentrate();
  d.run(2);
  d.step();
  assert.equal(d.get(2).left, 177);
  d.takeBreak();
  step(d, 50);
  assert.equal(d.get(2).left, 177);
  assert.equal(d.drinkBoost, 99);
  assert.equal(d.speedTicks, 129);
});

test('an ignored energy drink expires without a miss or boost', () => {
  const d = new Day(9, {easy:true});
  const drink = d.tasks.find(t => t.key === 'drink');
  drink.due = 1;
  d.step();
  assert.equal(d.missed, 0);
  assert.equal(d.drinkBoost, 0);
  assert.equal(d.get(drink.id), undefined);
});
