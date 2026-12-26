// The built server bundle behind a plain Node server, as in production, with one
// difference: Quant ID's key download is answered with a throwaway test key, so
// signed-in pages can be checked without real credentials. Test use only.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const realProcess = process;
const DIST = fileURLToPath(new URL('../apps/web/dist/', import.meta.url));
const b64 = (value) => Buffer.from(value).toString('base64url');

export async function loadWorker() {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid: 'test', alg: 'ES256', use: 'sig' };
  const realFetch = globalThis.fetch;
  globalThis.fetch = (input, init) =>
    String(input?.url ?? input) === 'https://id.quantmail.in/oidc/jwks'
      ? Promise.resolve(Response.json({ keys: [jwk] }))
      : realFetch(input, init);

  const head = b64(JSON.stringify({ alg: 'ES256', kid: 'test' }));
  const body = b64(JSON.stringify({
    iss: 'https://id.quantmail.in/oidc', aud: 'quantcooks', sub: 'test-user',
    name: 'Test User', email: 'test@example.com', exp: Math.floor(Date.now() / 1000) + 3600,
  }));
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' }, privateKey, new TextEncoder().encode(`${head}.${body}`));

  const worker = (await import('../apps/web/dist/server/index.js')).default;
  const privateJwk = await crypto.subtle.exportKey('jwk', privateKey);
  return { worker, token: `${head}.${body}.${b64(new Uint8Array(signature))}`, privateJwk };
}

const TYPES = { js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', webmanifest: 'application/manifest+json' };

async function serve(port) {
  const { worker, token, privateJwk } = await loadWorker();
  if (realProcess.env.TOKEN_FILE) {
    writeFileSync(realProcess.env.TOKEN_FILE, token);
    // Throwaway key, so the browser check can play Quant ID's token endpoint.
    writeFileSync(`${realProcess.env.TOKEN_FILE}.key`, JSON.stringify(privateJwk));
  }
  http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const type = TYPES[url.pathname.split('.').pop()];
    if (type && !url.pathname.includes('..')) {
      try {
        const data = await readFile(`${DIST}client${url.pathname}`);
        res.writeHead(200, { 'content-type': type });
        return res.end(data);
      } catch {
        // not a static file
      }
    }
    const headers = new Headers();
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      try { headers.append(req.rawHeaders[i], req.rawHeaders[i + 1]); } catch { /* hop header */ }
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const response = await worker.fetch(
      new Request(url, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined }),
      realProcess.env,
      { waitUntil() {}, passThroughOnException() {} },
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }).listen(port, '127.0.0.1');
}

if (realProcess.argv[1] === fileURLToPath(import.meta.url)) await serve(Number(realProcess.env.PORT ?? 5173));
