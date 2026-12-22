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

// Quiet, progressive 4-step onboarding coach derived from live game state.
export function coachFor(day, progress) {
  if (!progress.enabled || progress.dismissed) return null;
  if (!progress.loaded && day.count('inbox') > 0) {
    return {
      step: 1, total: 4, target: 'inbox', action: 'Skip',
      text: progress.started
        ? 'Tap a card in Incoming to load it into RAM.'
        : 'Tap a card in Incoming to load it into RAM. The clock starts on your first move.'
    };
  }
  if (!progress.ran) {
    return {
      step: 2, total: 4, target: progress.selected ? 'run' : 'ram', action: 'Skip',
      text: progress.selected
        ? 'Tap Execute (or tap the card again) to start it.'
        : 'Tap a card in RAM twice — or select it and tap Execute.'
    };
  }
  if (day.canSync && !progress.synced) {
    return {
      step: 3, total: 4, target: 'sync', action: 'Skip',
      text: 'Card turned gold! Tap it (or press S) for +50 pts & +4 energy.'
    };
  }
  if (!progress.finished && !progress.synced) {
    return {
      step: 3, total: 4, target: 'none', action: 'Skip',
      text: 'Wait for the green bar to turn gold, then tap it for a Sync bonus. You can queue 1 more task meanwhile.'
    };
  }
  if (day.done < 2 && day.time < 600) {
    return {
      step: 4, total: 4, target: 'none', action: 'Got it',
      text: 'Goal: finish 10 Work (+w cards) before 8 PM. Keep Missed under 3. Extra tools appear after 30s.'
    };
  }
  return null;
}
