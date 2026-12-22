import { icon } from './art.js';
import { DAY, GOAL, COLS, SLOTS, MAX_MISSES, SIZE, canPlace } from './game.js';
import { deadline, primary, runTicks, INTRO, toolsFor, usedSlots } from './board-state.js';

const seconds = ticks => Math.ceil(ticks / 10) + 's';
const two = n => String(n).padStart(2, '0');
const put = (el, value) => { if (el.textContent !== value) el.textContent = value; };
const disable = (el, value) => { if (el.disabled !== !!value) el.disabled = !!value; };
const signed = cost => cost < 0 ? '+' + -cost : '-' + cost;
const bar = (key, name, id) => `<header>${icon(key)}${name}<b id="${id}"></b></header>`;

function layout(mode) {
  const utilities = [
    ['store', 'folder', 'Offload', 'Restore from Storage with 2s extra prep (O)'],
    ['split', 'scissors', 'Fragment', 'Split without extra energy cost (X)'],
    ['focus', 'moon', 'Focus', '50% faster for 18s, 45s between uses (F)'],
    ['rest', 'tea', 'Rest', 'Pause work for 5s to restore up to 25 energy (R)']
  ];
  const tiles = Array.from({length:SLOTS}, (_,i) =>
    `<div data-cell="${i}" style="grid-area:${Math.floor(i/COLS)+1}/${i%COLS+1}"></div>`).join('');
  return `<div class="dusk"></div><div class="canvas">
    <header class="hud">
      <span class="brand">${icon('chip')} ${mode === 'daily' ? 'Daily' : mode === 'shared' ? 'Duel' : 'BrainOS'}</span>
      <span class="work">${icon('check')} Work <b id="work"></b></span>
      <span class="missed">Missed <b id="missed"></b></span>
      <span class="battery" aria-label="Energy">${icon('zap')}<span class="meter"><i id="fill"></i></span><b id="energy"></b></span>
      <span class="time">${icon('sand')}<b id="time"></b></span>
      <button class="key blue" data-do="pause" title="Pause (Esc)" aria-label="Pause">${icon('pause')}</button>
    </header>
    <div class="desk">
      <section class="window incoming" aria-label="Incoming">
        ${bar('arrow','Incoming','count')}
        <div id="inbox"></div>
        <div id="hint"></div>
      </section>
      <section class="window memory" aria-label="Working RAM">
        ${bar('ram','Working RAM','usage')}
        <div id="ram">${tiles}</div>
      </section>
    </div>
    <section class="window disk" id="storage" aria-label="Storage" hidden>
      ${bar('save','Storage','used')}
      <div id="stored"></div>
    </section>
    <section class="rack" aria-label="Task actions">
      <div class="detail">
        <div id="mood">${icon('charm')}</div>
        <div class="readout"><strong id="subject"></strong><div id="description"></div></div>
        <span id="points"></span>
      </div>
      <div id="tools" hidden>${utilities.map(([key,sprite,label,title]) =>
        `<button data-act="${key}" class="key" title="${title}">${icon(sprite)}<span>${label}</span>
          <small>${key === 'split' || key === 'rest' ? icon('zap') : ''}<span></span></small></button>`
      ).join('')}</div>
      <button data-act="run" class="key yellow" aria-keyshortcuts="Space">${icon('play')}<span>Execute</span><b hidden>${icon('zap')}<span></span></b></button>
    </section>
  </div>`;
}
export class Board {
  constructor(root, day, services) {
    this.root = root;
    this.day = day;
    this.selected = null;
    this.available = {};
    this.cards = new Map();
    this.play = services.play;
    this.openModal = services.openModal;
    this.end = services.end;
    this.notify = services.notify;
    this.tutorialEvent = services.tutorialEvent || (() => {});
    this.tutorialStep = services.tutorialStep || (() => -1);
    this.life = new AbortController();
    root.innerHTML = layout(services.mode);
    this.ui = Object.fromEntries([...root.querySelectorAll('[id]')].map(el => [el.id, el]));
    this.actions = Object.fromEntries([...root.querySelectorAll('[data-act]')].map(el => [el.dataset.act, el]));
    this.cells = [...root.querySelectorAll('[data-cell]')];
    this.sky = root.querySelector('.dusk');
    this.bind();
    this.render();
  }

