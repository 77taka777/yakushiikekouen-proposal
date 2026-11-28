import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { test } from 'node:test';
import handleSite from '../api/site.js';
import { makeCredentials } from './credentials.mjs';

test('ID・パスワードと公開対象ファイルの制限', async () => {
  const server = createServer(handleSite).listen(0, '127.0.0.1');
  const previous = process.env.PORTAL_AUTH_VERIFIER;
  try {
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    const credential = makeCredentials();
    const headers = { Authorization: `Basic ${Buffer.from(`${credential.username}:${credential.password}`).toString('base64')}` };
    const open = (path, options) => fetch(base + path, options);
    delete process.env.PORTAL_AUTH_VERIFIER;
    assert.equal((await open('/')).status, 503);
    process.env.PORTAL_AUTH_VERIFIER = credential.verifier;
    for (const path of ['/', '/style.css', '/app.js', '/seed.js', '/sources.js', '/hero.jpg', '/api/site?asset=seed.js', '/site/index.html']) {
      const response = await open(path);
      assert.equal(response.status, 401, path);
      assert.match(response.headers.get('www-authenticate'), /^Basic /);
      assert.match(response.headers.get('cache-control'), /no-store/);
    }
    const wrong = { Authorization: `Basic ${Buffer.from(`${credential.username}:invalid`).toString('base64')}` };
    assert.equal((await open('/', { headers: wrong })).status, 401);
    const page = await open('/', { headers });
    assert.equal(page.status, 200);
    assert.match(await page.text(), /薬師池公園の活用提案/);
    for (const [path, type] of [['/style.css', 'text/css'], ['/app.js', 'text/javascript'], ['/seed.js', 'text/javascript'], ['/sources.js', 'text/javascript'], ['/hero.jpg', 'image/jpeg'], ['/api/site?asset=hero.jpg', 'image/jpeg']]) {
      const response = await open(path, { headers });
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get('content-type')?.split(';')[0], type);
      assert.ok((await response.arrayBuffer()).byteLength > 0);
    }
    for (const path of ['/site/index.html', '/api/site?asset=../.env', '/api/site?asset=constructor', '/package.json', '/.env']) assert.equal((await open(path, { headers })).status, 404, path);
    const head = await open('/hero.jpg', { method: 'HEAD', headers });
    assert.equal(head.status, 200);
    assert.equal((await head.arrayBuffer()).byteLength, 0);
    assert.equal((await open('/', { method: 'POST', headers })).status, 405);
  } finally {
    if (previous === undefined) delete process.env.PORTAL_AUTH_VERIFIER;
    else process.env.PORTAL_AUTH_VERIFIER = previous;
    await new Promise(resolve => server.close(resolve));
  }
});
