/** A re-rendered workbench select gets focus back after keyboard use, never after touch:
 *  iOS Safari reopens the native picker whenever a select is focused, even from script. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, realpath} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname.split('/').some(part => part.startsWith('.') || part === 'node_modules')) throw new Error('Private path');
    const file = await realpath(resolve(root, '.' + pathname));
    if (!file.startsWith(root + sep)) throw new Error('Traversal');
    res.setHeader('Content-Type', ({'.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json'})[extname(file)] ?? 'text/plain');
    res.end(await readFile(file));
  } catch { res.writeHead(404).end('Not found'); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const base = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  browser = await chromium.launch({headless: true, ...(process.env.PLAYWRIGHT_CHANNEL ? {channel: process.env.PLAYWRIGHT_CHANNEL} : {})});
  const context = await browser.newContext({viewport: {width: 390, height: 844}, hasTouch: true});
  await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + '/apps/studio/index.html');
  const collection = page.getByLabel('Collection', {exact: true});
  await collection.waitFor();
  const options = await collection.locator('option').evaluateAll(nodes => nodes.map(node => node.value));
  assert.ok(options.length >= 3, 'needs at least three collections to switch between');
  const change = (pointerType, value) => page.evaluate(([kind, next]) => {
    const select = document.querySelector('select[data-wb-focus="select:Collection"]');
    select.focus();
    if (kind) select.dispatchEvent(new PointerEvent('pointerdown', {pointerType: kind, bubbles: true}));
    else select.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true}));
    select.value = next;
    select.dispatchEvent(new Event('change', {bubbles: true}));
    const now = document.querySelector('select[data-wb-focus="select:Collection"]');
    return {replaced: now !== select, value: now.value, focused: document.activeElement === now};
  }, [pointerType, value]);
  const touched = await change('touch', options[1]);
  assert.deepEqual(touched, {replaced: true, value: options[1], focused: false});
  const keyed = await change(null, options[2]);
  assert.deepEqual(keyed, {replaced: true, value: options[2], focused: true});
  const mouse = await change('mouse', options[0]);
  assert.deepEqual(mouse, {replaced: true, value: options[0], focused: true});
  assert.deepEqual(errors, []);
  console.log('PASS: select focus restores after keyboard and mouse changes, not after touch.');
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
