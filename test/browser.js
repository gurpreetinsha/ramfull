// Run with Playwright installed as a dev tool. No browser dependency ships.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const server = spawn(process.execPath, ['serve.js'], { stdio: ['ignore', 'pipe', 'inherit'] });
await once(server.stdout, 'data');
let browser;
const clipped = [];
try {
  await mkdir('screenshots', { recursive: true });
  browser = await chromium.launch();
  for (const [width, height] of [[1280, 720], [1920, 1080], [390, 844], [844, 390], [768, 1024], [320, 568]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1000 });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('response', r => { if (!r.ok()) errors.push(r.url()); });
    page.setDefaultTimeout(5000);
    await page.clock.install({ time: new Date('2026-01-01T09:00:00Z') });
    await page.clock.pauseAt(new Date('2026-01-01T09:01:00Z'));
    await page.goto('http://127.0.0.1:8080');
    const shot = async scene => {
      await page.evaluate(async () => { await document.fonts.ready; });
      assert.equal(await page.locator('img').count(), 0, 'Expected zero <img> elements');
      await page.screenshot({ path: 'screenshots/' + scene + '-' + width + 'x' + height + '.jpg', quality: 88, animations: 'disabled' });
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll('.window, .key, .hud, .rack, .launch-content, .result, .name, .detail, .coach')]
          .filter(el => el.offsetParent !== null && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2))
          .map(el => [el.className, el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight])
      );
      console.log(width + 'x' + height, scene, JSON.stringify(overflow));
      if (overflow.length) clipped.push({ width, height, scene, overflow });
    };
    await shot('menu');
    await page.click('[data-do=start]');
    await shot('board');
    assert.equal(await page.locator('#ram .task').count(), 2);
    assert.equal(await page.locator('#inbox .task').count(), 2);
    assert.ok(await page.locator('#coach').isVisible());
    assert.equal(await page.locator('.selected').count(), 0);
    assert.equal(await page.locator('.task .due-rail').count(), 4);
    await page.click('[data-id="3"]');
    await page.click('[data-id="1"]');
    await shot('selected');
    await page.keyboard.press('x');
    await page.keyboard.press('f');
    await page.keyboard.press('o');
    assert.equal(await page.locator('dialog[open]').count(), 0);
    await page.clock.runFor(29900);
    assert.equal(await page.locator('#tools:visible,#storage:visible').count(), 0);
    await page.clock.runFor(100);
    assert.equal(await page.locator('#tools button:visible').count(), 2);
    assert.ok(await page.locator('[data-act=rest]').isHidden());
    const grid = await page.locator('#ram').boundingBox();
    await page.click('#ram [data-id="2"]');
    assert.ok(await page.locator('#tools').isHidden());
    assert.deepEqual(await page.locator('#ram').boundingBox(), grid);
    await page.click('#ram [data-id="1"]');
    assert.deepEqual(await page.locator('#ram').boundingBox(), grid);
    assert.equal(await page.locator('[data-act=split] small').textContent(), '-11 / -11');
    assert.equal(await page.locator('[data-act=run] b').textContent(), '-22');
    await shot('tools');
    await page.click('[data-act=split]');
    await shot('split');
    await page.click('[data-do=split]');
    assert.equal(await page.locator('#energy').textContent(), '89');
    await page.click('[data-do=pause]');
    const frozen = await page.locator('#time').textContent();
    await page.clock.runFor(2000);
    assert.equal(await page.locator('#time').textContent(), frozen);
    assert.ok(await page.locator('dialog').isVisible());
    await page.click('.dialog-body [data-do=back]');
    assert.deepEqual(errors, []);
    await page.close();
  }

  // Independently validate the portable offline bundle.
  const offline = await browser.newPage({ hasTouch: true, viewport: { width: 1366, height: 768 } });
  offline.setDefaultTimeout(6000);
  const faults = [];
  offline.on('pageerror', err => faults.push(err.message));
  offline.on('request', r => { if (/^https?:/.test(r.url())) faults.push(r.url()); });
  await offline.goto(new URL('../dist/RAM-FULL.html', import.meta.url).href);
  await offline.tap('[data-do=help]');
  assert.ok(await offline.locator('.tut-diagram').isVisible());
  await offline.tap('[data-do=helpNext]');
  await offline.tap('[data-do=helpNext]');
  await offline.tap('[data-do=helpNext]');
  await offline.tap('[data-do=tutorialRun]');
  assert.ok(await offline.locator('#coach').isVisible());
  await offline.tap('[data-id="1"]');
  await offline.tap('[data-id="1"]');
  await offline.locator('.sync').waitFor();
  await offline.tap('.sync');
  assert.equal(await offline.locator('#points').textContent(), '50 pts');
  assert.equal(await offline.locator('img').count(), 0);
  await offline.keyboard.press('Escape');
  await offline.click('[data-do=leave]');
  await offline.click('[data-do=menu]');
  assert.ok(await offline.locator('.launcher').isVisible());
  assert.deepEqual(faults, []);
  assert.deepEqual(clipped, []);
} finally {
  await browser?.close();
  server.kill();
}