  start() {
    if (this.tutorialStep() >= 0) return;
    if (this.started) return;
    this.started = true;
    this.resume();
  }

  // Wake only at simulation boundaries, never repaint the whole scene at 60 Hz.
  // CSS interpolates progress and the drag preview follows animation frames.
  resume() {
    if (!this.started || this.timer) return;
    this.last = performance.now();
    this.timer = setInterval(() => {
      const now = performance.now();
      const ticks = Math.floor((now - this.last) / 100);
      if (!ticks) return;
      if (ticks > 20) { this.openModal('pause'); return; }
      this.last += 100 * ticks;
      for (let i = 0; i < ticks; i++) this.day.step();
      if (this.day.outcome) { this.end(this.day); return; }
      this.render();
    }, 100);
  }

  pause() {
    this.cancelDrag();
    clearInterval(this.timer);
    this.timer = null;
  }

  destroy() {
    this.pause();
    this.life.abort();
  }

  effects() {
    const d = this.day;
    for (const {type, task} of d.events) {
      if (type === 'sync') this.notify('Perfect! +50 pts · +4 energy');
      if (type === 'finish') {
        if (task.key === 'drink') this.notify('Energy drink! Up to +25 energy · 1.5× speed for 15s');
        const card = this.cards.get(task.id);
        if (card && !document.body.classList.contains('still')) {
          const pop = document.createElement('strong');
          pop.className = 'reward';
          pop.style.gridArea = card.style.gridArea;
          pop.textContent = task.cost < 0 ? '+' + -task.cost : task.work ? '+' + task.work + ' work' : 'Done!';
          pop.onanimationend = () => pop.remove();
          this.ui.ram.append(pop);
        }
      }
      if (type === 'miss') this.notify(task.name + ' missed!');
      if (type === 'tired') this.notify('Low energy. Take a rest.');
      this.play(type === 'rested' ? 'rest' : type);
    }
    d.events.length = 0;
  }

  render() {
    const d = this.day, ui = this.ui;
    this.effects();
    if (d.get(this.selected)?.zone !== 'ram') this.selected = d.active ?? null;
    const selected = d.get(this.selected);
    this.available = toolsFor(d, selected);
    const shown = Object.keys(this.available).filter(key => this.available[key]);
    for (const key of Object.keys(this.available)) {
      const button = this.actions[key];
      if (button.hidden === this.available[key]) button.hidden = !this.available[key];
    }
    if (ui.storage.hidden === this.available.store) ui.storage.hidden = !this.available.store;
    if (ui.tools.hidden === !!shown.length) ui.tools.hidden = !shown.length;
    this.root.classList.toggle('with-storage', this.available.store);
    this.root.classList.toggle('with-tools', !!shown.length);
    this.root.classList.toggle('many-tools', shown.length >= 3);
    this.root.classList.toggle('has-selection', !!this.selected);
    const left = Math.ceil((DAY - d.time) / 10);
    put(ui.time, two(Math.floor(left/60)) + ':' + two(left%60));
    put(ui.work, d.work + '/' + GOAL);
    const allowedMisses = d.easy ? MAX_MISSES + 2 : MAX_MISSES;
    put(ui.missed, d.missed + '/' + allowedMisses);
    ui.missed.classList.toggle('warning', d.missed === allowedMisses);
    ui.time.classList.toggle('warning', left <= 20);
    const count = d.count('inbox');
    put(ui.count, count + '/' + SIZE.inbox);
    ui.count.classList.toggle('warning', count >= SIZE.inbox - 1);
    if (ui.inbox.dataset.count !== String(count)) ui.inbox.dataset.count = count;
    put(ui.hint, count ? 'Tap to load' : 'Inbox clear');
    put(ui.usage, usedSlots(d) + '/' + SLOTS);
    put(ui.used, d.count('stored') + '/' + SIZE.stored);
    put(ui.points, (d.streak > 1 ? d.streak + '× · ' : '') + d.score + ' pts');
    ui.points.hidden = !d.score;
    const light = d.time >= 1500 ? 'night' : d.time >= 1100 ? 'sunset' : 'day';
    if (this.sky.className !== 'dusk ' + light) this.sky.className = 'dusk ' + light;
    if (ui.energy.dataset.value !== String(d.energy)) {
      ui.energy.dataset.value = d.energy;
      put(ui.energy, String(d.energy));
      ui.energy.setAttribute('aria-label', d.energy + ' of 100 energy');
      ui.fill.style.transform = 'scaleX(' + d.energy/100 + ')';
      ui.energy.classList.toggle('warning', d.energy < 23);
      ui.fill.classList.toggle('low',d.energy < 23);
      const mood = d.energy < 23 ? 'tired' : 'charm';
      if (!ui.mood.firstElementChild.classList.contains(mood)) ui.mood.innerHTML = icon(mood);
    }
    for (const [id, card] of this.cards) {
      if (!d.get(id)) {
        if (this.drag?.id === id) this.cancelDrag();
        card.remove();
        this.cards.delete(id);
      }
    }
    for (const t of d.tasks) this.card(t);
    this.controls(d.get(this.selected));
  }

