import { icon } from './art.js';
import { DAY, SLOTS, COLS, canPlace, clock } from './game.js';

const seconds = ticks => Math.ceil(ticks / 10) + 's';
const two = n => String(n).padStart(2, '0');
const put = (el, value) => { if (el.textContent !== value) el.textContent = value; };
const bar = (key, name, id) =>
  `<header>${icon(key)} ${name}${id ? '<b id="' + id + '"></b>' : ''}</header>`;

function layout(mode) {
  const actions = [
    ['run', 'play', 'Execute', 'yellow', 'Run or queue the selected task (Space)'],
    ['store', 'folder', 'Offload', 'blue', 'Move to storage (O)'],
    ['split', 'scissors', 'Fragment', 'lilac', 'Divide into smaller parts (X)'],
    ['focus', 'moon', 'Focus', 'pink', '50% faster for 18 seconds (F)'],
    ['rest', 'tea', 'Rest', 'mint', 'Pause work for 5 seconds to gain 25 energy (R)']
  ];
  const tiles = Array.from({length:SLOTS}, (_,i) =>
    `<div data-cell="${i}" style="grid-area:${Math.floor(i/COLS)+1}/${i%COLS+1}"></div>`).join('');
  return `<div class="dusk"></div><div class="canvas">
  <header class="hud">
    <span class="brand">${icon('chip')} ${mode === 'daily' ? 'Daily' : mode === 'shared' ? 'Duel' : 'BrainOS'}</span>
    <span>${icon('check')} Work <b id="work"></b></span>
    <span>! Missed <b id="missed"></b></span>
    <span>${icon('sand')}<b id="time"></b><em>left</em></span>
    <span class="clock">${icon('sun')}<b id="clock"></b></span>
    <button class="key blue" data-do="pause" title="Pause (Esc)" aria-label="Pause">${icon('pause')}</button>
  </header>
  <div class="desk">
    <section class="window incoming">
      ${bar('arrow','Incoming','count')}
      <div id="inbox"></div>
      <div id="hint">Tap or drag into RAM</div>
    </section>
    <section class="window memory">
      ${bar('ram','Working RAM','usage')}
      <div id="ram">${tiles}</div>
    </section>
    <section class="window power">
      ${bar('zap','Energy')}
      <div class="battery"><div id="mood">${icon('charm')}</div><b id="energy"></b></div>
      <div class="meter"><div id="fill"></div></div>
    </section>
    <section class="window disk">
      ${bar('save','Storage','used')}
      <div id="stored"></div>
    </section>
  </div>
  <div class="rack">
    <div class="detail"><span id="description"></span><span id="points"></span></div>
    <footer>${actions.map(([key,sprite,name,color,title]) =>
      `<button data-act="${key}" class="key ${color}" title="${title}">${icon(sprite)}<span>${name}</span>${key === 'run' ? icon('zap') : ''}<b></b></button>`
    ).join('')}</footer>
  </div>
  </div>`;
}

