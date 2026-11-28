import { createServer } from 'node:http';
import { loadEnvFile } from 'node:process';
import handleSite from '../api/site.js';

try { loadEnvFile('.env.local'); }
catch (error) { if (error.code !== 'ENOENT') throw error; }

const port = Number(process.env.PORT ?? 4173);
createServer(handleSite).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
