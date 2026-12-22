import { icon, mascotSvg, sceneArt, tutorialDiagram } from './art.js';
import { Day } from './game.js';
import { sound, music, unlock } from './sound.js';
import { Board } from './board.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#modal');
const toast = document.querySelector('#toast');
let board, modal = '', mode = '', seed, toastTimer, lastRecord, quote = 0, helpStep = 0;
const profile = {
  sound:true, music:false, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  best:0, games:0, wins:0, combo:0, tutorialDone:false
};
try { Object.assign(profile, JSON.parse(localStorage.getItem('ramfull-v1'))); } catch { /* Private browsing */ }

function save() {
  try { localStorage.setItem('ramfull-v1', JSON.stringify(profile)); } catch { /* Session only */ }
  document.body.classList.toggle('still', !profile.motion);
}

const play = key => { if (profile.sound) sound(key); };
const button = (action,label,style = '',attrs = '') =>
  `<button type="button" class="${style}" data-do="${action}" ${attrs}>${label}</button>`;
const tool = (action,key,label,style = '') =>
  button(action, icon(key), 'tool ' + style, `title="${label}" aria-label="${label}"`);
const full = () => document.fullscreenEnabled ? tool('full','expand','Toggle fullscreen','key ghost-btn') : '';
const audioButton = () => tool('sound',profile.sound ? 'sound' : 'mute',profile.sound ? 'Mute sound' : 'Enable sound');
const today = () => Number(new Date().toISOString().slice(0,10).replaceAll('-',''));
const dailyBest = () => profile.date === today() ? profile.daily : 0;
let shareSeed = new URLSearchParams(location.search).get('day');
const shared = /^\d{1,10}$/.test(shareSeed) && Number(shareSeed) < 2 ** 32;

const tutorialSlides = [
  {
    title: '1. Load into RAM',
    body: 'Tap any card in <b>Incoming</b> (or drag it onto open row slots). The thin bar underneath shows how much time is left before its deadline.'
  },
  {
    title: '2. Run & queue tasks',
    body: 'Tap a card in RAM to inspect it, then tap again — or press <b>Execute</b>. While one runs, you can queue one more card behind it.'
  },
  {
    title: '3. Sync for bonus energy',
    body: 'Near the end of a task, the running card turns <b>gold</b>. Tap it (or press <b>S</b>) for <b>+50 pts</b> and <b>+4 energy</b>.'
  },
  {
    title: '4. Win the day',
    body: 'Finish <b>10 Work</b> (+1w / +2w cards) before 8 PM. Keep <b>Missed</b> under 3. Chai and Reels are optional energy boosts.'
  }
];

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = !message;
  if (message) toastTimer = setTimeout(() => toast.hidden = true, 2200);
}

function topbar(night = false) {
  return `<header class="system">
    <span class="sys-brand">${icon('chip')}<span>BrainOS</span></span>
    <div class="system-tools">
      ${button('records',icon('cup') + '<span class="lbl">Best </span>' + profile.best, 'sys-btn best', 'aria-label="View records"')}
      ${!night ? button('daily',icon('calendar') + '<span>Daily</span>', 'sys-btn daily') : ''}
      ${audioButton()}
      <span class="sysclock">${icon(night ? 'night' : 'sun')}<span>${night ? '8:00 PM' : '8:00 AM'}</span></span>
    </div>
  </header>`;
}

function menu() {
  closeModal();
  board?.destroy();
  board = null;
  music(false);
  notify('');
  app.className = 'menu';
  app.innerHTML = `${sceneArt('morning')}<div class="canvas">
    ${topbar()}
    <div class="scene">
      <div class="twinkles" aria-hidden="true"><i></i><i></i><i></i></div>
      <section class="window launcher">
        <header>${icon('brain')}<span>BrainOS.exe</span><aside>${full()}${tool('settings','gear','Settings','key ghost-btn')}</aside></header>
        <div class="launch-content">
          <h1 aria-label="RAM FULL">${icon('logo')}</h1>
          <p class="tagline">Pack tasks into 24 slots, finish <b>10 Work</b> by 8 PM, and avoid 3 misses.</p>
          <div class="launch-actions">
            ${button('start', icon('play') + 'Start day', 'key primary-cta launch')}
            <div class="launch-links">
              ${button('help', icon('book') + 'How to play', 'key soft-btn')}
              ${button('tutorialRun', icon('compass') + 'Guided run', 'key soft-btn')}
            </div>
          </div>
        </div>
      </section>
      <button type="button" class="mascot" data-do="quote" aria-label="Say hi to Bit">${mascotSvg('charm')}<span class="mascot-label">Bit · tap me</span></button>
    </div>
  </div>`;
  if (shared && !mode) openModal('shared');
}

