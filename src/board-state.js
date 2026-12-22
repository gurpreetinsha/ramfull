import { SLOTS } from './game.js';

export const INTRO = 300; // 30 seconds of simulation time, excluding pause.
export const usedSlots = day => day.tasks.reduce((sum, t) => sum + (t.zone === 'ram' ? t.size : 0), 0);

export function toolsAvailable(day) {
  return day.time >= INTRO && usedSlots(day) === SLOTS;
}

// The deadline belongs to the original assignment, including both pieces.
// Reordering the grid, loading and restoring must never reset the bar.
export function deadline(task, now) {
  const left = Math.max(0, task.due - now);
  const fraction = left / Math.max(1, task.due - task.arrived);
  const urgency = task.cost < 0 ? 'optional' : left <= 100 ? 'urgent' : fraction <= .4 ? 'soon' : 'normal';
  return { fraction, urgency };
}

export function runTicks(task, focusTicks) {
  const fast = Math.min(Math.ceil(task.left / 3), focusTicks);
  return fast + Math.max(0, Math.ceil((task.left - 3 * fast) / 2));
}

// The main key can offer recovery even to players who keep their grid sparse.
export function primary(day, task, tools) {
  if (!task) return {label:'Execute', disabled:true};
  if (task.id === day.active) return day.canSync
    ? {label:'Sync!', gain:'+50 pts'}
    : {label:day.rest ? 'On hold' : 'Running', disabled:true};
  if (task.id === day.next) return {label:'Unqueue'};
  const tired = task.cost > day.energy && !day.rest;
  if (tired && !tools) return {label:'Rest', recover:true, gain:'+25 / 5s'};
  return {
    label:day.active || day.rest || task.prep ? 'Queue' : 'Execute',
    disabled:tired, cost:task.cost
  };
}