  card(t) {
    const d = this.day, zone = this.ui[t.zone];
    const ram = t.zone === 'ram', active = d.active === t.id, queued = d.next === t.id;
    const selected = this.selected === t.id;
    const bonus = active && d.canSync;
    const { fraction, urgency } = deadline(t, d.time);
    let node = this.cards.get(t.id);
    if (!node) {
      node = document.createElement('button');
      node.dataset.id = t.id;
      this.cards.set(t.id, node);
    }

    // A button survives selection, drag, clock ticks and queue changes.
    const signature = [t.zone, t.at, t.name].join('/');
    if (node.dataset.state !== signature) {
      node.dataset.state = signature;
      delete node.dataset.remaining;
      node.className = 'task size' + t.size;
      node.style.gridArea = ram ? `${Math.floor(t.at/COLS)+1} / ${t.at%COLS+1} / span 1 / span ${t.size}` : '';
      node.style.order = t.due;
      node.setAttribute('aria-label', t.name + ', ' + t.size + ' slots, ' +
        (t.cost < 0 ? 'optional, restores ' + -t.cost : 'costs ' + t.cost) + ' energy, ' + t.work + ' work' +
        (t.key === 'drink' ? ', 50% faster task execution for 15 seconds' : ''));
      node.setAttribute('aria-describedby', 'deadline-' + t.id + ' state-' + t.id);
      node.title = t.name + (t.key === 'drink' ? ' · +25 energy · 1.5× speed for 15s' : '') + ' · ' + (ram ? 'Tap twice to run' : t.zone === 'stored' ? 'Restore' : 'Load into RAM');
      node.innerHTML = `<span class="art-tile">${icon(t.icon)}</span>
        <span class="task-data"><span class="name">${t.name}</span>
          <span class="stats">
            ${!ram ? '<span>' + t.size + (t.size === 1 ? ' slot' : ' slots') + '</span>' : ''}
            <span class="amount">${icon('zap')}${signed(t.cost)}</span>
          </span>
        </span>
        <span class="job-state" id="state-${t.id}"></span>
        <span class="due-rail" aria-hidden="true"><i></i></span>
        <span class="track" aria-hidden="true"><i></i></span>
        <span class="sr" id="deadline-${t.id}"></span>`;
      if (node.parentNode !== zone) zone.append(node);
    }

    node.classList.toggle('sync', bonus);
    node.classList.toggle('active', active);
    node.classList.toggle('queued', queued);
    node.classList.toggle('selected', selected);
    node.classList.toggle('perk', t.cost < 0);
    node.classList.toggle('drink', t.key === 'drink');
    node.classList.toggle('expensive', !active && t.cost > d.energy);
    if (node.dataset.urgency !== urgency) node.dataset.urgency = urgency;
    if (node.getAttribute('aria-pressed') !== String(selected)) node.setAttribute('aria-pressed', String(selected));

    // Update the quiet deadline rail in 1% steps. Only the runner needs a fast fill.
    const percent = Math.ceil(100 * fraction);
    if (node.dataset.remaining !== String(percent)) {
      node.dataset.remaining = percent;
      node.querySelector('.due-rail i').style.transform = 'scaleX(' + percent/100 + ')';
    }
    put(node.querySelector('.sr'), seconds(t.due - d.time) + ' until deadline');
    const state = bonus ? 'Tap!' : active ? (d.rest ? 'Hold' : 'Run') :
      queued ? 'Next' : ram && t.prep ? 'Prep' : urgency === 'urgent' ? '!' : '';
    put(node.querySelector('.job-state'), state);
    if (active) node.querySelector('.track i').style.transform = 'scaleX(' + (1 - t.left/t.total) + ')';
  }