function begin(type, forceTutorial = false) {
  closeModal();
  board?.destroy();
  notify('');
  const runType = type === 'tutorial' ? 'classic' : type;
  if (runType !== 'retry') {
    mode = runType;
    seed = runType === 'daily' ? today() : runType === 'shared' ? Number(shareSeed) : crypto.getRandomValues(new Uint32Array(1))[0];
  }
  const day = new Day(seed);
  app.className = 'game';
  board = new Board(app, day, {
    play, notify, openModal, end, mode,
    tutorial: forceTutorial || !profile.tutorialDone,
    finishTutorial: () => { profile.tutorialDone = true; save(); }
  });
  music(profile.sound && profile.music);
  play('start');
}

function end(day) {
  board.destroy();
  board = null;
  music(false);
  notify('');
  const won = day.outcome === 'clear';
  const daily = mode === 'daily';
  lastRecord = day.score > (daily ? dailyBest() : profile.best);
  profile.best = Math.max(day.score, profile.best);
  profile.combo = Math.max(day.bestStreak, profile.combo);
  profile.games++;
  if (won) profile.wins++;
  if (daily) {
    profile.daily = Math.max(day.score, profile.date === seed ? profile.daily : 0);
    profile.date = seed;
  }
  save();
  play(won ? 'clear' : 'lose');
  const loss = {
    deadlines: 'Three misses — try tackling the shortest deadline bars first.',
    overflow: 'Inbox full — tap incoming cards to load them into RAM.',
    work: 'Short on work — prioritize +1w and +2w projects.'
  };
  const row = (sprite,text,value,ok) =>
    `<div class="result ${ok ? 'ok' : 'bad'}">${icon(sprite)}<span>${text}</span><b>${value}</b>${icon(ok ? 'check' : 'close')}</div>`;
  app.className = 'summary';
  app.innerHTML = `${sceneArt('night')}<div class="canvas">
    ${topbar(true)}
    <div class="scene summary-scene">
      <div class="summary-mascot" aria-hidden="true">${mascotSvg(won ? 'happy' : 'charm')}</div>
      <section class="window report">
        <header>${icon('save')}<span>${daily ? 'Daily' : 'Day'} summary</span><aside>${tool('menu','close','Main menu','key ghost-btn')}</aside></header>
        <div class="report-content">
          <h1 aria-label="${won ? 'Day clear!' : 'Day failed'}">${won ? icon('clear') : icon('alarm') + '<span>Day failed</span>'}</h1>
          <div class="result-list">
            ${row('book','Work units',day.work + '/10',day.work >= 10)}
            ${row('alarm','Missed deadlines',day.missed + '/2',day.missed <= 2)}
            ${row('inbox','Peak queue',day.peak + '/7',day.outcome !== 'overflow')}
          </div>
          <p class="insight ${won ? 'win' : ''}">${won ? (day.closest ? day.closest.name + ' done with ' + (day.closest.margin / 10) + 's to spare!' : 'All done!') : loss[day.outcome]}</p>
          <div class="result-score">${icon('cup')}<span>${lastRecord ? 'New best' : 'Score'} <b>${day.score}</b> · ${day.bestStreak}× combo</span>
            ${button('share','Share', 'key soft-btn')}
          </div>
          <footer>${button('retry',icon('replay') + 'Retry', 'key primary-cta')}${button('start',icon('sun') + 'New day', 'key soft-btn')}${button('menu',icon('home') + 'Menu','key ghost-btn')}</footer>
        </div>
      </section>
    </div>
  </div>`;
  app.querySelector('[data-do="share"]').onclick = () => share(day);
  if (won && profile.motion) {
    for (let i = 0; i < 24; i++) {
      const paper = document.createElement('i');
      paper.className = 'paper';
      paper.style.cssText = `left:${Math.random()*100}%;animation-delay:${Math.random()*.6}s;background:${['#f2b824','#63c7a2','#8ca5f5'][i%3]}`;
      paper.onanimationend = () => paper.remove();
      app.append(paper);
    }
  }
}

async function share(day) {
  const url = new URL(location.href);
  url.search = '?day=' + day.seed;
  url.hash = '';
  const invite = ['http:', 'https:'].includes(url.protocol) && !['127.0.0.1','localhost'].includes(url.hostname)
    ? url.href : 'Daily > Enter code > ' + day.seed;
  const message = `RAM FULL · ${day.score} pts · ${day.work}/10 work · ${day.missed} missed · ${day.bestStreak}× combo\nTry my day! ${invite}`;
  try {
    await navigator.clipboard.writeText(message);
    notify('Challenge copied!');
  } catch { window.prompt('Copy your challenge', message); }
}

