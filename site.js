import { scrypt, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const assets = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['style.css', 'text/css; charset=utf-8'],
  ['app.js', 'text/javascript; charset=utf-8'],
  ['seed.js', 'text/javascript; charset=utf-8'],
  ['sources.js', 'text/javascript; charset=utf-8'],
  ['hero.jpg', 'image/jpeg']
]);

function readVerifier(value) {
  const match = /^scrypt:([0-9a-f]{32}):([0-9a-f]{64})$/.exec(value ?? '');
  return match ? { salt: Buffer.from(match[1], 'hex'), hash: Buffer.from(match[2], 'hex') } : null;
}

async function authorized(header, verifier) {
  if (typeof header !== 'string' || header.length > 1024) return false;
  const match = /^Basic ([a-z0-9+/]+={0,2})$/i.exec(header);
  if (!match) return false;
  const candidate = Buffer.from(match[1], 'base64');
  if (!candidate.includes(58)) return false;
  const hash = await derive(candidate, verifier.salt, verifier.hash.length);
  return timingSafeEqual(hash, verifier.hash);
}

function assetName(requestUrl) {
  const url = new URL(requestUrl ?? '/', 'http://localhost');
  if (url.pathname === '/') return 'index.html';
  if (/^\/api\/site(?:\.js)?\/?$/.test(url.pathname)) return url.searchParams.get('asset') ?? 'index.html';
  return url.pathname.slice(1);
}

function respond(req, res, status, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(req.method === 'HEAD' ? undefined : message);
}

export default async function handleSite(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary', 'Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");

  const verifier = readVerifier(process.env.PORTAL_AUTH_VERIFIER);
  if (!verifier) return respond(req, res, 503, '公開設定を準備中です。');

  if (!await authorized(req.headers.authorization, verifier)) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Yakushiike Planning", charset="UTF-8"');
    return respond(req, res, 401, 'ログインIDとパスワードを入力してください。');
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return respond(req, res, 405, 'この操作は利用できません。');
  }

  const name = assetName(req.url);
  const type = assets.get(name);
  if (!type) return respond(req, res, 404, 'ページが見つかりません。');

  try {
    const body = await readFile(new URL(`../site/${name}`, import.meta.url));
    res.statusCode = 200;
    res.setHeader('Content-Type', type);
    res.setHeader('Content-Length', body.length);
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    return respond(req, res, 500, 'ページの読み込みに失敗しました。');
  }
}
