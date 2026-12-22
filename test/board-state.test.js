import test from 'node:test';
import assert from 'node:assert/strict';
import { Day, DAY } from '../src/game.js';
import { INTRO, toolsFor, deadline, primary, runTicks, usedSlots } from '../src/board-state.js';

test('Storage responds to fragmented space and stays while a job is stored', () => {
  const d = new Day(1);
  d.time = INTRO;
  assert.equal(usedSlots(d), 15);
  assert.equal(toolsFor(d).store, false);
  d.add('team', 50);
  assert.equal(toolsFor(d).store, true);
  d.tasks.pop();
  assert.ok(d.offload(4));
  assert.equal(toolsFor(d).store, true);
  d.place(4,18);
  d.add('reply',60,5);
  d.add('wash',60,10);
  d.add('wash',60,12);
  d.add('lab',60,20);
  assert.equal(usedSlots(d), 24);
  assert.equal(toolsFor(d).store, true);
  d.time--;
  assert.equal(toolsFor(d).store, false);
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

test('no early shortcuts and no irrelevant tools, even on a sparse board', () => {
  const d = new Day(1);
  assert.equal(primary(d, null).disabled, true);
  const job = d.get(3);
  d.energy = 12;
  assert.deepEqual(toolsFor(d, job), {store:false,split:false,rest:false,focus:false});
  d.time = INTRO;
  assert.deepEqual(toolsFor(d, job), {store:false,split:true,rest:true,focus:true});
  assert.equal(primary(d, job).disabled,true);
  assert.equal(toolsFor(d,d.get(4)).split,false);
  d.takeBreak();
  for (let i = 0; i < 50; i++) d.step();
  assert.equal(toolsFor(d).rest,false);
  d.concentrate();
  assert.equal(toolsFor(d).focus,true);
  assert.equal(runTicks(job, 0),100);
  assert.equal(runTicks(job, 10),95);
  assert.equal(runTicks(job, 180),67);
});

test('Rest appears at 30 energy and Focus follows the job or its cooldown', () => {
  const d = new Day(1);
  d.time = INTRO;
  d.energy = 31;
  assert.equal(toolsFor(d).rest, false);
  d.energy--;
  assert.equal(toolsFor(d).rest, true);
  const short = d.get(4);
  assert.equal(toolsFor(d, short).focus, false);
  short.due = d.time + runTicks(short,0) + 60;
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