function help() {
  const slide = tutorialSlides[helpStep];
  const last = helpStep === tutorialSlides.length - 1;
  const dots = tutorialSlides.map((_, i) =>
    `<button type="button" class="tut-dot ${i === helpStep ? 'active' : ''}" data-do="helpStep" data-step="${i}" aria-label="Step ${i + 1} of ${tutorialSlides.length}"></button>`
  ).join('');
  return `<div class="tut-card">
      <div class="tut-visual">${tutorialDiagram(helpStep)}</div>
      <h3>${slide.title}</h3>
      <p class="tut-copy">${slide.body}</p>
      <div class="tut-nav">
        ${button('helpPrev', icon('left') + 'Prev', 'key ghost-btn', helpStep === 0 ? 'disabled' : '')}
        <div class="tut-dots">${dots}</div>
        ${last
          ? button('tutorialRun', icon('play') + 'Start tour', 'key primary-cta')
          : button('helpNext', 'Next' + icon('right'), 'key soft-btn')}
      </div>
    </div>
    <details class="more-rules">
      <summary>Tools after 30s &amp; keyboard shortcuts</summary>
      <div class="tips">
        <p>${icon('save')}<span><b>Storage (O)</b> · Park up to 4 cards. Restore adds 2s prep. Swipe left or drag down to offload.</span></p>
        <p>${icon('scissors')}<span><b>Fragment (X)</b> · Split a big job into two smaller parts sharing the same deadline.</span></p>
        <p>${icon('moon')}<span><b>Focus (F)</b> · Work 50% faster for 18s (45s recharge).</span></p>
        <p>${icon('tea')}<span><b>Rest (R)</b> · Pause 5s to restore up to +25 energy. Deadlines keep moving.</span></p>
      </div>
      <p class="shortcuts">Space run/queue · S sync · 1–7 load inbox · Esc pause</p>
    </details>
    ${button('back', board ? 'Back to game' : 'Done', 'key ghost-btn wide')}`;
}

function splitView() {
  const {day,selected} = board;
  const job = day.get(selected);
  const pair = day.pieces(selected);
  return `<div class="split-job">${icon(job.icon)}<div><strong>${job.name}</strong><small>${job.size} RAM · <span class="split-cost">${icon('zap')}-${job.cost}</span></small></div>
    <strong class="split-due">${icon('time')}${Math.ceil((job.due - day.time) / 10)}s left</strong></div>
    <div class="branch">${icon('scissors')}</div>
    <div class="parts">${pair.map((p,i) => `<div class="${i ? 'peach' : 'mint'}">${icon(i ? 'chart' : 'results')}<div><strong>${i+1}. ${p.name}</strong><small>${p.size} RAM · <span class="split-cost">${icon('zap')}-${p.cost}</span></small></div></div>`).join('')}</div>
    <p class="split-note">${day.energy} energy left. ${day.energy < pair[0].cost ? 'Rest before running.' : day.energy < job.cost ? 'Enough for one part.' : 'Both parts share the deadline.'}</p>
    <footer>${button('back','Cancel','key ghost-btn')}${button('split', icon('play') + (day.energy < pair[0].cost ? 'Split task' : day.active || job.prep || day.rest ? 'Split & queue' : 'Split & run part 1'),'key primary-cta')}</footer>`;
}

