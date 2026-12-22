import { icon, sceneArt } from './art.js';
import { DAY, GOAL, COLS, SLOTS, MAX_MISSES, SIZE, canPlace } from './game.js';
import { coachFor, deadline, primary, runTicks, INTRO, toolsFor, usedSlots } from './board-state.js';

const seconds = ticks => Math.ceil(ticks / 10) + 's';
const two = n => String(n).padStart(2, '0');
const put = (el, value) => { if (el.textContent !== value) el.textContent = value; };
const disable = (el, value) => { if (el.disabled !== !!value) el.disabled = !!value; };
const signed = cost => cost < 0 ? '+' + -cost : '-' + cost;
const bar = (key, name, id) => `<header>${icon(key)}<span>${name}</span><b id="${id}"></b></header>`;

function layout(mode) {
  const utilities = [
    ['store', 'folder', 'Offload', 'Restore from Storage with 2s extra prep (O)'],
    ['split', 'scissors', 'Fragment', 'Split without extra energy cost (X)'],
    ['focus', 'moon', 'Focus', '50% faster for 18s, 45s between uses (F)'],
    ['rest', 'tea', 'Rest', 'Pause work for 5s to restore up to 25 energy (R)']
  ];
  const tiles = Array.from({length:SLOTS}, (_,i) =>
    `<div data-cell="${i}" style="grid-area:${Math.floor(i/COLS)+1}/${i%COLS+1}"></div>`).join('');
  return `${sceneArt('room')}<div class="dusk"></div><div class="canvas">
    <header class="hud">
      <span class="brand">${icon('chip')}<span>${mode === 'daily' ? 'Daily' : mode === 'shared' ? 'Duel' : 'BrainOS'}</span></span>
      <span class="hud-stat work">${icon('check')}<span>Work</span> <b id="work"></b></span>
      <span class="hud-stat missed"><span>Missed</span> <b id="missed"></b></span>
      <span class="battery" aria-label="Energy">${icon('zap')}<span class="meter"><i id="fill"></i></span><b id="energy"></b></span>
      <span class="hud-time">${icon('sand')}<b id="time"></b><em id="ready">Ready</em></span>
      <button type="button" class="key ghost-btn" data-do="pause" title="Pause (Esc)" aria-label="Pause">${icon('pause')}</button>
    </header>
    <aside class="coach" id="coach" aria-live="polite" hidden>
      <span class="coach-badge" id="coach-step"></span>
      <span class="coach-text" id="coach-text"></span>
      <button type="button" class="coach-skip" data-act="skipCoach" id="coach-skip">Skip</button>
    </aside>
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
        `<button type="button" data-act="${key}" class="key util" title="${title}">${icon(sprite)}<span>${label}</span>
          <small>${key === 'split' || key === 'rest' ? icon('zap') : ''}<span></span></small></button>`
      ).join('')}</div>
      <button type="button" data-act="run" class="key primary-cta" aria-keyshortcuts="Space">${icon('play')}<span>Execute</span><b hidden>${icon('zap')}<span></span></b></button>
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
    this.finishTutorial = services.finishTutorial;
    this.guide = {
      enabled: !!services.tutorial,
      dismissed: false,
      loaded: false,
      ran: false,
      synced: false,
      finished: false,
    };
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
    if (this.started) return;
    this.started = true;
    this.resume();
  }

  resume() {
    if (!this.started || this.timer) return;
    this.last = performance.now();
    this.timer = setInterval(() => {
      const now = performance.now();
      const ticks = Math.floor((now - this.last) / 100);
      if (!ticks) return;
      if (ticks > 20) { this.openModal?.('pause'); return; }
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

  enableGuide() {
    Object.assign(this.guide, { enabled: true, dismissed: false, loaded: false, ran: false, synced: false, finished: false });
    this.render();
  }

  dismissGuide() {
    if (!this.guide.enabled || this.guide.dismissed) return;
    this.guide.dismissed = true;
    this.finishTutorial?.();
    this.render();
  }

  effects() {
    const d = this.day;
    for (const {type, task} of d.events) {
      if (type === 'sync') {
        this.guide.synced = true;
        this.notify('Perfect! +50 pts · +4 energy');
      }
      if (type === 'run') this.guide.ran = true;
      if (type === 'finish') {
        this.guide.finished = true;
        const card = this.cards.get(task.id);
        if (card && !document.body.classList.contains('still')) {
          const pop = document.createElement('strong');
          pop.className = 'reward';
          pop.style.gridArea = card.style.gridArea;
          pop.textContent = task.cost < 0 ? '+' + -task.cost + ' energy' : task.work ? '+' + task.work + ' work' : 'Done';
          pop.onanimationend = () => pop.remove();
          this.ui.ram.append(pop);
        }
      }
      if (type === 'miss') this.notify(task.name + ' missed');
      if (type === 'tired') this.notify('Low energy — take a Rest');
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
    if (ui.ready.hidden !== !!this.started) ui.ready.hidden = !!this.started;

    const left = Math.ceil((DAY - d.time) / 10);
    put(ui.time, two(Math.floor(left/60)) + ':' + two(left%60));
    put(ui.work, d.work + '/' + GOAL);
    put(ui.missed, d.missed + '/' + MAX_MISSES);
    ui.missed.classList.toggle('warning', d.missed === MAX_MISSES);
    ui.time.classList.toggle('warning', left <= 20);
    const count = d.count('inbox');
    put(ui.count, count + '/' + SIZE.inbox);
    ui.count.classList.toggle('warning', count >= SIZE.inbox - 1);
    if (ui.inbox.dataset.count !== String(count)) ui.inbox.dataset.count = count;
    put(ui.hint, count ? 'Tap or drag into RAM' : 'All caught up');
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
      ui.fill.classList.toggle('low', d.energy < 23);
      const mood = d.energy < 23 ? 'tired' : 'charm';
      if (!ui.mood.firstElementChild?.classList.contains(mood)) ui.mood.innerHTML = icon(mood);
    }

    // Quiet single-step tutorial coach.
    const step = coachFor(d, {
      ...this.guide,
      started: !!this.started,
      selected: !!this.selected && this.selected !== d.active,
    });
    if (step) {
      ui.coach.hidden = false;
      put(ui.coachStep, step.step + '/' + step.total);
      put(ui.coachText, step.text);
      put(ui.coachSkip, step.action);
      this.root.dataset.coach = step.target;
    } else {
      ui.coach.hidden = true;
      delete this.root.dataset.coach;
      if (this.guide.enabled && !this.guide.dismissed) {
        this.guide.dismissed = true;
        this.finishTutorial?.();
      }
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
      node.type = 'button';
      node.dataset.id = t.id;
      this.cards.set(t.id, node);
    }

    const signature = [t.zone, t.at, t.name, t.work].join('/');
    if (node.dataset.state !== signature) {
      node.dataset.state = signature;
      delete node.dataset.remaining;
      node.className = 'task size' + t.size + (t.work ? ' has-work' : '');
      node.style.gridArea = ram ? `${Math.floor(t.at/COLS)+1} / ${t.at%COLS+1} / span 1 / span ${t.size}` : '';
      node.style.order = t.due;
      node.setAttribute('aria-label', t.name + ', ' + t.size + ' slots, ' +
        (t.cost < 0 ? 'optional, restores ' + -t.cost : 'costs ' + t.cost) + ' energy, ' + t.work + ' work');
      node.setAttribute('aria-describedby', 'deadline-' + t.id + ' state-' + t.id);
      node.title = t.name + ' · ' + (ram ? 'Tap twice to run' : t.zone === 'stored' ? 'Restore to RAM' : 'Load into RAM');
      const workTag = t.work ? `<span class="work-tag">+${t.work}w</span>` : '';
      node.innerHTML = `<span class="art-tile">${icon(t.icon)}</span>
        <span class="task-data"><span class="name">${t.name}</span>
          <span class="stats">
            ${!ram ? '<span>' + t.size + (t.size === 1 ? ' slot' : ' slots') + '</span>' : ''}
            ${workTag}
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
    node.classList.toggle('expensive', !active && t.cost > d.energy);
    if (node.dataset.urgency !== urgency) node.dataset.urgency = urgency;
    if (node.getAttribute('aria-pressed') !== String(selected)) node.setAttribute('aria-pressed', String(selected));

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

    let subject = 'Choose a task';
    let info = this.started
      ? 'Tap a RAM card to inspect, or Incoming to load.'
      : 'Clock is paused — take your time to look around.';
    if (t) {
      const due = 'Due in ' + seconds(t.due - d.time);
      const state = active ? 'Running' : t.id === d.next ? 'Queued' : t.prep ? 'Preparing' :
        t.cost > d.energy ? 'Low energy' : t.cost < 0 ? 'Optional perk' : t.work ? '+' + t.work + ' work' : 'Chore';
      subject = t.name;
      const ready = !active && !t.prep && t.cost <= d.energy;
      info = [due, state, ready ? seconds(runTicks(t, d.focus)) + ' run' : ''].filter(Boolean).join(' · ');
    } else if (!d.count('ram')) {
      subject = d.count('inbox') ? 'Load a task' : d.count('stored') ? 'Restore a task' : 'All caught up';
      info = d.count('inbox') ? 'Tap an Incoming card to place it in RAM.' : d.count('stored') ? 'Tap a stored card.' :
        d.schedule.length ? 'Next task in ' + seconds(d.schedule[0].time - d.time) : 'Smooth sailing until 8 PM';
    }
    if (d.canSync && active) info = 'Gold window — tap the card for +50 pts & +4 energy';
    if (d.rest) info = 'Resting · +' + Math.min(25, 100 - d.energy) + ' energy in ' + seconds(d.rest);
    put(ui.subject, subject);
    put(ui.description, info);
  }

  choose(id, at) {
    const t = this.day.get(id);
    if (!t) return;
    if (id === this.day.active && this.day.sync()) { this.render(); return; }
    if (t.zone !== 'ram' || at !== undefined) {
      const wasOutside = t.zone !== 'ram';
      if (!this.day.place(id, at)) return this.reject(this.available.store ? 'No space — offload a task first' : 'Needs open cells in one row');
      if (wasOutside) this.guide.loaded = true;
      this.start();
      this.play('place');
    } else if (this.selected === id && id !== this.day.active) {
      if (t.cost > this.day.energy && !this.day.rest) return this.reject('Low energy — choose Rest');
      return this.action('run');
    } else this.play('tap');
    this.selected = id;
    this.render();
  }

  reject(text) { this.play('no'); this.notify(text); }

  action(key) {
    if (key === 'skipCoach') return this.dismissGuide();
    if (key !== 'run' && !this.available[key]) return;
    if (this.actions[key].disabled) return;
    const d = this.day;
    if (key === 'split') return this.openModal('split');
    if (key === 'store') d.offload(this.selected);
    if (key === 'run' && this.selected === d.active && d.sync()) return this.render();
    if (key === 'run') d.run(this.selected);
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
