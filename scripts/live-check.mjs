// Browser checks and screenshots for the QuantCooks suite site. Run on quantzing only.
import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://127.0.0.1:4317';
const OUT = process.env.OUT ?? '.';
const results = [];
const check = (name, ok, detail = '') => results.push(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`.trim());

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function open(path, { width, height, mobile = false, reduced = false, device = 8 }) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  // The server has one core, which would always select the poster. Set the hints under test.
  await context.addInitScript((n) => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => n });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => n });
  }, device);
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  const response = await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2500);
  return { context, page, errors, status: response.status() };
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

/** Scroll through so reveal blocks show in the full-page shot. */
async function scrollAll(page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 400) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(350);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
}

for (const [label, size] of [
  ['desktop', { width: 1366, height: 850 }],
  ['mobile', { width: 390, height: 844, mobile: true }],
]) {
  const { context, page, errors, status } = await open('/', size);
  check(`${label} home status`, status === 200, String(status));
  check(`${label} 17 cards`, (await page.locator('a.qc-card').count()) === 17);
  await page.locator('.qc-stage-live').waitFor({ timeout: 60000 }).catch(() => {});
  check(`${label} 3D live`, (await page.locator('.qc-stage-live').count()) === 1);
  await page.waitForTimeout(1500);
  check(`${label} no sideways scroll`, (await overflow(page)) <= 0, `${await overflow(page)}px`);
  await page.screenshot({ path: `${OUT}/home-${label}.png` });
  await scrollAll(page);
  // What matters: a block is visible whenever it is on screen, even after a fast scroll skipped it.
  for (const block of await page.$$('.qc-hidden')) {
    await block.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1500);
  const stuck = await page.locator('.qc-hidden').evaluateAll((n) => n.map((e) => `${(e.id || e.textContent).slice(0, 30)} top=${Math.round(e.getBoundingClientRect().top + scrollY)} h=${e.offsetHeight}`));
  check(`${label} all blocks revealed`, stuck.length === 0, stuck.join(', '));
  const weight = await page.evaluate(() => performance.getEntriesByType('resource').reduce((a, r) => { const k = r.initiatorType; a[k] = (a[k] || 0) + r.encodedBodySize; a.total = (a.total || 0) + r.encodedBodySize; return a; }, {}));
  results.push(`INFO ${label} home bytes ${JSON.stringify(weight)}`);
  const files = await page.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.encodedBodySize > 8000).map((r) => r.name.replace(location.origin, '').slice(0, 70) + ' ' + r.encodedBodySize));
  results.push(`INFO ${label} large files ${files.join(' | ')}`);
  await page.screenshot({ path: `${OUT}/home-${label}-full.png`, fullPage: true });
  check(`${label} home console clean`, errors.length === 0, errors.join(' | '));
  await context.close();

  for (const slug of ['film', 'photo']) {
    const tool = await open(`/${slug}`, size);
    check(`${label} /${slug} status`, tool.status === 200, String(tool.status));
    check(`${label} /${slug} browser button`, (await tool.page.locator('.qc-platforms a[href="/editor"]').count()) === (slug === 'film' ? 1 : 0));
    check(`${label} /${slug} no sideways scroll`, (await overflow(tool.page)) <= 0);
    check(`${label} /${slug} console clean`, tool.errors.length === 0, tool.errors.join(' | '));
    await tool.page.screenshot({ path: `${OUT}/${slug}-${label}.png`, fullPage: true });
    await tool.context.close();
  }
}

{
  const { context, page } = await open('/', { width: 390, height: 844, mobile: true, device: 2 });
  check('weak phone keeps the poster', (await page.locator('.qc-stage-live').count()) === 0 && (await page.locator('.qc-poster').isVisible()));
  await page.screenshot({ path: `${OUT}/home-weak-phone.png` });
  await context.close();
}
{
  const { context, page } = await open('/', { width: 1366, height: 850, reduced: true });
  await page.locator('.qc-stage-live').waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  const a = await page.locator('.qc-stage').screenshot();
  await page.waitForTimeout(1500);
  const b = await page.locator('.qc-stage').screenshot();
  check('reduced motion: hero does not move', a.equals(b));
  await page.screenshot({ path: `${OUT}/home-reduced-motion.png` });
  await context.close();
}
for (const [path, expected, status] of [['/video', '/film', 200], ['/nosuchtool', '/nosuchtool', 404], ['/projects', '/projects', 200], ['/editor', '/editor', 200]]) {
  const r = await open(path, { width: 1366, height: 850 });
  const at = new URL(r.page.url()).pathname;
  check(`route ${path}`, at === expected && r.status === status, `${r.status} ${at}`);
  await r.context.close();
}

{
  // A visitor opens the editor, a project is saved, and the home page lists it.
  const { context, page, errors } = await open('/editor', { width: 1366, height: 850 });
  await page.waitForTimeout(4000);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('quantcooks.projects.v1') || '[]').map((p) => p.id));
  const before = await saved();
  check('live editor saves a project', before.length >= 1, `${before.length} stored`);
  check('live editor console clean', errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: `${OUT}/editor-desktop.png` });
  await page.reload({ waitUntil: 'networkidle' });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.locator('#your-projects').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  check('home lists the saved project', (await page.locator('#your-projects .qc-projects a').count()) >= 1);
  check('project survives reload', (await saved()).includes(before[0]));
  await page.screenshot({ path: `${OUT}/home-projects.png` });
  await context.close();
}
{
  // Stop at the Quant ID page: no credentials are entered.
  const { context, page } = await open('/', { width: 390, height: 844, mobile: true });
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL(/id\.quantmail\.in|quantmail\.in/, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(3000);
  const url = new URL(page.url());
  const text = (await page.locator('body').innerText()).slice(0, 300).replace(/\s+/g, ' ');
  check('sign-in reaches Quant ID', url.hostname.endsWith('quantmail.in'), url.hostname + url.pathname);
  check('Quant ID accepts the client and redirect', !/invalid_(client|redirect|request|scope)|redirect_uri/i.test(url.search + text), text);
  await page.screenshot({ path: `${OUT}/signin-mobile.png` });
  await context.close();
}

await browser.close();
console.log(results.join('\n'));
console.log(`${results.filter((r) => r.startsWith('FAIL')).length} failed of ${results.length}`);
