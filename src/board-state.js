import { SLOTS } from './game.js';

export const INTRO = 300; // 30 seconds of simulation time, excluding pause.
export const usedSlots = day => day.tasks.reduce((sum, t) => sum + (t.zone === 'ram' ? t.size : 0), 0);

// Only disclose actions that can help now. Keep ongoing effects and stored
// cards reachable if a deadline passes or a different task is selected.
export function toolsFor(day, task) {
  const available = {store:false, split:false, focus:false, rest:false};
  if (day.time < INTRO) return available;
  const waiting = day.tasks.filter(t => t.zone === 'inbox');
  const runner = day.get(day.active);
  available.store = day.count('stored') > 0 || usedSlots(day) === SLOTS ||
    waiting.some(t => day.slot(t) < 0);
  available.split = !!day.pieces(task?.id);
  available.focus = !!day.cooldown || [runner, task].some(t =>
    t && t.cost >= 0 && (t.left >= 120 || t.due - day.time <= runTicks(t, 0) + t.prep + 60));
  available.rest = !!day.rest || day.energy <= 30;
  return available;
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

export function primary(day, task) {
  if (!task) return {label:'Execute', disabled:true};
  if (task.id === day.active) return day.canSync
    ? {label:'Sync!', gain:'+50 pts'}
    : {label:day.rest ? 'On hold' : 'Running', disabled:true};
  if (task.id === day.next) return {label:'Unqueue'};
  const tired = task.cost > day.energy && !day.rest;
  return {
    label:day.active || day.rest || task.prep ? 'Queue' : 'Execute',
    disabled:tired, cost:task.cost
  };
}