  controls(t) {
    const a = this.actions, d = this.day, ui = this.ui;
    const action = primary(d, t);
    disable(a.run, action.disabled);
    a.run.classList.toggle('bonus', action.label === 'Sync!');
    put(a.run.querySelector('span'), action.label);
    const badge = a.run.querySelector('b');
    const value = action.gain ?? (action.cost != null ? signed(action.cost) : '');
    badge.hidden = !value;
    badge.classList.toggle('gain', !!action.gain || action.cost < 0);
    badge.classList.toggle('short', !!t && t.cost > d.energy);
    badge.querySelector('.ico').classList.toggle('points', !!action.gain);
    put(badge.querySelector('span'), value);
    const active = !!t && t.id === d.active;
    if (!ui.tools.hidden) {
      const pair = d.pieces(t?.id);
      disable(a.store, !t || active || d.count('stored') >= SIZE.stored);
      disable(a.split, !pair);
      disable(a.focus, d.cooldown);
      disable(a.rest, d.energy === 100 || d.rest);
      put(a.store.querySelector('small span'), '2s reload');
      put(a.split.querySelector('small span'), pair ? pair.map(p => signed(p.cost)).join(' / ') : '');
      put(a.focus.querySelector('small span'), d.focus ? 'On ' + seconds(d.focus) :
        d.cooldown ? 'Wait ' + seconds(d.cooldown) : '18s / 45s CD');
      put(a.rest.querySelector('small span'), d.rest ? 'Wait ' + seconds(d.rest) : '+25 / 5s');
      a.focus.classList.toggle('boost', !!d.focus);
    }
    let subject = 'Choose a task', info = 'Tap to select. Tap again to run.';
    if (t) {
      const due = 'Due in ' + seconds(t.due - d.time);
      const state = active ? 'Running' : t.id === d.next ? 'Queued' : t.prep ? 'Preparing' :
        t.cost > d.energy ? 'Low energy' : t.key === 'drink' ? '+25 energy, 1.5× speed for 15s' : t.cost < 0 ? 'Optional' : t.work ? '+' + t.work + ' work' : '';
      subject = t.name;
      const ready = !active && !t.prep && t.cost <= d.energy;
      info = [due, state, ready ? seconds(runTicks(t, d.speedTicks)) + ' run' : ''].filter(Boolean).join(' · ');
    } else if (!d.count('ram')) {
      subject = d.count('inbox') ? 'Load a task' : d.count('stored') ? 'Restore a task' : 'All caught up';
      info = d.count('inbox') ? 'Tap Incoming to fill RAM.' : d.count('stored') ? 'Tap a stored card.' :
        d.schedule.length ? 'Next task in ' + seconds(d.schedule[0].time - d.time) : 'Enjoy the sunset!';
    }
    if (d.canSync && active) info = 'Tap the gold card for +50 pts';
    if (d.rest) info = 'Resting · +' + Math.min(25,100-d.energy) + ' energy in ' + seconds(d.rest);
    if (d.drinkBoost) info += ' · Drink boost: 1.5× / ' + seconds(d.drinkBoost);
    this.root.classList.toggle('drink-boost', !!d.drinkBoost);
    put(ui.subject, subject);
    put(ui.description, info);
  }

