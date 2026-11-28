// Screenshot loop for TOKEN LAUNCH RADAR: the same 3 deterministic shots
// every round, 1440x900 JPEG, so the critic loop compares like with like.
// Usage: node scripts/shoot.mjs [--port 8092] [--out screenshots]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { access, stat } from 'node:fs/promises';

const require = createRequire('/home/hatch/workspace/cakrawala-flight-game/scripts/package.json');
const { chromium } = require('playwright-core');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex === -1 ? 8092 : Number(args[portIndex + 1]);
const outIndex = args.indexOf('--out');
const outDir = outIndex === -1 ? join(root, 'screenshots') : args[outIndex + 1];
const base = `http://127.0.0.1:${port}`;
const shots = [
  { name: '1-board.jpg', query: 'dashboard/index.html?shot=board' },
  { name: '2-detail.jpg', query: 'dashboard/index.html?shot=detail' },
  { name: '3-filtered.jpg', query: 'dashboard/index.html?shot=filtered' },
  { name: '4-watchlist.jpg', query: 'dashboard/index.html?shot=watchlist' },
];

async function findChrome() {
  const home = process.env.HOME;
  const candidates = [
    `${home}/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome`,
    `${home}/.cache/ms-playwright/chromium_headless_shell-1254/chrome-linux/headless_shell`,
  ];
  for (const c of candidates) {
    try { await access(c); return c; } catch { /* next */ }
  }
  return undefined;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForServer(tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(`${base}/dashboard/index.html`);
      if (res.ok) return true;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  return false;
}

const server = spawn('node', ['scripts/serve.mjs', '--port', String(port)], { cwd: root, stdio: 'ignore' });
try {
  if (!(await waitForServer())) throw new Error('serve.mjs did not answer');
  const executablePath = await findChrome();
  const browser = await chromium.launch({
    executablePath,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  for (const shot of shots) {
    await page.goto(`${base}/${shot.query}`, { waitUntil: 'load', timeout: 30000 });
    await sleep(1500);
    await page.screenshot({ path: join(outDir, shot.name), type: 'jpeg', quality: 75 });
    const state = await page.evaluate(() => window.__radar?.state() ?? null);
    const size = (await stat(join(outDir, shot.name))).size;
    console.log(shot.name, `${(size / 1024).toFixed(0)} KiB`, JSON.stringify(state));
  }
  await browser.close();
  if (errors.length > 0) {
    console.error('PAGE ERRORS:', errors);
    process.exit(1);
  }
  console.log('SHOTS DONE');
} finally {
  server.kill();
}