export class Board {
  constructor(root, day, services) {
    this.root = root;
    this.day = day;
    this.selected = 2;
    this.cards = new Map();
    this.play = services.play;
    this.openModal = services.openModal;
    this.end = services.end;
    this.notify = services.notify;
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
    if (!d.get(this.selected) || d.get(this.selected).zone !== 'ram') {
      this.selected = d.tasks.filter(t => t.zone === 'ram' && t.id !== d.active && t.cost >= 0)
        .sort((a,b) => a.due - b.due)[0]?.id ?? d.active ?? d.tasks.find(t => t.zone === 'ram')?.id;
    }
    const left = Math.ceil((DAY - d.time) / 10);
    put(ui.time, two(Math.floor(left/60)) + ':' + two(left%60));
    put(ui.clock, clock(d.time));
    put(ui.work, d.work + '/10');
    put(ui.missed, d.missed + '/2');
    ui.missed.classList.toggle('warning', d.missed === 2);
    ui.time.classList.toggle('warning', left <= 20);
    const count = d.count('inbox');
    put(ui.count, count + '/7');
    ui.count.classList.toggle('warning', count >= 6);
    if (ui.inbox.dataset.count !== String(count)) ui.inbox.dataset.count = count;
    put(ui.hint, count ? 'Tap or drag into RAM' : 'Inbox clear!');
    put(ui.usage, d.tasks.reduce((s,t) => s + (t.zone === 'ram' ? t.size : 0),0) + '/24');
    put(ui.used, d.count('stored') + '/4');
    put(ui.points, (d.streak > 1 ? d.streak + '× · ' : '') + d.score + ' pts');
    const light = d.time >= 1500 ? 'night' : d.time >= 1100 ? 'sunset' : 'day';
    if (this.sky.className !== 'dusk ' + light) {
      this.sky.className = 'dusk ' + light;
      this.root.querySelector('.clock svg').outerHTML = icon(light === 'night' ? 'night' : 'sun');
    }
    if (ui.energy.dataset.value !== String(d.energy)) {
      ui.energy.dataset.value = d.energy;
      put(ui.energy, d.energy + '/100');
      ui.fill.style.transform = 'scaleX(' + d.energy/100 + ')';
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
    let node = this.cards.get(t.id);
    if (!node) {
      node = document.createElement('button');
      node.dataset.id = t.id;
      this.cards.set(t.id, node);
    }
    const active = d.active === t.id, queued = d.next === t.id;
    const urgent = t.due - d.time <= 100 && t.cost >= 0;
    const bonus = active && d.canSync;
    const signature = [t.zone, t.at, t.name, active, queued, urgent, bonus, !!t.prep, this.selected === t.id].join('/');
    if (node.dataset.state !== signature) {
      node.dataset.state = signature;
      const ram = t.zone === 'ram';
      node.className = ['task', bonus ? 'sync' : '', t.icon, 'size' + t.size, active ? 'active' : '',
        queued ? 'queued' : t.prep ? 'preparing' : '', urgent ? 'urgent' : '', this.selected === t.id ? 'selected' : ''].join(' ');
      node.style.gridArea = ram ? `${Math.floor(t.at/COLS)+1} / ${t.at%COLS+1} / span 1 / span ${t.size}` : '';
      node.style.order = t.due;
      const effect = t.cost < 0 ? 'optional, restores ' + -t.cost : 'costs ' + t.cost;
      node.setAttribute('aria-label', t.name + ', ' + t.size + ' RAM, ' + effect + ' energy, ' + t.work + ' work');
      node.setAttribute('aria-describedby', 'deadline-' + t.id + ' state-' + t.id);
      node.setAttribute('aria-pressed', String(this.selected === t.id));
      node.title = t.name + ' · ' + (t.cost < 0 ? 'Optional · +' + -t.cost + ' energy' : t.work + ' work') + ' · ' + t.total/20 + 's';
      const info = t.cost < 0 ? icon('zap') + '+' + -t.cost : ram ? icon('zap') + t.cost : t.size + ' RAM';
      node.innerHTML = `${icon(t.icon)}<span class="task-data">
        <span class="name">${t.name}</span>
        <span class="stats"><span>${info}</span><span class="deadline" id="deadline-${t.id}">${icon('time')}<b></b></span></span>
        </span><span class="job-state" id="state-${t.id}"></span><span class="track"><i></i></span>`;
      if (node.parentNode !== zone) zone.append(node);
    }
    put(node.querySelector('.deadline b'), seconds(t.due - d.time));
    const state = bonus ? 'Tap!' : active ? (d.rest ? 'Hold' : 'Run') : queued ? 'Next' : t.zone === 'ram' && t.prep ? seconds(t.prep) : '';
    put(node.querySelector('.job-state'), state);
    if (active) node.querySelector('.track i').style.transform = 'scaleX(' + (1 - t.left/t.total) + ')';
  }

  controls(t) {
    const a = this.actions, d = this.day;
    const active = !!t && t.id === d.active;
    const queued = !!t && t.id === d.next;
    const tired = !!t && t.cost > d.energy && !d.rest && !active;
    const bonus = active && d.canSync;
    const disable = (el, disabled) => { if (el.disabled !== disabled) el.disabled = disabled; };
    disable(a.run, !t || (active && !bonus) || tired);
    a.run.classList.toggle('bonus', bonus);
    put(a.run.querySelector('span'), bonus ? 'Sync!' : active ? 'Running' : queued ? 'Unqueue' : d.active || d.rest || t?.prep ? 'Queue' : 'Execute');
    put(a.run.querySelector('b'), t && !queued && !active ? (t.cost < 0 ? '+' + -t.cost : String(t.cost)) : '');
    a.run.classList.toggle('no-cost', !t || active || queued);
    disable(a.store, !t || active || d.count('stored') >= 4);
    disable(a.split, !d.pieces(t?.id));
    disable(a.focus, !!d.cooldown);
    a.focus.classList.toggle('boost', !!d.focus);
    put(a.focus.querySelector('b'), seconds(d.focus || d.cooldown || 180));
    disable(a.rest, d.energy === 100 || !!d.rest);
    put(a.rest.querySelector('b'), d.rest ? seconds(d.rest) : '+25');
    let info = 'Tap a task to load it into RAM';
    if (t) {
      const boosted = Math.min(Math.ceil(t.left / 3), d.focus);
      const eta = seconds(boosted + Math.max(0, Math.ceil((t.left - 3 * boosted) / 2)));
      const value = t.cost < 0 ? 'Optional' : t.work + ' work';
      const state = active ? 'Running' : tired ? 'Need energy' : t.prep ? 'Prep ' + seconds(t.prep) : queued ? 'Up next' : value;
      info = t.name + ' · ' + state + ' · ' + eta;
    } else if (!d.count('inbox')) {
      info = d.count('stored') ? 'Tap storage to restore a task' : d.schedule.length ?
        'Next task in ' + seconds(d.schedule[0].time - d.time) : 'All done! Enjoy the sunset.';
    }
    if (!this.started && t) info = t.name + " · Execute to start";
    if (active && !t.synced && !d.canSync && d.done < 2) info = 'Tap the running card when it glows!';
    if (d.canSync) info = 'Tap the gold task! +50 pts';
    if (d.rest) info = 'Resting · +' + Math.min(25,100-d.energy) + ' energy in ' + seconds(d.rest);
    put(this.ui.description, info);
  }

  choose(id, at) {
    const t = this.day.get(id);
    if (!t) return;
    if (id === this.day.active && this.day.sync()) { this.render(); return; }
    if (t.zone !== 'ram' || at !== undefined) {
      if (!this.day.place(id, at)) return this.reject('No room. Clear a row or offload.');
      this.start();
      this.play('place');
    } else this.play('tap');
    this.selected = id;
    this.render();
  }

  reject(text) { this.play('no'); this.notify(text); }

  action(key) {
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
      this.drag = { id, card, pointer:e.pointerId, startX:e.clientX, startY:e.clientY };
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
        g.storage = this.ui.stored.parentElement.getBoundingClientRect();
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
        const at = this.target(e.clientX,e.clientY);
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
    const storing = t.zone === 'ram' && x >= storage.left && x <= storage.right &&
      y >= storage.top && y <= storage.bottom;
    this.ui.stored.classList.toggle('drop', storing);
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
    this.ui.stored.classList.remove('drop');
    card.classList.remove('dragging');
    for (const cell of this.cells) if (cell.className) cell.className = '';
  }
}
