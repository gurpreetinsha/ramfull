import { icon } from './art.js';
import { Day } from './game.js';
import { sound, music, unlock } from './sound.js';
import { Board } from './board.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#modal');
const toast = document.querySelector('#toast');
let board, modal = '', mode = '', seed, toastTimer, lastRecord, quote = 0;
let tutorial = null;
const profile = { sound:true, music:false, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  best:0, games:0, wins:0, combo:0 };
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
const full = () => document.fullscreenEnabled ? tool('full','expand','Toggle fullscreen','key') : '';
const audioButton = () => tool('sound',profile.sound ? 'sound' : 'mute',profile.sound ? 'Mute sound' : 'Enable sound');
const today = () => Number(new Date().toISOString().slice(0,10).replaceAll('-',''));
const dailyBest = () => profile.date === today() ? profile.daily : 0;
let shareSeed = new URLSearchParams(location.search).get('day');
const shared = /^\d{1,10}$/.test(shareSeed) && Number(shareSeed) < 2 ** 32;

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = !message;
  if (message) toastTimer = setTimeout(() => toast.hidden = true, 2000);
}

function topbar(night = false) {
  return `<header class="system">
    <span>${icon('chip')} BrainOS</span>
    <div class="system-tools">
      ${button('records',icon('cup') + '<span>Best </span>' + profile.best, 'best', 'aria-label="View records"')}
      ${!night ? button('daily',icon('calendar') + 'Daily', 'daily') : ''}
      ${audioButton()}
      <span class="sysclock">${icon(night ? 'night' : 'sun')} ${night ? '8:00 PM' : '8:00 AM'}</span>
    </div>
  </header>`;
}

function menu() {
  tutorial = null;
  closeModal();
  board?.destroy();
  board = null;
  music(false);
  notify('');
  app.className = 'menu';
  app.innerHTML = `<div class="canvas">
    ${topbar()}
    <div class="scene">
      <div class="art"></div>
      <div class="twinkles" aria-hidden="true"><i></i><i></i><i></i></div>
      ${button('quote','','mascot','aria-label="Say hi to Bit"')}
      <section class="window launcher">
        <header>${icon('brain')} BrainOS.exe <aside>${full()}${tool('settings','gear','Settings','key pink')}</aside></header>
        <div class="launch-content">
          <h1 aria-label="RAM FULL">${icon('logo')}</h1>
          <p>One brain. 24 slots. 180 seconds.</p>
          ${button('start', icon('play') + 'Start day', 'key yellow launch')}
          ${button('help', icon('book') + 'How to play', 'key guide')}
          ${button('tutorialMenu', 'Play tutorial again', 'key guide')}
        </div>
      </section>
    </div>
  </div>`;
  if (shared && !mode) openModal('shared');
}

function begin(type) {
  tutorial = null;
  closeModal();
  board?.destroy();
  notify('');
  if (type !== 'retry') {
    mode = type;
    seed = type === 'daily' ? today() : type === 'shared' ? Number(shareSeed) : crypto.getRandomValues(new Uint32Array(1))[0];
  }
  const day = new Day(seed, {easy:mode === 'classic'});
  app.className = 'game';
  board = new Board(app, day, {play, notify, openModal, end, mode, tutorialEvent:advanceTutorial, tutorialStep:() => tutorial?.step ?? -1});
  if (mode === 'classic' && !profile.tutorialDone) startTutorial();
  music(profile.sound && profile.music);
  play('start');
}

