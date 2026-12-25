// End-to-end smoke test + screenshots. Usage: node scripts/smoke.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4173';
const out = process.argv[3] ?? 'shots';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];

async function session(name, viewport, isMobile) {
  const ctx = await browser.newContext({ viewport, isMobile, hasTouch: isMobile, deviceScaleFactor: 2 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const page = await ctx.newPage();
  if (isMobile) {
    // Capture what the Web Share sheet would receive.
    await page.addInitScript(() => {
      navigator.share = (data) => ((window.__shared = data), Promise.resolve());
      navigator.canShare = () => false;
    });
  }
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name} console: ${m.text()}`));
  return { ctx, page };
}

async function finishDuel(page) {
  let picks = 0;
  while (await page.locator('#duel').isVisible()) {
    await page.locator(picks % 3 ? '#left' : '#right').click();
    picks++;
    assert.ok(picks < 100, 'duel never ended');
  }
  return picks;
}

for (const [name, viewport, mobile] of [
  ['phone', { width: 390, height: 844 }, true],
  ['desktop', { width: 1280, height: 860 }, false],
]) {
  const { ctx, page } = await session(name, viewport, mobile);
  const t0 = Date.now();
  await page.goto(base);
  await page.locator('#left').waitFor();
  console.log(`${name}: first matchup visible in ${Date.now() - t0}ms`);
  await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${name}-1-duel.png` });

  await page.locator('#left').click();
  await page.locator('#left').click();
  await page.locator('#undo').click();
  await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${name}-2-midduel.png` });

  const picks = await finishDuel(page);
  console.log(`${name}: ranked preset in ${picks + 1} picks`);
  await page.locator('#verdict').waitFor();
  assert.match(await page.locator('#verdict').textContent(), /Undisputed/);
  await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${name}-3-result.png`, fullPage: true });

  // Rank Again, then Undo on bout 1 brings the finished ranking back.
  await page.locator('#again').click();
  await page.locator('#undo').click();
  assert.ok(await page.locator('#result').isVisible(), 'undo should restore the previous result');

  // Reload resumes the finished run.
  await page.reload();
  assert.ok(await page.locator('#result').isVisible(), 'result should persist on reload');

  await page.fill('#name', 'Maya');
  await page.locator('#name').dispatchEvent('change');
  let link;
  if (!mobile) {
    await page.locator('#share').click();
    await page.locator('#status').filter({ hasText: 'copied' }).waitFor();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    link = clip.match(/https?:\S+/)[0];
  } else {
    await page.locator('#share').click();
    link = await page.evaluate(() => window.__shared.url);
    assert.match(await page.evaluate(() => window.__shared.text), /Rank them yourself/);
  }

  await page.locator('#fresh').click();
  await page.locator('#editor').waitFor();
  await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${name}-4-editor.png` });
  await page.fill('#list-items', 'only one');
  await page.locator('#start').click();
  assert.match(await page.locator('#list-error').textContent(), /at least 2/);
  await page.locator('.chip', { hasText: 'Superpowers' }).click();
  assert.equal(await page.locator('#title').textContent(), 'Superpowers');
  await ctx.close();

  if (link) {
    // Clean session: the friend opens the challenge link.
    const friend = await session(`${name}-friend`, viewport, mobile);
    const t1 = Date.now();
    await friend.page.goto(link.replace('https://sortoff.vercel.app', base));
    await friend.page.locator('#banner').waitFor();
    console.log(`${name}: challenge link → first matchup in ${Date.now() - t1}ms`);
    assert.match(await friend.page.locator('#banner').textContent(), /Maya ranked this/);
    await friend.page.waitForTimeout(450); await friend.page.screenshot({ path: `${out}/${name}-5-challenge.png` });
    await finishDuel(friend.page);
    assert.match(await friend.page.locator('.pct').textContent(), /^\d+%$/);
    await friend.page.fill('#name', 'Sam');
    await friend.page.waitForTimeout(450); await friend.page.screenshot({ path: `${out}/${name}-6-compare.png`, fullPage: true });
    const [dl] = await Promise.all([friend.page.waitForEvent('download'), friend.page.locator('#image').click()]);
    await dl.saveAs(`${out}/${name}-card.png`);
    await friend.page.locator('#share').click();
    let back;
    if (mobile) back = await friend.page.evaluate(() => window.__shared.url);
    else {
      await friend.page.locator('#status').filter({ hasText: 'copied' }).waitFor();
      back = (await friend.page.evaluate(() => navigator.clipboard.readText())).match(/https?:\S+/)[0];
    }
    await friend.ctx.close();

    const orig = await session(`${name}-back`, viewport, mobile);
    await orig.page.goto(back.replace('https://sortoff.vercel.app', base));
    await orig.page.locator('.pct').waitFor();
    assert.match(await orig.page.locator('#score').textContent(), /Maya and Sam/);
    await orig.page.waitForTimeout(450); await orig.page.screenshot({ path: `${out}/${name}-7-sendback.png`, fullPage: true });
    await orig.page.locator('#again').click();
    assert.match(await orig.page.locator('#banner').textContent(), /Maya ranked this/);
    await orig.ctx.close();
  }
}

// Long items + a 40-item list render without overflow; axe finds no violations.
{
  const { ctx, page } = await session('long', { width: 360, height: 740 }, true);
  await page.goto(base);
  await page.locator('#change').click();
  const items = ['Supercalifragilisticexpialidocious-and-then-some-more-words', 'A very long option name that goes on and on past the edge'];
  for (let i = 3; i <= 40; i++) items.push(`Option number ${i}`);
  await page.fill('#list-title', 'A really long list title that people might actually type in here');
  await page.fill('#list-items', items.join('\n'));
  assert.match(await page.locator('#list-help').textContent(), /40 items/);
  await page.locator('#start').click();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  assert.equal(overflow, false, 'horizontal overflow on long items');
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${out}/long-duel.png` });
  for (const view of ['duel', 'result']) {
    if (view === 'result') {
      await page.goto(base);
      await page.locator('#change').click();
      await page.locator('.chip').first().click();
      await finishDuel(page);
    }
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
    const res = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
    const v = res.violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    assert.deepEqual(v, [], `axe (${view}) violations:\n${v.join('\n')}`);
  }
  await ctx.close();
}

// Broken link falls back gracefully.
const { ctx, page } = await session('broken', { width: 390, height: 844 }, true);
await page.goto(`${base}/#not-a-real-link`);
assert.match(await page.locator('#banner').textContent(), /broken/);
await ctx.close();

await browser.close();
if (errors.length) {
  console.error('Page errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('smoke: all checks passed');