  choose(id, at) {
    const t = this.day.get(id);
    if (!t) return;
    const step = this.tutorialStep();
    if (step >= 0 && !(step === 0 && t.key === 'reply' || step === 2 && t.key === 'code')) return;
    if (id === this.day.active && this.day.sync()) { this.render(); return; }
    if (t.zone !== 'ram' || at !== undefined) {
      if (!this.day.place(id, at)) return this.reject(this.available.store ? 'No space. Offload a task.' : 'Make space in one row.');
      this.start();
      this.play('place');
      this.tutorialEvent('place',t);
    } else if (this.selected === id && id !== this.day.active) {
      if (t.cost > this.day.energy && !this.day.rest) return this.reject('Low energy. Choose Rest.');
      return this.action('run');
    } else this.play('tap');
    this.selected = id;
    this.render();
    this.tutorialEvent('select',t);
  }

  reject(text) { this.play('no'); this.notify(text); }

  action(key) {
    if (this.tutorialStep() >= 0 && key !== 'run') return;
    if (key !== 'run' && !this.available[key]) return;
    if (this.actions[key].disabled) return;
    const d = this.day;
    if (key === 'split') return this.openModal('split');
    if (key === 'store') d.offload(this.selected);
    if (key === 'run' && this.selected === d.active && d.sync()) return this.render();
    if (key === 'run') {
      const step = this.tutorialStep();
      if (step >= 0 && !(step === 1 && d.get(this.selected)?.key === 'reply' || step === 3 && d.get(this.selected)?.key === 'code')) return;
      const job = d.get(this.selected);
      if (d.run(this.selected)) this.tutorialEvent('run', job);
    }
    if (key === 'focus') d.concentrate();
    if (key === 'rest') d.takeBreak();
    this.start();
    if (key !== 'run') this.play(key === 'store' ? 'place' : key);
    else if (!d.events.length) this.play('tap');
    this.render();
  }

  confirmSplit() {
    if (!this.available.split) return;
    this.day.split(this.selected);
    this.start();
    this.play('split');
    this.render();
  }

  key(event) {
    const key = event.key.toLowerCase();
    if (key === 'escape' || key === 'p') {
      // Otherwise Chrome also sends a native cancel to the newly opened dialog.
      event.preventDefault();
      return this.openModal('pause');
    }
    if (key === 's' && this.day.sync()) return this.render();
    const action = { ' ':'run', o:'store', x:'split', f:'focus', r:'rest' }[key];
    if (action) {
      event.preventDefault();
      this.action(action);
    } else if (/^[1-7]$/.test(key)) {
      const tasks = this.day.tasks.filter(t => t.zone === 'inbox').sort((a,b) => a.due-b.due);
      if (tasks[key-1]) this.choose(tasks[key-1].id);
    }
  }