function end(day) {
  tutorial = null;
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
    deadlines: (day.easy ? 'Five misses.' : 'Three misses.') + ' Try the shortest deadlines first.',
    overflow: 'Inbox full. Tap incoming tasks to load them.',
    work: 'Short on work. Prioritize projects and labs.'
  };
  const row = (sprite,text,value,ok) => `<div class="result">${icon(sprite)} ${text}<b>${value}</b>${icon(ok ? 'check' : 'close')}</div>`;
  app.className = 'summary';
  app.innerHTML = `<div class="canvas">
    ${topbar(true)}
    <div class="scene">
      <div class="art"></div>
      <div class="twinkles" aria-hidden="true"><i></i><i></i><i></i></div>
      <section class="window report">
        <header>${icon('save')} ${daily ? 'Daily' : 'Day'} summary <aside>${tool('menu','close','Main menu','key pink')}</aside></header>
        <div class="report-content">
          <h1 aria-label="${won ? 'Day clear!' : 'Day failed'}">${won ? icon('clear') : icon('alarm') + 'Day failed!'}</h1>
          ${row('book','Work units',day.work + '/10',day.work >= 10)}
          ${row('alarm','Missed deadlines',day.missed + '/' + (day.easy ? 4 : 2),day.missed <= (day.easy ? 4 : 2))}
          ${row('inbox','Peak queue',day.peak + '/7',day.outcome !== 'overflow')}
          <p class="insight ${won ? 'win' : ''}">${won ? (day.closest ? day.closest.name + ' done with ' + (day.closest.margin / 10) + 's to spare!' : 'All done!') : loss[day.outcome]}</p>
          <div class="result-score">${icon('cup')} ${lastRecord ? 'New best' : 'Score'} ${day.score} · ${day.bestStreak}× combo
            ${button('share','Share', 'key blue')}
          </div>
          <footer>${button('retry',icon('replay') + 'Retry', 'key yellow')}${button('start',icon('sun') + 'New day', 'key mint')}${button('menu',icon('home') + 'Menu','key')}</footer>
        </div>
      </section>
    </div>
  </div>`;
  app.querySelector('[data-do="share"]').onclick = () => share(day);
  if (won && profile.motion) {
    for (let i = 0; i < 30; i++) {
      const paper = document.createElement('i');
      paper.className = 'paper';
      paper.style.cssText = `left:${Math.random()*100}%;animation-delay:${Math.random()*.7}s;background:${['#fe7db7','#ffda21','#64efd0'][i%3]}`;
      paper.onanimationend = () => paper.remove();
      app.append(paper);
    }
  }
}


const lessons = [
  {title:'Step 1 · Load', text:'Tap <b>Reply to Sam</b> in Incoming. It will be placed in RAM automatically.', target:'[data-id="5"]'},
  {title:'Step 2 · Execute', text:'The task is selected! Press <b>Execute</b> below to run it.', target:'[data-act="run"]'},
  {title:'Step 3 · Pick a project', text:'Select <b>Project code</b> in Working RAM. Projects earn work units.', target:'[data-id="2"]'},
  {title:'Step 4 · Queue project', text:'Now press <b>Queue</b> again to queue the project. It will run after the first task.', target:'[data-act="run"]'},
  {title:'Step 5 · Ready to go', text:'The timer will start when you continue. When the running card turns gold, tap it to <b>Sync</b> for a bonus. Run an <b>Energy drink</b> for +25 energy and 15s of faster tasks. Reach <b>10 work</b> to win!', target:''}
];

function startTutorial() {
  tutorial = {step:0};
  board?.pause();
  updateTutorial();
}

function updateTutorial() {
  if (!tutorial || !board) return;
  const step = lessons[tutorial.step];
  let guide = document.querySelector('#tutorial-guide');
  if (!guide) {
    guide = document.createElement('section');
    guide.id = 'tutorial-guide';
    guide.className = 'tutorial-guide';
    guide.setAttribute('aria-live', 'polite');
    app.querySelector('.canvas').append(guide);
  }
  guide.innerHTML = `<div class="tutorial-step">${step.title}</div><p>${step.text}</p><div class="tutorial-buttons">
    ${button('tutorialSkip','Skip tutorial','key')}
    ${tutorial.step >= 4 ? button('tutorialDone','Start playing','key yellow') : ''}
    </div>`;
  app.querySelectorAll('.tutorial-target').forEach(el => el.classList.remove('tutorial-target'));
  if (step.target) {
    const target = app.querySelector(step.target);
    target?.classList.add('tutorial-target');
  }
}