function openModal(type) {
  if (board) board.pause();
  music(false);
  notify('');
  modal = type;
  let title, body;
  const toggle = (key,label) => button(key,label + '<b>' + (profile[key] ? 'On' : 'Off') + '</b>', 'key option ' + (profile[key] ? 'soft-on' : 'ghost-btn'), 'aria-pressed="' + profile[key] + '"');
  switch (type) {
    case 'help': title = icon('book') + 'How to play'; body = help(); break;
    case 'split': title = icon('scissors') + 'Fragment task'; body = splitView(); break;
    case 'settings':
      title = icon('gear') + 'Settings';
      body = toggle('sound','Sound') + toggle('music','Study beats') + toggle('motion','Animations') +
        button('back','Done','key primary-cta wide');
      break;
    case 'daily':
      title = icon('calendar') + 'Daily challenge';
      body = `<p>Same day, same tasks for everyone. Beat your score before midnight UTC.</p>
        <p class="stat-line">${icon('cup')} Today’s best · <b>${dailyBest()}</b></p>${button('playDaily','Play daily','key primary-cta wide')}${button('code','Enter code','key soft-btn wide')}`;
      break;
    case 'code':
      title = icon('calendar') + 'Enter code';
      body = '<p>Play a friend’s day</p><input aria-label="Day code" type="text" inputmode="numeric" maxlength="10" placeholder="Day code">' +
        '<p role="alert" id="code-error"></p>' + button('enterCode','Play challenge','key primary-cta wide');
      break;
    case 'shared':
      title = icon('cup') + 'Challenge received';
      body = '<p>Play the same three-minute day as your friend. Can you beat their score?</p>' + button('playShared','Accept challenge','key primary-cta wide');
      break;
    case 'records':
      title = icon('cup') + 'Your records';
      body = `<div class="records-grid"><p><span>High score</span><b>${profile.best}</b></p><p><span>Best combo</span><b>${profile.combo}×</b></p><p><span>Days cleared</span><b>${profile.wins}/${profile.games}</b></p><p><span>Daily best</span><b>${dailyBest()}</b></p></div>${button('back','Done','key primary-cta wide')}`;
      break;
    case 'leave':
      title = icon('home') + 'Leave this day?';
      body = '<p>Your current run will be lost.</p><footer>' + button('back','Stay','key soft-btn') + button('menu','Leave','key danger-btn') + '</footer>';
      break;
    case 'pause':
      title = icon('pause') + 'Day paused';
      body = `<p class="stat-line">${mode === 'daily' ? 'Daily · ' : ''}<b>${board.day.score}</b> pts · <b>${board.day.done}</b> tasks done</p>
      ${button('back',icon('play') + 'Resume','key primary-cta wide')}
      ${button('help',icon('book') + 'How to play','key soft-btn wide')}
      ${button('replayGuide',icon('compass') + 'Replay live guide','key ghost-btn wide')}
      ${button('settings',icon('gear') + 'Settings','key ghost-btn wide')}
      ${button('leave',icon('home') + 'Main menu','key ghost-btn wide')}`;
  }
  dialog.className = 'window ' + type;
  dialog.innerHTML = `<header><span id="dialog-title">${title}</span>${full()}${tool('back','close','Close','key ghost-btn')}</header><div class="dialog-body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('.dialog-body input, .dialog-body button:not(:disabled)')?.focus({preventScroll:true});
  dialog.querySelector('.dialog-body').scrollTop = 0;
}

function closeModal() {
  modal = '';
  dialog.close();
  board?.resume();
  music(profile.sound && profile.music && !!board);
}
function back() {
  if (board && ['help','settings','leave'].includes(modal)) openModal('pause');
  else closeModal();
}
dialog.addEventListener('cancel', e => { e.preventDefault(); back(); });

document.addEventListener('click', e => {
  const btn = e.target.closest('button');
  const action = btn?.dataset.do;
  if (!action) return;
  if (profile.sound || action === 'sound') unlock();
  if (!['start','retry','playDaily','playShared','tutorialRun'].includes(action)) play('tap');
  switch (action) {
    case 'start': begin('classic'); break;
    case 'tutorialRun': begin('tutorial', true); break;
    case 'replayGuide': closeModal(); board?.enableGuide(); break;
    case 'help': helpStep = 0; openModal('help'); break;
    case 'helpPrev': helpStep = Math.max(0, helpStep - 1); openModal('help'); break;
    case 'helpNext': helpStep = Math.min(tutorialSlides.length - 1, helpStep + 1); openModal('help'); break;
    case 'helpStep': helpStep = Number(btn.dataset.step) || 0; openModal('help'); break;
    case 'enterCode': {
      const value = dialog.querySelector('input').value.trim();
      if (!/^\d{1,10}$/.test(value) || Number(value) >= 2 ** 32) {
        dialog.querySelector('#code-error').textContent = 'Check your day code and try again.';
        break;
      }
      shareSeed = value;
      begin('shared');
      break;
    }
    case 'playDaily': begin('daily'); break;
    case 'playShared': begin('shared'); break;
    case 'retry': begin('retry'); break;
    case 'back': back(); break;
    case 'menu': menu(); break;
    case 'split': closeModal(); board.confirmSplit(); break;
    case 'full':
      (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => notify('Fullscreen unavailable'));
      break;
    case 'motion': case 'sound': case 'music':
      profile[action] = !profile[action];
      if (action === 'music' && profile.music) profile.sound = true;
      save();
      const soundButton = app.querySelector('[data-do="sound"]');
      if (soundButton) soundButton.outerHTML = audioButton();
      if (modal === 'settings') {
        openModal('settings');
        dialog.querySelector('[data-do="' + action + '"]').focus();
      }
      if (profile.sound) play('place');
      break;
    case 'quote':
      notify(['Bit says hi!', 'Start with one small card.', 'More chai, more RAM.', 'Save energy for +2w jobs.'][quote++ % 4]);
      play('finish');
      break;
    case 'share': break;
    default: openModal(action);
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && board && !modal) openModal('pause');
});
window.addEventListener('pagehide', () => { if (board && !modal) openModal('pause'); });
document.addEventListener('keydown', e => {
  if (modal === 'code' && e.target.tagName === 'INPUT' && e.key === 'Enter') dialog.querySelector('[data-do="enterCode"]').click();
  if (modal || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (board) board.key(e);
  else if (e.key === 'Enter' && !e.target.closest('button')) app.querySelector('.primary-cta')?.click();
});

save();
menu();
