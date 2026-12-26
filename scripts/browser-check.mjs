// Browser checks against a running build. BASE=http://127.0.0.1:5173 node scripts/browser-check.mjs
import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://127.0.0.1:5173';
let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`.trim());
};

const browser = await chromium.launch();

{
  const context = await browser.newContext({ viewport: { width: 1366, height: 850 } });
  const page = await context.newPage();
  const ids = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('quantcooks.projects.v1') || '[]').map((p) => p.id));
  const visit = async (go) => {
    await go();
    await page.waitForTimeout(3000);
    return ids();
  };
  const first = await visit(() => page.goto(`${BASE}/editor`, { waitUntil: 'networkidle' }));
  check('first visit makes one project', first.length === 1, `${first.length}`);
  const reloaded = await visit(() => page.reload({ waitUntil: 'networkidle' }));
  check('reload makes no new project', reloaded.length === 1 && reloaded[0] === first[0], `${reloaded.length}`);
  const again = await visit(() => page.goto(`${BASE}/editor`, { waitUntil: 'networkidle' }));
  check('opening /editor again makes no new project', again.length === 1, `${again.length}`);
  const text = await page.locator('body').innerText();
  check('tools panel states what is ready', /1 of 17 ready/i.test(text) && !/18 apps/i.test(text));
  await context.close();
}

for (const [width, height] of [[1366, 850], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const lines = await page.locator('.qc-hero h1').evaluate((h) =>
    Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)),
  );
  check(`headline is two lines at ${width}`, lines === 2, `${lines} lines`);
  await context.close();
}

await browser.close();
console.log(`${failed} failed`);
process.exit(failed ? 1 : 0);