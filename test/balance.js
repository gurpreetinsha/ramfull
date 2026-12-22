import { Day } from '../src/game.js';
import { toolsFor } from '../src/board-state.js';

// Model a player checking once a second, taking mandatory jobs by due date.
// No split, offload or optional recovery. Useful as a conservative tuning check.
export function simulate(seed, focus = true, delay = 10) {
  const day = new Day(seed);
  let idle = 0;
  while (!day.outcome) {
    if (day.time % delay === 0) {
      const jobs = day.tasks.filter(t => t.cost >= 0).sort((a, b) => a.due - b.due);
      for (const t of jobs) if (t.zone === 'inbox') day.place(t.id);
      const job = jobs.find(t => t.zone === 'ram' && t.id !== day.active);
      const tools = toolsFor(day, job);
      if (focus && tools.focus && !day.cooldown && jobs.length >= 2) day.concentrate();
      if (tools.rest && !day.active && job && job.cost > day.energy) day.takeBreak();
      if (job && !day.next) day.run(job.id);
    }
    if (!day.tasks.some(t => t.cost >= 0)) idle++;
    day.step();
    day.events.length = 0;
  }
  return { outcome: day.outcome, missed: day.missed, work: day.work, idle: idle / 10 };
}
