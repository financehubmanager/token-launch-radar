// Headless load + interaction check for TOKEN LAUNCH RADAR.
// Serves out/, opens the dashboard in Chromium, fails loudly on console or
// page errors, a blank table, or controls that do nothing. Usage:
//   node scripts/check.mjs [--port 8092]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { access } from 'node:fs/promises';

const require = createRequire('/home/hatch/workspace/cakrawala-flight-game/scripts/package.json');
const { chromium } = require('playwright-core');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex === -1 ? 8092 : Number(args[portIndex + 1]);
const base = `http://127.0.0.1:${port}`;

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
const failures = [];
try {
  if (!(await waitForServer())) {
    failures.push('serve.mjs did not answer');
    throw new Error('no server');
  }
  const executablePath = await findChrome();
  const browser = await chromium.launch({
    executablePath,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => {
    if (!req.url().endsWith('/favicon.ico')) errors.push(`requestfailed: ${req.url()} ${req.failure()?.errorText}`);
  });
  page.on('request', (req) => {
    const url = req.url();
    if (/^https?:\/\//.test(url) && !url.startsWith(base)) errors.push(`external request: ${url}`);
  });

  await page.goto(`${base}/dashboard/index.html?shot=board`, { waitUntil: 'load', timeout: 30000 });
  await sleep(1200);
  const boot = await page.evaluate(() => window.__radar?.state() ?? null);
  console.log('BOOT', JSON.stringify(boot));
  if (!boot) failures.push('window.__radar missing');
  if (boot && boot.rows < 100) failures.push(`board has ${boot.rows} rows, need >= 100`);
  if (boot && boot.shown < 10) failures.push(`only ${boot.shown} rows shown`);
  if (boot && boot.topImplied <= 0) failures.push('top implied value is not positive');
  const rowCount = await page.evaluate(() => document.querySelectorAll('#rows tr').length);
  if (rowCount < 10) failures.push(`table rendered ${rowCount} rows`);

  // Detail drawer: open the first farm plan, check the breakdown + steps render.
  await page.click('#rows tr:first-child button.farmbtn');
  await sleep(400);
  const detail = await page.evaluate(() => {
    const d = document.getElementById('detail');
    return {
      open: !document.getElementById('drawer').hidden,
      text: d.innerText,
      steps: d.querySelectorAll('.steps li').length,
    };
  });
  console.log('DETAIL', JSON.stringify({ open: detail.open, steps: detail.steps, head: detail.text.slice(0, 120) }));
  if (!detail.open) failures.push('detail drawer did not open');
  if (detail.steps !== 7) failures.push(`detail shows ${detail.steps} farm steps, expected 7`);
  if (!/how the value is built/i.test(detail.text)) failures.push('detail lacks the value breakdown');
  await page.keyboard.press('Escape');
  await sleep(200);

  // Filter: category Lending narrows the board and keeps rows.
  await page.selectOption('#cat', 'Lending');
  await sleep(400);
  const filtered = await page.evaluate(() => window.__radar.state());
  console.log('FILTERED', JSON.stringify(filtered));
  if (filtered.rows >= boot.rows) failures.push('category filter did not narrow the board');
  if (filtered.rows < 5) failures.push(`Lending filter left only ${filtered.rows} rows`);
  await page.selectOption('#cat', '');
  await sleep(300);

  // Sort by growth changes the top row.
  const topBefore = await page.evaluate(() => document.querySelector('#rows tr:first-child .pname')?.textContent);
  await page.selectOption('#sort', 'growth');
  await sleep(400);
  const topAfter = await page.evaluate(() => document.querySelector('#rows tr:first-child .pname')?.textContent);
  console.log('SORT', JSON.stringify({ before: topBefore, after: topAfter }));
  if (topBefore === topAfter) failures.push('sort by growth did not change the top row');
  await page.selectOption('#sort', 'implied');
  await sleep(300);

  // Model sandbox: raising the base multiple raises the top implied value.
  const impBefore = await page.evaluate(() => window.__radar.state().topImplied);
  await page.evaluate(() => {
    const s = document.getElementById('sBase');
    s.value = '0.50';
    s.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await sleep(400);
  const impAfter = await page.evaluate(() => window.__radar.state().topImplied);
  console.log('SANDBOX', JSON.stringify({ before: impBefore, after: impAfter }));
  if (!(impAfter > impBefore)) failures.push(`sandbox did not raise implied value (${impBefore} -> ${impAfter})`);

  // Live view tab renders the reference table.
  await page.click('#tabLive');
  await sleep(400);
  const live = await page.evaluate(() => ({
    rows: document.querySelectorAll('#liverows tr').length,
    hidden: document.getElementById('liveview').hidden,
  }));
  console.log('LIVE', JSON.stringify(live));
  if (live.hidden || live.rows < 10) failures.push(`live view shows ${live.rows} rows`);
  await page.click('#tabBoard');
  await sleep(200);

  // Shot modes must all boot without errors.
  for (const shot of ['board', 'detail', 'filtered']) {
    await page.goto(`${base}/dashboard/index.html?shot=${shot}`, { waitUntil: 'load', timeout: 30000 });
    await sleep(1000);
    const st = await page.evaluate(() => window.__radar?.state() ?? null);
    console.log(`SHOT ${shot}`, JSON.stringify(st));
    if (!st) failures.push(`shot ${shot} did not render the board`);
    else if (shot === 'filtered' ? st.rows < 5 : st.rows < 100) failures.push(`shot ${shot} rendered only ${st.rows} rows`);
    if (shot === 'detail' && !st.selected) failures.push('shot detail did not open a protocol');
  }
  if (errors.length > 0) failures.push(...errors);
  await browser.close();
} finally {
  server.kill();
}

if (failures.length > 0) {
  console.error(`\nCHECK FAILED (${failures.length}):`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('\nCHECK PASSED');
