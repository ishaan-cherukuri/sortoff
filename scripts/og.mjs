// Renders public/og.png (1200x630) and public/apple-touch-icon.png with the real fonts.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const font = (p) => readFileSync(`node_modules/@fontsource/${p}`).toString('base64');
const css = `
@font-face{font-family:BS;font-weight:900;src:url(data:font/woff2;base64,${font('big-shoulders-display/files/big-shoulders-display-latin-900-normal.woff2')})}
@font-face{font-family:AH;font-weight:700;src:url(data:font/woff2;base64,${font('atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#F2ECDF;background-image:radial-gradient(rgb(23 20 15/.08) 1px,transparent 1.3px);background-size:7px 7px;color:#17140F;font-family:AH;padding:56px 64px;position:relative;overflow:hidden}
.brand{font:900 44px/1 BS;text-transform:uppercase;display:inline-block;padding-bottom:6px;background:linear-gradient(90deg,#C8321C 0 50%,#1D45B8 50%) left bottom/100% 6px no-repeat}
h1{font:900 128px/.86 BS;text-transform:uppercase;margin:28px 0 0}
.ring{position:absolute;right:64px;top:56px;bottom:56px;width:470px;display:grid;grid-template-rows:1fr auto 1fr}
.c{border:4px solid #17140F;box-shadow:6px 6px 0 #17140F;color:#fff;font:900 76px/1 BS;text-transform:uppercase;display:grid;place-items:center}
.r{background:#C8321C}.b{background:#1D45B8}
.vs{justify-self:center;font:900 40px/1 BS;background:#F2ECDF;border:4px solid #17140F;padding:4px 16px 8px;margin:-16px 0;z-index:1;transform:rotate(-4deg)}
p{position:absolute;left:64px;bottom:56px;width:560px;font-size:30px;line-height:1.3}
`;
const html = `<style>${css}</style><div class="brand">Sortoff</div><h1>Which<br>wins?</h1>
<div class="ring"><div class="c r">Pepperoni</div><div class="vs">vs</div><div class="c b">Pineapple</div></div>
<p>Rank anything two at a time. Send it to a friend and see how much you agree.</p>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });

const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
await icon.setContent(`<style>body{margin:0}</style>${readFileSync('public/favicon.svg', 'utf8').replace('<svg ', '<svg width="180" height="180" ')}`);
await icon.screenshot({ path: 'public/apple-touch-icon.png' });
await browser.close();
