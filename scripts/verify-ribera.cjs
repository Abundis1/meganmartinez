const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const url = process.env.MM_URL || 'http://localhost:4321/';
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
  try {
    for (const [width, height, reducedMotion] of [
      [411, 549, 'no-preference'],
      [390, 844, 'no-preference'],
      [1440, 900, 'no-preference'],
      [360, 740, 'reduce'],
      [768, 1024, 'no-preference'],
      [812, 375, 'reduce'],
    ]) {
      const p = await b.newPage({ viewport: { width, height }, hasTouch: true, reducedMotion });
      p.setDefaultTimeout(3000);
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('requestfailed', (r) => errors.push(r.url()));
      await p.goto(url);
      await p.waitForTimeout(200);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      const snap = async (name) => {
        if (process.env.SHOTS)
          await p.screenshot({ path: process.env.SHOTS + '/' + width + '-' + name + '.png' });
      };
      const state = () =>
        p.evaluate(() => [
          scrollY,
          ...['.actor', '.truck', '#rio'].map((s) =>
            Math.round(document.querySelector(s).getBoundingClientRect().x),
          ),
        ]);
      const wheel = async (y) => {
        await p.mouse.wheel(0, y);
        await p.waitForTimeout(280);
        return state();
      };
      const check = async () => {
        await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        assert.deepEqual(
          await p.evaluate(async () =>
            (await axe.run()).violations.map((v) => [
              v.id,
              v.nodes.map((n) => n.target.join('')).slice(0, 4),
            ]),
          ),
          [],
        );
      };
      await snap('avenida');
      if (width === 411 || width === 390 || width === 360) await check();
      await p.keyboard.press('Tab');
      assert(await p.locator('.skip').evaluate((el) => document.activeElement === el));
      await p.keyboard.press('Enter');
      if (reducedMotion === 'no-preference') {
        let a = await state(),
          d = await wheel(260),
          u = await wheel(-260);
        console.log(width, a, d, u);
        assert(d[1] > a[1] && d[2] > a[2] && u[1] === a[1]);
        for (let n = 1; n <= 3; n++) {
          await wheel(Math.round((height * 4.1) / 3));
          await snap(n);
          assert(
            await p
              .locator('.scene')
              .nth(n)
              .evaluate((el) => !el.inert),
          );
        }
        for (let n = 2; n >= 0; n--) {
          await wheel(-Math.round((height * 4.1) / 3));
          assert(
            await p
              .locator('.scene')
              .nth(n)
              .evaluate((el) => !el.inert),
          );
        }
      } else assert.equal(await p.locator('[inert]').count(), 0);
      for (let n = 0; n < 4; n++) {
        const button = p.locator('[data-piece="' + n + '"]');
        if (n === 1) await p.locator('.continue').first().click();
        if (n === 2) await p.locator('nav a').nth(2).click();
        if (n === 1 || n === 2) {
          const id = n === 1 ? 'rio' : 'ediciones';
          await p.waitForFunction((id) => document.activeElement.id === id, id);
        }
        await button.focus();
        const pos = await state();
        await p.keyboard.press('Enter');
        await p.waitForSelector('dialog[open]');
        await p.locator('.zoom').click();
        assert.equal(await p.locator('.zoom').getAttribute('aria-pressed'), 'true');
        await p.locator('.zoom').click();
        if (n === 3) {
          if (width === 390) {
            const cd = await p.context().newCDPSession(p);
            for (let i = 0; i <= 9; i++)
              await cd.send('Input.dispatchTouchEvent', {
                type: i === 0 ? 'touchStart' : i === 9 ? 'touchEnd' : 'touchMove',
                touchPoints: i === 9 ? [] : [{ x: 300 - i * 25, y: 180 }],
              });
            await p.waitForTimeout(400);
          } else await p.keyboard.press('ArrowRight');
          assert.match(await p.locator('.pager span').innerText(), /2 de 4/);
          await snap('visor');
        }
        if (width === 390 && n === 3) await p.locator('.close').tap();
        else await p.keyboard.press('Escape');
        await p.waitForSelector('dialog', { state: 'hidden' });
        assert(await button.evaluate((el) => document.activeElement === el));
        assert.equal((await state())[0], pos[0]);
      }
      await p.locator('nav a').nth(1).click();
      await p.waitForSelector('.filters');
      if (width === 390) await check();
      await p.getByRole('button', { name: 'Prints', exact: true }).click();
      assert.equal(await p.locator('[data-piece]:visible').count(), 1);
      await p.locator('[data-piece="2"]').click();
      await p.locator('#ask').click();
      await p.waitForURL(/pieza=2#contacto/);
      await p.waitForTimeout(250);
      assert.match(await p.locator('#reference').innerText(), /De frente/);
      assert(
        await p
          .locator('#reference')
          .evaluate(
            (el) =>
              el.getBoundingClientRect().left >= 0 && el.getBoundingClientRect().right <= innerWidth,
          ),
      );
      assert.deepEqual(errors, []);
      console.log(width, 'ok');
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
