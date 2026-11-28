import { randomBytes, scryptSync } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export function makeCredentials(username = 'yakushiike') {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{2,39}$/.test(username)) throw new Error('IDは半角英数字で始め、半角英数字・ハイフン・アンダースコアで3〜40文字にしてください。');
  const password = randomBytes(24).toString('base64url');
  const salt = randomBytes(16);
  const hash = scryptSync(`${username}:${password}`, salt, 32);
  return { username, password, verifier: `scrypt:${salt.toString('hex')}:${hash.toString('hex')}` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const credential = makeCredentials(process.argv[2]);
  console.log(`ログインID　${credential.username}`);
  console.log(`パスワード　${credential.password}`);
  console.log(`PORTAL_AUTH_VERIFIER=${credential.verifier}`);
}
