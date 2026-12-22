// A day has 1,800 discrete ticks. Wall time, UI, and audio live outside the model.
export const DAY = 1800, COLS = 6, SLOTS = 24, GOAL = 10, MAX_MISSES = 2;
export const SIZE = { inbox: 7, stored: 4 };
export const DRINK_BOOST = 150; // 15 seconds of simulation time.

// Title, sprite, slots, energy, execution seconds, work, preparation seconds.
// A negative cost is a perk paid on completion. Perks never cost a miss.
const catalog = {
  exam: ['Exam revision', 'books', 5, 25, 13, 2, 6],
  code: ['Project code', 'pc', 4, 20, 9, 1, 4],
  lab: ['Lab report', 'lab', 4, 22, 10, 2, 4],
  wash: ['Laundry', 'wash', 2, 8, 4, 0, 2],
  reply: ['Reply to Sam', 'mail', 1, 3, 2, 0, 0],
  rent: ['Pay ₹200', 'cash', 1, 4, 2, 0, 0],
  scroll: ['Reels', 'social', 1, -16, 6, 0, 0],
  milk: ['Buy milk', 'milk', 2, 6, 3, 0, 1],
  viva: ['Viva prep', 'books', 3, 15, 7, 1, 4],
  quiz: ['Surprise quiz', 'books', 4, 18, 8, 1, 4],
  debug: ['Fix a bug', 'pc', 3, 16, 7, 1, 3],
  git: ['Git push', 'pc', 2, 6, 3, 0, 1],
  team: ['Group project', 'pc', 6, 30, 14, 2, 6],
  slides: ['Make slides', 'books', 4, 19, 9, 1, 4],
  email: ['Email prof', 'mail', 2, 6, 3, 0, 2],
  call: ['Call home', 'mail', 2, 5, 4, 0, 1],
  circuit: ['Build circuit', 'lab', 5, 24, 11, 2, 5],
  clean: ['Clean up', 'wash', 2, 7, 3, 0, 2],
  data: ['Plot results', 'lab', 3, 14, 6, 1, 3],
  print: ['Print notes', 'books', 3, 11, 5, 0, 2],
  bill: ['Pay bills', 'cash', 2, 5, 3, 0, 1],
  tea: ['Chai', 'tea', 1, -20, 5, 0, 0],
  drink: ['Energy drink', 'drink', 1, -25, 2, 0, 0]
};

export const parts = {
  lab: ['Results', 'Analysis'], code: ['Build', 'Test'], exam: ['Review', 'Recall'],
  team: ['Plan', 'Build'], circuit: ['Wire', 'Test'], slides: ['Draft', 'Design'],
  quiz: ['Part A', 'Part B']
};

function plan(seed) {
  // Fixed-size waves ensure a mix of long tasks, short tasks and optional breaks.
  let n = seed >>> 0;
  const roll = max => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return Math.floor(n / 4294967296 * max);
  };
  const waves = [
    ['milk email call', 'viva debug data', 'tea scroll', 'slides circuit quiz'],
    ['git bill clean', 'data print debug', 'team exam', 'scroll tea', 'call email milk'],
    ['lab quiz slides', 'print viva data', 'wash clean git', 'tea scroll', 'code circuit lab'],
    ['debug data viva', 'bill milk call', 'print git email', 'wash clean bill', 'git milk call', 'data debug viva', 'call email milk']
  ];
  let time = 0;
  return waves.flatMap((wave, i) => wave.map(options => {
    const pool = options.split(' ');
    const key = pool[roll(pool.length)];
    const [, , , cost, duration, , prep] = catalog[key];
    time += [12, 9, 7, 5][i] + roll(3) - 1;
    const budget = cost < 0 ? 15 : duration + prep + [37, 32, 25, 20][i] + roll(6);
    return { key, time: Math.min(time, 169) * 10, budget };
  }));
}

export function clock(tick) {
  const minutes = 480 + Math.floor(tick * 4 / 10);
  return (Math.floor(minutes / 60) % 12 || 12) + ':' +
    String(minutes % 60).padStart(2, '0') + (minutes >= 720 ? ' PM' : ' AM');
}

export function canPlace(tasks, at, width, ignoreId) {
  if (!Number.isInteger(at) || at < 0 || at >= SLOTS || at % COLS + width > COLS) return false;
  return tasks.every(t => t.zone !== 'ram' || t.id === ignoreId ||
    at + width <= t.at || t.at + t.size <= at);
}