function finishTutorial() {
  tutorial = null;
  document.querySelector('#tutorial-guide')?.remove();
  app.querySelectorAll('.tutorial-target').forEach(el => el.classList.remove('tutorial-target'));
  profile.tutorialDone = true;
  save();
  board?.start();
  board?.resume();
}

function advanceTutorial(kind, task) {
  if (!tutorial || !board) return;
  const n = tutorial.step;
  if ((n === 0 && kind === 'place' && task?.key === 'reply') ||
      (n === 1 && kind === 'run' && task?.key === 'reply') ||
      (n === 2 && kind === 'select' && task?.key === 'code') ||
      (n === 3 && kind === 'run' && task?.key === 'code')) {
    tutorial.step++;
    board?.pause();
    updateTutorial();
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
  return `<p>Finish 10 work units by 8 PM. Classic mode allows 4 misses; Daily challenges allow 2. An overflowing inbox also ends the day.</p>
   <div class="tips">
    <p>${icon('ram')}<span><b>Load</b> · Tap an incoming card or drag it to open slots. Shorter bars mean less time. A red bar means 10 seconds or less.</span></p>
    <p>${icon('play')}<span><b>Execute</b> · Tap a RAM card to see its deadline. Tap again to run or queue it. Green adds energy. Amber spends it.</span></p>
    <p>${icon('cup')}<span><b>Sync</b> · Tap a gold runner for 50 points and up to 4 energy. Finish jobs within 12s for combos. Chai and Reels are optional.</span></p>
    <p>${icon('drink')}<span><b>Energy drink (Classic)</b> · This optional 1-slot card runs in 2s, restores up to 25 energy, and makes tasks run 50% faster for 15s. Does not stack with Focus.</span></p>
    <details>
      <summary>Tools after 30 seconds</summary>
      <p>${icon('save')}<span><b>Storage</b> · Appears when a task won’t fit. Swipe a RAM card left or drag it down to offload. Tap to restore with 2s extra prep.</span></p>
      <p>${icon('books')}<span><b>Fragment</b> · Select a large job to split it. The two energy costs add up to the original. Both parts share a deadline.</span></p>
      <p>${icon('night')}<span><b>Focus</b> · For long or urgent jobs, work 50% faster for 18s. Recharge starts on use and lasts 45s.</span></p>
      <p>${icon('zap')}<span><b>Rest</b> · At 30 energy or less, take 5s to restore up to 25. Deadlines keep moving.</span></p>
      <div class="shortcuts">O offload · X split · F focus · R rest</div>
    </details>
   </div>
   <p class="shortcuts">Space run · S sync · 1–7 load · Esc pause</p>
   ${button('back','Got it','key yellow wide')}`;
}

function splitView() {
  const {day,selected} = board;
  const job = day.get(selected);
  const pair = day.pieces(selected);
  return `<div class="split-job">${icon(job.icon)}<div>${job.name}<small>${job.size} RAM · <span class="split-cost">${icon('zap')}-${job.cost}</span></small></div>
    <strong>${icon('time')}${Math.ceil((job.due - day.time) / 10)}s left</strong></div>
    <div class="branch">${icon('scissors')}</div>
    <div class="parts">${pair.map((p,i) => `<div class="${i ? 'peach' : 'mint'}">${icon(i ? 'chart' : 'results')}<div>${i+1}. ${p.name}<small>${p.size} RAM · <span class="split-cost">${icon('zap')}-${p.cost}</span></small></div></div>`).join('')}</div>
    <p>${day.energy} energy left. ${day.energy < pair[0].cost ? 'Rest before running.' : day.energy < job.cost ? 'Enough for one part.' : 'Both parts share the deadline.'}</p>
    <footer>${button('back','Cancel','key blue')}${button('split', icon('play') + (day.energy < pair[0].cost ? 'Split task' : day.active || job.prep || day.rest ? 'Split & queue' : 'Split & run part 1'),'key yellow')}</footer>`;
}

function openModal(type) {
  if (board) board.pause();
  music(false);
  notify('');
  modal = type;
  let title, body;
  const toggle = (key,label) => button(key,label + '<b>' + (profile[key] ? 'On' : 'Off') + '</b>', 'key option ' + (profile[key] ? 'mint' : ''), 'aria-pressed="' + profile[key] + '"');
  switch (type) {
    case 'help': title = icon('book') + 'How to play'; body = help(); break;
    case 'split': title = icon('scissors') + 'Fragment task'; body = splitView(); break;
    case 'settings':
      title = icon('gear') + 'Settings';
      body = toggle('sound','Sound') + toggle('music','Study beats') + toggle('motion','Animations') +
        button('back','Done','key yellow wide');
      break;
    case 'daily':
      title = icon('calendar') + 'Daily challenge';
      body = `<p>Same day, same tasks for everyone. Beat your score before midnight UTC.</p>
        <p>${icon('cup')} Today’s best · ${dailyBest()}</p>${button('playDaily','Play daily','key yellow wide')}${button('code','Enter code','key blue wide')}`;
      break;
    case 'code':
      title = icon('calendar') + 'Enter code';
      body = '<p>Play a friend’s day</p><input aria-label="Day code" type="text" inputmode="numeric" maxlength="10" placeholder="Day code">' +
        '<p role="alert" id="code-error"></p>' + button('enterCode','Play challenge','key yellow wide');
      break;
    case 'shared':
      title = icon('cup') + 'Challenge received';
      body = '<p>Play the same three-minute day as your friend. Can you beat their score?</p>' + button('playShared','Accept challenge','key yellow wide');
      break;
    case 'records':
      title = icon('cup') + 'Your records';
      body = `<p>High score · ${profile.best}</p><p>Best combo · ${profile.combo}×</p><p>Days cleared · ${profile.wins}/${profile.games}</p><p>Daily best · ${dailyBest()}</p>${button('back','Done','key yellow wide')}`;
      break;
    case 'leave':
      title = icon('home') + 'Leave this day?';
      body = '<p>Your current run will be lost.</p><footer>' + button('back','Stay','key mint') + button('menu','Leave','key pink') + '</footer>';
      break;
    case 'pause':
      title = icon('pause') + 'Day paused';
      body = `<p>${mode === 'daily' ? 'Daily · ' : ''}${board.day.score} pts · ${board.day.done} tasks done</p>
      ${button('back',icon('play') + 'Resume','key yellow wide')}
      ${button('help',icon('book') + 'How to play','key wide')}
      ${button('settings',icon('gear') + 'Settings','key blue wide')}
      ${button('leave',icon('home') + 'Main menu','key wide')}`;
  }
  dialog.className = 'window ' + type;
  dialog.innerHTML = `<header><span id="dialog-title">${title}</span>${full()}${tool('back','close','Close','key pink')}</header><div class="dialog-body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('.dialog-body input, .dialog-body button')?.focus({preventScroll:true});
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
  const action = e.target.closest('button')?.dataset.do;
  if (!action) return;
  if (profile.sound || action === 'sound') unlock();
  if (!['start','retry','playDaily','playShared'].includes(action)) play('tap');
  switch (action) {
    case 'start': begin('classic'); break;
    case 'tutorialMenu': begin('classic'); startTutorial(); break;
    case 'tutorialSkip': case 'tutorialDone': finishTutorial(); break;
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
      notify(['Bit says hi!', 'More chai, more RAM.', 'One reel. Famous last words.', 'It worked on my laptop.'][quote++ % 4]);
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
  if (tutorial || modal || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (board) board.key(e);
  else if (e.key === 'Enter' && !e.target.closest('button')) app.querySelector('.yellow')?.click();
});

save();
menu();
