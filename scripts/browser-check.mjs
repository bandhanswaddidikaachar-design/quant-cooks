// Browser checks against a running build. BASE=http://127.0.0.1:5173 node scripts/browser-check.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://127.0.0.1:5173';
let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`.trim());
};

const browser = await chromium.launch();

/** A browser that already holds a session signed with the test server's key. */
async function signedIn(viewport) {
  const context = await browser.newContext({ viewport });
  await context.addCookies([{ name: 'qc_session', value: readFileSync(process.env.TOKEN_FILE, 'utf8'), url: BASE }]);
  await context.addInitScript(() => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    localStorage.setItem('quantcooks.session', JSON.stringify({ sub: 'test-user', name: 'Test User', email: 'test@example.com', exp, createdAt: Date.now() }));
  });
  return context;
}

/** Signs with the test server's key, as Quant ID would for this nonce. */
async function idToken(nonce) {
  const jwk = JSON.parse(readFileSync(`${process.env.TOKEN_FILE}.key`, 'utf8'));
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const b64 = (v) => Buffer.from(v).toString('base64url');
  const input = `${b64(JSON.stringify({ alg: 'ES256', kid: 'test' }))}.${b64(JSON.stringify({
    iss: 'https://id.quantmail.in/oidc', aud: 'quantcooks', sub: 'flow-user', name: 'Flow User', nonce,
    exp: Math.floor(Date.now() / 1000) + 3600,
  }))}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(input));
  return `${input}.${b64(new Uint8Array(signature))}`;
}

// The whole sign-in, with Quant ID played by the test: button, authorize,
// callback, code exchange, session cookie, back to the page that was asked for.
for (const [width, height] of [[1366, 850], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  let nonce = '';
  const json = (route, body) =>
    route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
  await context.route('https://id.quantmail.in/oidc/**', async (route) => {
    const url = new URL(route.request().url());
    const issuer = 'https://id.quantmail.in/oidc';
    if (url.pathname.endsWith('/openid-configuration')) {
      return json(route, { issuer, authorization_endpoint: `${issuer}/auth`, token_endpoint: `${issuer}/token`, jwks_uri: `${issuer}/jwks` });
    }
    if (url.pathname.endsWith('/token')) return json(route, { id_token: await idToken(nonce) });
    nonce = url.searchParams.get('nonce');
    const back = `${url.searchParams.get('redirect_uri')}?code=test-code&state=${url.searchParams.get('state')}`;
    return route.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(back)})</script>` });
  });
  const page = await context.newPage();
  await page.goto(`${BASE}/photo`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue with QuantID' }).click();
  await page.waitForURL(`${BASE}/photo`, { timeout: 20000 }).catch(() => {});
  check(`sign-in returns to /photo at ${width}`, page.url() === `${BASE}/photo`, page.url());
  const cookie = (await context.cookies()).find((c) => c.name === 'qc_session');
  check(`session cookie is HttpOnly at ${width}`, Boolean(cookie?.httpOnly));
  // Signing out must close the gate again.
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.waitForURL(`${BASE}/`, { timeout: 15000 }).catch(() => {});
  await page.goto(`${BASE}/photo`, { waitUntil: 'networkidle' });
  check(`sign-out closes the gate at ${width}`, new URL(page.url()).pathname === '/signin', page.url());
  await context.close();
}

for (const [width, height] of [[1366, 850], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  for (const path of ['/film', '/editor', '/projects']) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    check(`signed out ${path} asks to sign in at ${width}`, new URL(page.url()).pathname === '/signin', page.url());
  }
  // In-app navigation must be gated too, not only page loads.
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Open the video editor' }).click();
  await page.waitForURL(/signin/, { timeout: 15000 }).catch(() => {});
  check(`signed out in-app click is gated at ${width}`, new URL(page.url()).pathname === '/signin', page.url());
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`sign-in page fits at ${width}`, scroll <= 0, `${scroll}px`);
  await context.close();

  const member = await signedIn({ width, height });
  const inside = await member.newPage();
  const errors = [];
  inside.on('pageerror', (e) => errors.push(String(e)));
  await inside.goto(BASE + '/', { waitUntil: 'networkidle' });
  check(`signed in home names the account at ${width}`, (await inside.locator('#your-projects').innerText()).includes('Test User'));
  await inside.getByRole('link', { name: 'Open the video editor' }).click();
  await inside.waitForTimeout(3000);
  check(`signed in reaches the editor at ${width}`, new URL(inside.url()).pathname === '/editor', inside.url());
  await inside.goto(BASE + '/film', { waitUntil: 'networkidle' });
  check(`signed in reaches /film at ${width}`, new URL(inside.url()).pathname === '/film', inside.url());
  check(`no page errors at ${width}`, errors.length === 0, errors.join(' | '));
  await member.close();
}

{
  const context = await signedIn({ width: 1366, height: 850 });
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