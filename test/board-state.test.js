import test from 'node:test';
import assert from 'node:assert/strict';
import { Day, DAY } from '../src/game.js';
import { INTRO, toolsAvailable, deadline, primary, runTicks, usedSlots } from '../src/board-state.js';

test('tools require both the introductory period and a full grid', () => {
  const d = new Day(1);
  d.time = INTRO;
  assert.equal(usedSlots(d), 15);
  assert.equal(toolsAvailable(d), false);
  d.add('reply',60,5);
  d.add('wash',60,10);
  d.add('wash',60,12);
  d.add('lab',60,20);
  assert.equal(usedSlots(d), 24);
  assert.equal(toolsAvailable(d), true);
  d.time--;
  assert.equal(toolsAvailable(d), false);
});

test('the bar uses the effective lifetime, including day-end clipping', () => {
  const d = new Day(1);
  d.time = DAY - 400;
  const job = d.add('lab', 70);
  assert.equal(deadline(job, d.time).fraction, 1);
  d.time += 250;
  assert.deepEqual(deadline(job, d.time), {fraction:.375, urgency:'soon'});
  d.place(job.id,20);
  d.offload(job.id);
  d.place(job.id,20);
  for (const part of d.pieces(job.id)) {
    assert.deepEqual(deadline(part, d.time + 50), {fraction:.25, urgency:'urgent'});
  }
  assert.equal(deadline(d.add('tea', 5), d.time).urgency, 'optional');
});

test('empty selection is safe and tired players retain their way back into play', () => {
  const d = new Day(1);
  assert.equal(primary(d, null, false).disabled, true);
  const job = d.get(3);
  d.energy = 12;
  assert.equal(primary(d, job, false).recover, true);
  assert.equal(primary(d, job, true).disabled, true);
  assert.equal(runTicks(job, 0),100);
  assert.equal(runTicks(job, 10),95);
  assert.equal(runTicks(job, 180),67);
});
