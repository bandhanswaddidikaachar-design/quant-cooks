// Browser check of the live site, signed out. No credentials are entered.
import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'https://cooks.quantrinity.in';
const OUT = process.env.OUT ?? 'shots';
let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`.trim());
};

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

for (const [label, width, height] of [['desktop', 1366, 850], ['mobile', 390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  const path = () => new URL(page.url()).pathname;
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.locator('.qc-stage-live').waitFor({ timeout: 60000 }).catch(() => {});
  check(`${label} home 3D and 17 cards`, (await page.locator('.qc-stage-live').count()) === 1 && (await page.locator('a.qc-card').count()) === 17);
  const lines = await page.locator('.qc-hero h1').evaluate((h) =>
    Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)));
  check(`${label} headline two lines`, lines === 2, `${lines}`);
  check(`${label} home fits`, await fits());
  await page.screenshot({ path: `${OUT}/home-${label}.png` });

  // In-app navigation asks the server too.
  await page.getByRole('link', { name: 'Open the video editor' }).click();
  await page.waitForURL(/\/signin/, { timeout: 20000 }).catch(() => {});
  check(`${label} in-app click is gated`, path() === '/signin', page.url());

  for (const gated of ['/film', '/photo', '/editor', '/projects', '/create']) {
    await page.goto(BASE + gated, { waitUntil: 'networkidle' });
    check(`${label} ${gated} asks to sign in`, path() === '/signin', page.url());
  }
  check(`${label} sign-in page fits`, await fits());
  await page.goto(BASE + '/film', { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT}/signin-${label}.png` });
  check(`${label} no page errors`, errors.length === 0, errors.join(' | '));

  await page.getByRole('button', { name: 'Continue with QuantID' }).click();
  await page.waitForURL(/id\.quantmail\.in/, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(3000);
  const url = new URL(page.url());
  const text = (await page.locator('body').innerText()).slice(0, 300);
  check(`${label} Quant ID accepts the sign-in request`, url.hostname === 'id.quantmail.in' && !/invalid_(client|redirect|request|scope)|redirect_uri/i.test(url.search + text), url.hostname + url.pathname);
  await page.screenshot({ path: `${OUT}/quantid-${label}.png` });
  await context.close();
}

await browser.close();
console.log(`${failed} failed`);
process.exit(failed ? 1 : 0);