  bind() {
    const listen = (name, callback) => this.root.addEventListener(name, callback, {signal:this.life.signal});
    listen('click', e => {
      const btn = e.target.closest('button');
      if (!btn || (this.suppress && e.detail)) return;
      if (btn.dataset.id) this.choose(+btn.dataset.id);
      if (btn.dataset.act) this.action(btn.dataset.act);
    });
    listen('pointerdown', e => {
      this.suppress = false;
      const card = e.target.closest('.task');
      if (!card || !e.isPrimary || e.button !== 0) return;
      const id = +card.dataset.id;
      if (this.day.active === id) return;
      card.setPointerCapture(e.pointerId);
      this.drag = { id, card, pointer:e.pointerId, touch:e.pointerType === 'touch', startedAt:e.timeStamp, startX:e.clientX, startY:e.clientY };
    });
    listen('pointermove', e => {
      const g = this.drag;
      if (!g || g.pointer !== e.pointerId) return;
      g.x = e.clientX; g.y = e.clientY;
      if (!g.ghost && Math.hypot(g.x-g.startX,g.y-g.startY) < 7) return;
      if (!g.ghost) {
        g.ghost = document.createElement('div');
        g.ghost.className = 'ghost';
        g.ghost.textContent = this.day.get(g.id).name;
        this.root.append(g.ghost);
        g.rect = this.ui.ram.getBoundingClientRect();
        if (this.day.time >= INTRO && this.day.get(g.id).zone === 'ram') {
          const drop = this.available.store ? this.ui.storage : this.root.querySelector('.rack');
          g.storage = drop.getBoundingClientRect();
          if (!this.available.store) this.root.classList.add('drag-store');
        }
        g.card.classList.add('dragging');
      }
      g.frame ||= requestAnimationFrame(() => {
        g.frame = null;
        g.ghost.style.transform = `translate3d(${g.x}px,${g.y}px,0)`;
        this.target(g.x,g.y);
      });
    });
    listen('pointerup', e => {
      const g = this.drag;
      if (!g || g.pointer !== e.pointerId) return;
      if (g.ghost) {
        this.suppress = true;
        const dx = g.startX - e.clientX, dy = Math.abs(g.startY - e.clientY);
        // A quick horizontal flick is distinct from a deliberate grid drag.
        const swipe = g.touch && this.day.time >= INTRO && this.day.get(g.id).zone === 'ram' &&
          e.timeStamp - g.startedAt < 280 && dx > 55 && dx > 3 * dy;
        const at = swipe ? 'store' : this.target(e.clientX,e.clientY);
        if (at === 'store') {
          if (this.day.offload(g.id)) {
            this.start();
            this.play('place');
            this.render();
          } else this.reject('Storage full');
        } else if (at !== undefined) this.choose(g.id,at);
      }
      this.cancelDrag();
    });
    window.addEventListener('resize', () => this.cancelDrag(), {signal:this.life.signal});
    listen('pointercancel', () => this.cancelDrag());
    listen('lostpointercapture', () => this.cancelDrag());
  }

  target(x,y) {
    const {rect:r,storage,id} = this.drag;
    const t = this.day.get(id);
    const storing = storage && t.zone === 'ram' && x >= storage.left && x <= storage.right &&
      y >= storage.top && y <= storage.bottom;
    this.ui.stored.classList.toggle('drop', !!storing);
    const col = Math.floor((x-r.left) / r.width * COLS);
    const row = Math.floor((y-r.top) / r.height * (SLOTS/COLS));
    const inside = col >= 0 && col < COLS && row >= 0 && row < SLOTS/COLS;
    const at = inside ? row*COLS + Math.max(0, Math.min(COLS-t.size, col - Math.floor((t.size-1)/2))) : undefined;
    const valid = canPlace(this.day.tasks, at, t.size, id);
    this.cells.forEach((cell,i) => {
      const mark = i >= at && i < at + t.size ? valid ? 'valid' : 'invalid' : '';
      if (cell.className !== mark) cell.className = mark;
    });
    return storing ? 'store' : at;
  }

  cancelDrag() {
    if (!this.drag) return;
    const {frame,ghost,card} = this.drag;
    this.drag = null;
    cancelAnimationFrame(frame);
    ghost?.remove();
    this.root.classList.remove('drag-store');
    this.ui.stored.classList.remove('drop');
    card.classList.remove('dragging');
    for (const cell of this.cells) if (cell.className) cell.className = '';
  }
}
