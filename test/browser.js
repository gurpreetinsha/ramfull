// Run with Playwright installed as a dev tool. No browser dependency ships.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const server = spawn(process.execPath, ['serve.js'], {stdio:['ignore','pipe','inherit']});
await once(server.stdout,'data');
let browser;
try {
  await mkdir('screenshots', {recursive:true});
  browser = await chromium.launch();
  for (const [width,height] of [[1280,720],[390,844],[844,390],[768,1024],[320,568]]) {
    const page = await browser.newPage({viewport:{width,height}, hasTouch:width<1000});
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('response', r => { if (!r.ok()) errors.push(r.url()); });
    page.setDefaultTimeout(5000);
    await page.goto('http://127.0.0.1:8080');
    const shot = async scene => {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({path:'screenshots/' + scene + '-' + width + '.jpg', quality:88, animations:'disabled'});
      const overflow = await page.evaluate(() => [...document.querySelectorAll('.window, .key, .hud, .rack, .launch-content, .result, .name, .detail')].filter(
        el => el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2
      ).map(el => [el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]));
      console.log(width,scene,JSON.stringify(overflow));
    };
    await shot('menu');
    await page.click('[data-do=start]');
    await shot('board');
    assert.equal(await page.locator('#ram .task').count(),4);
    await page.click('[data-id="3"]');
    await page.click('[data-act=split]');
    await shot('split');
    await page.click('[data-do=split]');
    assert.equal(await page.locator('#energy').textContent(),'89/100');
    await page.click('[data-do=pause]');
    assert.ok(await page.locator('dialog').isVisible());
    await page.click('.dialog-body [data-do=back]');
    await page.click('[data-id="5"]');
    await page.click('[data-act=store]');
    assert.equal(await page.locator('#stored .task').count(),1);
    await page.click('#stored .task');
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#ram .queued').count(),1);
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
