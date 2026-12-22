import test from 'node:test';
import assert from 'node:assert/strict';
import { Day, DAY } from '../src/game.js';
import { INTRO, coachFor, toolsFor, deadline, primary, runTicks, usedSlots } from '../src/board-state.js';

test('Storage responds to fragmented space and stays while a job is stored', () => {
  const d = new Day(1);
  d.time = INTRO;
  assert.equal(usedSlots(d), 6);
  assert.equal(toolsFor(d).store, false);
  // Fill every row so a 6-slot job cannot fit anywhere in one row.
  d.add('reply', 60, 4);
  d.add('reply', 60, 8);
  d.add('reply', 60, 13);
  d.add('reply', 60, 19);
  d.add('team', 50);
  assert.equal(toolsFor(d).store, true);
  d.tasks.pop();
  assert.ok(d.offload(2));
  assert.equal(toolsFor(d).store, true);
  d.place(2, 22);
  d.add('lab', 60, 18);
  assert.equal(toolsFor(d).store, false);
  d.add('exam', 60, 12);
  assert.equal(toolsFor(d).store, false);
  d.time--;
  assert.equal(toolsFor(d).store, false);
});

test('the bar uses the effective lifetime, including day-end clipping', () => {
  const d = new Day(1);
  d.time = DAY - 400;
  const job = d.add('lab', 70);
  assert.equal(deadline(job, d.time).fraction, 1);
  d.time += 250;
  assert.deepEqual(deadline(job, d.time), { fraction: .375, urgency: 'soon' });
  d.place(job.id, 20);
  d.offload(job.id);
  d.place(job.id, 20);
  for (const part of d.pieces(job.id)) {
    assert.deepEqual(deadline(part, d.time + 50), { fraction: .25, urgency: 'urgent' });
  }
  assert.equal(deadline(d.add('tea', 5), d.time).urgency, 'optional');
});

test('no early shortcuts and no irrelevant tools, even on a sparse board', () => {
  const d = new Day(1);
  assert.equal(primary(d, null).disabled, true);
  const job = d.get(1);
  d.energy = 12;
  assert.deepEqual(toolsFor(d, job), { store: false, split: false, rest: false, focus: false });
  d.time = INTRO;
  assert.deepEqual(toolsFor(d, job), { store: false, split: true, rest: true, focus: true });
  assert.equal(primary(d, job).disabled, true);
  assert.equal(toolsFor(d, d.get(2)).split, false);
  d.takeBreak();
  for (let i = 0; i < 50; i++) d.step();
  assert.equal(toolsFor(d).rest, false);
  d.concentrate();
  assert.equal(toolsFor(d).focus, true);
  assert.equal(runTicks(job, 0), 100);
  assert.equal(runTicks(job, 10), 95);
  assert.equal(runTicks(job, 180), 67);
});

test('Rest appears at 30 energy and Focus follows the job or its cooldown', () => {
  const d = new Day(1);
  d.time = INTRO;
  d.energy = 31;
  assert.equal(toolsFor(d).rest, false);
  d.energy--;
  assert.equal(toolsFor(d).rest, true);
  const short = d.get(2);
  assert.equal(toolsFor(d, short).focus, false);
  short.due = d.time + runTicks(short, 0) + 60;
  assert.equal(toolsFor(d, short).focus, true);
  assert.equal(toolsFor(d).focus, false);
  assert.ok(d.run(1));
  assert.equal(toolsFor(d).focus, true);
  assert.ok(d.concentrate());
  d.get(1).left = 20;
  assert.equal(toolsFor(d).focus, true);
  d.cooldown = d.focus = 0;
  assert.equal(toolsFor(d).focus, false);
});

test('onboarding coach progresses calmly from load to run to sync to goal', () => {
  const d = new Day(1);
  assert.equal(coachFor(d, { enabled: false }), null);
  assert.equal(coachFor(d, { enabled: true, dismissed: true }), null);

  const s1 = coachFor(d, { enabled: true, started: false, loaded: false });
  assert.equal(s1.step, 1);
  assert.equal(s1.target, 'inbox');

  const s2 = coachFor(d, { enabled: true, started: true, loaded: true, selected: false });
  assert.equal(s2.step, 2);
  assert.equal(s2.target, 'ram');

  const s2b = coachFor(d, { enabled: true, started: true, loaded: true, selected: true });
  assert.equal(s2b.target, 'run');

  d.run(1);
  const s3 = coachFor(d, { enabled: true, started: true, loaded: true, ran: true });
  assert.equal(s3.step, 3);
  d.get(1).left = 20;
  const s3gold = coachFor(d, { enabled: true, started: true, loaded: true, ran: true });
  assert.equal(s3gold.target, 'sync');

  const s4 = coachFor(d, { enabled: true, started: true, loaded: true, ran: true, synced: true });
  assert.equal(s4.step, 4);
  d.done = 2;
  assert.equal(coachFor(d, { enabled: true, started: true, loaded: true, ran: true, synced: true }), null);
});