export class Day {
  constructor(seed, options = {}) {
    this.seed = seed;
    this.easy = !!options.easy;
    this.schedule = plan(seed).map(item => this.easy ? {...item, budget:item.budget + 16} : item);
    if (this.easy) {
      // Keep the original seeded Daily/Shared schedule; replace one later
      // optional break in Classic with another energy drink.
      const perk = this.schedule.filter(item => catalog[item.key][3] < 0).at(-1);
      if (perk) perk.key = 'drink';
    }
    this.time = this.work = this.missed = this.score = this.peak = this.done = 0;
    this.streak = this.bestStreak = this.focus = this.cooldown = this.rest = this.drinkBoost = 0;
    this.lastDone = -Infinity;
    this.energy = 100;
    this.outcome = '';
    this.events = [];
    this.tasks = [];
    this.serial = 0;
    this.add('exam', this.easy ? 86 : 64, 0);
    this.add('code', this.easy ? 65 : 43, 6);
    this.add('lab', this.easy ? 56 : 34, 14);
    this.add('wash', this.easy ? 74 : 52, 18);
    this.add('reply', this.easy ? 58 : 36);
    this.add('rent', this.easy ? 69 : 47);
    this.add('scroll', 20);
    if (this.easy) this.add('drink', 75);
  }

  add(key, budget, at = -1) {
    const [name, icon, size, cost, seconds, work, prep] = catalog[key];
    const task = {
      id: ++this.serial, group: this.serial, key, name, icon, size, cost, work,
      at, zone: at < 0 ? 'inbox' : 'ram', total: seconds * 20, left: seconds * 20,
      arrived: this.time, due: Math.min(DAY, this.time + budget * 10), prep: at < 0 ? prep * 10 : 0
    };
    this.tasks.push(task);
    this.peak = Math.max(this.peak, this.count('inbox'));
    return task;
  }

  count(zone) { return this.tasks.filter(t => t.zone === zone).length; }
  get(id) { return this.tasks.find(t => t.id === id); }
  emit(type, task) { this.events.push({type, task}); }

  slot(t) {
    // Best fit. Keep whole rows free for the next big project.
    let best = -1, waste = Infinity;
    for (let i = 0; i < SLOTS; i++) {
      if (!canPlace(this.tasks, i, t.size, t.id)) continue;
      let length = t.size;
      while (canPlace(this.tasks, i, length + 1, t.id)) length++;
      if (length < waste) { best = i; waste = length; }
      i += length - 1;
    }
    return best;
  }

  place(id, at) {
    const task = this.get(id);
    if (!task || this.outcome || id === this.active) return false;
    at ??= this.slot(task);
    if (!canPlace(this.tasks, at, task.size, id)) return false;
    if (task.zone === 'stored') task.prep += 20;
    Object.assign(task, { at, zone: 'ram' });
    return true;
  }

  offload(id) {
    const t = this.get(id);
    if (!t || this.outcome || t.zone !== 'ram' || id === this.active || this.count('stored') >= SIZE.stored) return false;
    if (id === this.next) this.next = null;
    Object.assign(t, { at: -1, zone: 'stored' });
    return true;
  }

  run(id) {
    const t = this.get(id);
    if (!t || this.outcome || t.zone !== 'ram' || id === this.active) return false;
    if (this.next === id) { this.next = null; return true; }
    if (this.energy < t.cost && !this.rest) return false;
    this.next = id;
    this.dispatch();
    return true;
  }

  dispatch() {
    if (this.active || !this.next || this.rest) return;
    const t = this.get(this.next);
    if (t.prep) return;
    this.next = null;
    if (this.energy < t.cost) { this.emit('tired', t); return; }
    this.energy -= Math.max(0, t.cost);
    this.active = t.id;
    this.emit('run', t);
  }

  pieces(id) {
    const t = this.get(id);
    if (!t || this.outcome || !parts[t.key] || t.part || t.zone !== 'ram' || id === this.active) return;
    return parts[t.key].map((name, i) => {
      const half = i ? Math.ceil : Math.floor;
      const total = half(t.total / 2);
      return { ...t, name, part: i + 1, size: half(t.size / 2), work: half(t.work / 2),
        at: t.at + i * Math.floor(t.size / 2), cost: half(t.cost / 2), total, left: total };
    });
  }

  split(id) {
    const pair = this.pieces(id);
    if (!pair) return false;
    pair[1].id = ++this.serial;
    this.tasks.splice(this.tasks.indexOf(this.get(id)), 1, ...pair);
    if (id !== this.next && this.energy >= pair[0].cost) this.run(id);
    return true;
  }

