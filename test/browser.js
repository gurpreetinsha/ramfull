// Run with Playwright installed as a dev tool. No browser dependency ships.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const server = spawn(process.execPath, ['serve.js'], {stdio:['ignore','pipe','inherit']});
await once(server.stdout,'data');
let browser;
const clipped = [];
try {
  await mkdir('screenshots', {recursive:true});
  browser = await chromium.launch();
  for (const [width,height] of [[1280,720],[390,844],[844,390],[768,1024],[320,568]]) {
    const page = await browser.newPage({viewport:{width,height}, hasTouch:width<1000});
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('response', r => { if (!r.ok()) errors.push(r.url()); });
    page.setDefaultTimeout(5000);
    await page.clock.install({time:new Date('2026-01-01T09:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-01T09:01:00Z'));
    await page.goto('http://127.0.0.1:8080');
    const shot = async scene => {
      await page.evaluate(async () => {
        await document.fonts.ready;
        const files = ['board','morning','night','dusk','room','portrait'];
        await Promise.all(files.map(file => {
          const image = new Image();
          image.src = 'assets/' + file + '.webp';
          return image.decode();
        }));
      });
      await page.screenshot({path:'screenshots/' + scene + '-' + width + '.jpg', quality:88, animations:'disabled'});
      const overflow = await page.evaluate(() => [...document.querySelectorAll('.window, .key, .hud, .rack, .launch-content, .result, .name, .detail')].filter(
        el => el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2
      ).map(el => [el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]));
      console.log(width,scene,JSON.stringify(overflow));
      if (overflow.length) clipped.push({width,scene,overflow});
    };
    await shot('menu');
    await page.click('[data-do=start]');
    assert.equal(await page.locator('#tutorial-guide').count(),1);
    assert.equal(await page.locator('[data-id="8"]').count(),1);
    // The tutorial pauses the simulation until dismissed.
    await page.clock.runFor(1000);
    assert.equal(await page.locator('#time').textContent(),'03:00');
    await page.click('[data-do=tutorialSkip]');
    await page.click('[data-id="8"]');
    assert.ok((await page.locator('#description').textContent()).includes('1.5× speed'));
    await page.click('[data-act=run]');
    await page.clock.runFor(2000);
    assert.equal(await page.locator('[data-id="8"]').count(),0);
    assert.ok((await page.locator('#description').textContent()).includes('Drink boost: 1.5× / 15s'));
    await page.clock.runFor(15000);
    assert.ok(!(await page.locator('#description').textContent()).includes('Drink boost:'));
    // Exercise the original challenge rules separately from Classic's easier
    // deadlines and bonus cards, so the loss and parity assertions stay valid.
    await page.goto('http://127.0.0.1:8080/?day=193405');
    await page.click('[data-do=playShared]');
    await shot('board');
    assert.equal(await page.locator('#ram .task').count(),4);
    assert.equal(await page.locator('.selected').count(),0);
    assert.equal(await page.locator('.task .due-rail').count(),7);
    assert.equal(await page.locator('.task .deadline').count(),0);
    await page.click('[data-id="5"]');
    await page.click('[data-id="3"]');
    await shot('selected');
    await page.keyboard.press('x');
    await page.keyboard.press('f');
    await page.keyboard.press('o');
    assert.equal(await page.locator('dialog[open]').count(),0);
    await page.clock.runFor(29900);
    assert.equal(await page.locator('#tools:visible,#storage:visible').count(),0);
    await page.clock.runFor(100);
    assert.equal(await page.locator('#tools button:visible').count(),2);
    assert.ok(await page.locator('[data-act=rest]').isHidden());
    // Changing context between taps must not move the second tap target.
    const grid = await page.locator('#ram').boundingBox();
    await page.click('#ram [data-id="4"]');
    assert.ok(await page.locator('#tools').isHidden());
    assert.deepEqual(await page.locator('#ram').boundingBox(),grid);
    await page.click('#ram [data-id="3"]');
    assert.deepEqual(await page.locator('#ram').boundingBox(),grid);
    assert.equal(await page.locator('[data-act=split] small').textContent(),'-11 / -11');
    assert.equal(await page.locator('[data-act=run] b').textContent(),'-22');
    await shot('tools');
    await page.click('[data-act=split]');
    await shot('split');
    await page.click('[data-do=split]');
    assert.equal(await page.locator('#energy').textContent(),'89');
    await page.click('[data-do=pause]');
    const frozen = await page.locator("#time").textContent();
    await page.clock.runFor(2000);
    assert.equal(await page.locator("#time").textContent(), frozen);
    assert.ok(await page.locator('dialog').isVisible());
    await page.click('.dialog-body [data-do=back]');
    if (width === 390) {
      // Playwright's touchscreen helper only taps. Use Chromium's native
      // touch events for a quick left swipe that ends inside the RAM grid.
      const touch = await page.context().newCDPSession(page);
      const rect = await page.locator('#ram [data-id="5"]').boundingBox();
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      for (const [type,delta] of [['touchStart',0],['touchMove',40],['touchMove',80],['touchEnd',80]]) {
        await touch.send('Input.dispatchTouchEvent', {type,touchPoints:type === 'touchEnd' ? [] : [{x:x-delta,y}]});
      }
      await touch.detach();
      await page.locator('#stored .task').waitFor();
    } else await page.dragAndDrop('#ram [data-id="5"]', '.rack');
    await shot('shelf');
    assert.equal(await page.locator('#stored .task').count(),1);
    await page.click('#stored .task');
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#ram .queued').count(),1);
    await page.keyboard.press('f');
    await page.keyboard.press('r');
    await shot('running');
    // Analysis, code and payment expire by 47s even when Sam is queued.
    await page.clock.runFor(35000);
    assert.equal(await page.locator('.report h1').getAttribute('aria-label'),'Day failed');
    await shot('loss');
    await page.click('[data-do=retry]');
    assert.equal(await page.locator('#time').textContent(),'03:00');
    if (width === 1280 || width === 390) {
      // Drive the same deadline-first policy as the model tests with DOM input.
      const {Day} = await import('../src/game.js');
      const model = new Day(193405);
      let rests = 0;
      await page.goto('http://127.0.0.1:8080/?day=193405');
      await page.click('[data-do=playShared]');
      for (let n=0; n<180; n++) {
        const actions = [];
        const jobs = model.tasks.filter(t => t.cost >= 0).sort((a,b) => a.due-b.due);
        for (const t of jobs) if (t.zone === 'inbox' && model.place(t.id)) actions.push(t.id);

        const job = jobs.find(t => t.zone === 'ram' && t.id !== model.active);
        if (!model.active && job && job.cost > model.energy && model.takeBreak()) {
          const rest = page.locator('[data-act=rest]');
          assert.ok(await rest.isVisible());
          assert.equal(await rest.locator('small').textContent(),'+25 / 5s');
          actions.push('rest');
          rests++;
        }
        if (job && !model.next && model.run(job.id)) actions.push(job.id,'run');
        await page.evaluate(steps => {
          for (const key of steps) {
            const el = document.querySelector('[data-' + (typeof key === 'number' ? 'id' : 'act') + '="' + key + '"]');
            if (!el || el.hidden || el.disabled) throw new Error('Action unavailable ' + key);
            if (!el.classList.contains('selected')) el.click();
          }
        }, actions);
        for (let j=0;j<10;j++) model.step();
        await page.clock.runFor(1000);
        if (n === 141) await shot('evening');
      }
      assert.ok(rests > 0);
      assert.equal(await page.locator('.report h1').getAttribute('aria-label'),'Day clear!');
      assert.ok((await page.locator('.result-score').textContent()).includes(String(model.score)));
      await shot('summary');
    }
    // Exercise the densest state without depending on the random schedule.
    // The six-slot project won't fit despite nine empty cells in RAM.
    await page.evaluate(async () => {
      const {Day} = await import('/src/game.js');
      const {Board} = await import('/src/board.js');
      const day = new Day(1);
      for (let n=0;n<300;n++) day.step();
      day.energy = 12;
      day.add('team',52);
      day.add('tea',15);
      day.add('quiz',40);
      const root = document.createElement('main');
      root.className = 'game';
      document.querySelector('main').replaceWith(root);
      const board = new Board(root,day,{play(){},notify(){}});
      board.choose(3);
    });
    assert.equal(await page.locator('#inbox .task').count(),7);
    assert.equal(await page.locator('#tools button:visible').count(),4);
    assert.ok(await page.locator('#storage').isVisible());
    assert.ok(await page.locator('[data-act=run]').isDisabled());
    await shot('pressure');
    await page.click('[data-act=rest]');
    assert.equal(await page.locator('[data-act=rest] small').textContent(),'Wait 5s');
    await page.clock.runFor(5000);
    assert.equal(await page.locator('#energy').textContent(),'37');
    assert.ok(await page.locator('[data-act=rest]').isHidden());
    assert.deepEqual(errors,[]);
    await page.close();
  }
  // Independently validate the portable file, including touch and pointer input.
  const offline = await browser.newPage({hasTouch:true,viewport:{width:1366,height:768}});
  offline.setDefaultTimeout(6000);
  const faults = [];
  offline.on('pageerror', err => faults.push(err.message));
  offline.on('request', r => { if (/^https?:/.test(r.url())) faults.push(r.url()); });
  await offline.goto(new URL('../dist/RAM-FULL.html',import.meta.url).href);
  await offline.tap('[data-do=daily]');
  await offline.tap('[data-do=code]');
  await offline.fill('input','20260412');
  await offline.tap('[data-do=enterCode]');
  await offline.dragAndDrop('#inbox [data-id="5"]', '[data-cell="22"]');
  assert.ok((await offline.locator('#ram [data-id="5"]').getAttribute('style')).includes('4 / 5'));
  assert.ok(await offline.locator('#storage').isHidden());
  assert.equal(await offline.locator('#stored .task').count(),0);
  await offline.tap('[data-id="4"]');
  await offline.tap('[data-id="4"]');
  // Diagnostic only. VM load and display refresh vary between runners.
  const cadence = await offline.evaluate(() => new Promise(resolve => {
    const samples = [];
    let start, prev;
    function frame(now) {
      start ??= now;
      if (prev) samples.push(now-prev);
      prev = now;
      if (now-start < 1500) return requestAnimationFrame(frame);
      samples.sort((a,b) => a-b);
      resolve({frames:samples.length, ms:now-start, p95:samples[Math.floor(samples.length*.95)], over50:samples.filter(t=>t>50).length});
    }
    requestAnimationFrame(frame);
  }));
  console.log('Active play frame sample', JSON.stringify(cadence));
  await offline.locator('.sync').waitFor();
  await offline.tap('.sync');
  assert.equal(await offline.locator('#points').textContent(),'50 pts');
  await offline.keyboard.press('Escape');
  assert.ok(await offline.locator('dialog[open]').isVisible());
  await offline.click('[data-do="settings"]');
  await offline.click('dialog [data-do="motion"]');
  await offline.click('dialog .wide');
  await offline.click('[data-do=help]');
  await offline.click('.dialog-body .wide');
  await offline.click('[data-do=leave]');
  await offline.click('[data-do=menu]');
  assert.ok(await offline.locator('.launcher').isVisible());
  assert.deepEqual(faults,[]);
  assert.deepEqual(clipped,[]);
} finally {
  await browser?.close();
  server.kill();
}