  // One optional timing bonus per whole job. The last 1.5s of base work
  // compresses to 1s while Focus is active. Rest cannot freeze a bonus.
  get canSync() {
    const t = this.get(this.active);
    return !!t && !this.outcome && !this.rest && !t.synced && t.left <= Math.min(30, t.total / 2);
  }

  sync() {
    if (!this.canSync) return false;
    const t = this.get(this.active);
    for (const other of this.tasks) if (other.group === t.group) other.synced = true;
    this.score += 50;
    this.energy = Math.min(100, this.energy + 4);
    this.emit('sync',t);
    return true;
  }

  takeBreak() {
    if (this.outcome || this.rest || this.energy === 100) return false;
    this.rest = 50;
    return true;
  }

  // Boosts may overlap, but never multiply the execution speed.
  get speedTicks() { return Math.max(this.focus, this.drinkBoost); }

  concentrate() {
    if (this.outcome || this.cooldown) return false;
    this.focus = 180;
    this.cooldown = 450;
    return true;
  }

  finish(task) {
    this.tasks.splice(this.tasks.indexOf(task), 1);
    this.active = null;
    this.energy = Math.min(100, this.energy - Math.min(0, task.cost));
    if (task.key === 'drink') this.drinkBoost = DRINK_BOOST;
    this.work += task.work;
    if (!this.tasks.some(t => t.group === task.group)) {
      this.done++;
      this.streak = this.time - this.lastDone <= 120 ? this.streak + 1 : 1;
      this.lastDone = this.time;
      this.bestStreak = Math.max(this.streak, this.bestStreak);
      this.score += 50 + Math.min(10, this.streak - 1) * 10 + Math.ceil((task.due - this.time) / 10);
      if (task.cost >= 0 && (!this.closest || this.closest.margin > task.due - this.time))
        this.closest = { name: catalog[task.key][0], margin: task.due - this.time };
    }
    this.score += 100 * task.work;
    this.emit('finish', task);
  }

  expire() {
    const groups = new Set();
    for (const t of this.tasks) {
      if (t.due > this.time) continue;
      if (t.id === this.active) this.active = null;
      if (t.id === this.next) this.next = null;
      if (t.cost < 0 || groups.has(t.group)) continue;
      this.streak = 0;
      this.missed++;
      this.emit('miss', t);
      groups.add(t.group);
    }
    this.tasks = this.tasks.filter(t => t.due > this.time);
    if (this.missed > (this.easy ? MAX_MISSES + 2 : MAX_MISSES)) this.outcome = 'deadlines';
  }

  arrive({ key, budget }) {
    const perk = catalog[key][3] < 0;
    if (perk && (this.focus || this.count('inbox') >= SIZE.inbox)) return;
    if (this.count('inbox') >= SIZE.inbox) {
      const optional = this.tasks.find(t => t.zone === 'inbox' && t.cost < 0);
      if (optional) this.tasks.splice(this.tasks.indexOf(optional), 1);
      else { this.outcome = 'overflow'; return; }
    }
    this.emit('arrival', this.add(key, budget));
  }

  step() {
    if (this.outcome) return;
    this.time++;
    const boosted = this.speedTicks > 0;
    if (this.drinkBoost) this.drinkBoost--;
    if (this.rest) {
      if (!--this.rest) {
        this.energy = Math.min(100, this.energy + 25);
        this.emit('rested');
      }
    } else if (this.active) {
      const t = this.get(this.active);
      // Half-ticks avoid rounding drift when a speed boost begins or ends mid-task.
      t.left -= boosted ? 3 : 2;
      if (t.left <= 0) this.finish(t);
    }
    if (this.focus) this.focus--;
    if (this.cooldown) this.cooldown--;
    if (this.streak && this.time - this.lastDone > 120) this.streak = 0;
    for (const t of this.tasks) if (t.zone === 'ram' && t.prep) t.prep--;
    // Finishing on the deadline counts. Resolve losses before new arrivals.
    if (this.tasks.some(t => t.due <= this.time)) this.expire();
    if (this.outcome) return;
    while (this.schedule[0]?.time === this.time) this.arrive(this.schedule.shift());
    if (this.time === DAY) {
      this.outcome = this.work >= GOAL ? 'clear' : 'work';
      if (this.outcome === 'clear') this.score += 500 + 100 * (MAX_MISSES - this.missed) + this.energy;
    }
    if (!this.outcome) this.dispatch();
  }
}
