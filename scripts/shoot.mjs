#!/usr/bin/env node
// npm run shoot -- <file.html or http(s) URL> --out <dir> [--sizes 1440x900,390x844] [--scroll 0,600]
//   [--hover <selector>] [--click <selector>] [--press <Key>] [--wait 900] [--reduced-motion]
// Drives the installed Chrome via playwright-core. Exit 1 on console/page errors or horizontal overflow.
import { chromium } from 'playwright-core';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' },
    sizes: { type: 'string', default: '1440x900,390x844' },
    scroll: { type: 'string', default: '0' },
    hover: { type: 'string' },
    click: { type: 'string' },
    press: { type: 'string' },
    wait: { type: 'string', default: '900' },
    'reduced-motion': { type: 'boolean', default: false },
  },
});
const file = positionals[0];
if (!file || !values.out) {
  console.error('usage: npm run shoot -- <file.html> --out <dir> [--sizes WxH,...] [--scroll y,...] [--hover sel] [--click sel] [--press Key] [--wait ms] [--reduced-motion]');
  process.exit(2);
}
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome']
  .filter(Boolean).find(p => existsSync(p));
if (!chrome) { console.error('Chrome not found; set CHROME_PATH'); process.exit(2); }

mkdirSync(values.out, { recursive: true });
const wait = Number(values.wait);
const shot = (page, name) => page.screenshot({ path: join(values.out, `${name}.jpg`), type: 'jpeg', quality: 60 });
const browser = await chromium.launch({ headless: true, executablePath: chrome });
const problems = [];
try {
  for (const size of values.sizes.split(',')) {
    const [width, height] = size.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: values['reduced-motion'] ? 'reduce' : 'no-preference' });
    page.on('pageerror', e => problems.push(`[${size}] page error: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`[${size}] console error: ${m.text()}`); });
    await page.goto(/^https?:\/\//.test(file) ? file : pathToFileURL(resolve(file)).href, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    for (const y of values.scroll.split(',').map(Number)) {
      await page.evaluate(v => window.scrollTo(0, v), y);
      await page.waitForTimeout(wait);
      await shot(page, `${size}-scroll${y}`);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) problems.push(`[${size}] horizontal overflow of ${overflow}px`);
    if (values.hover) { await page.hover(values.hover); await page.waitForTimeout(wait); await shot(page, `${size}-hover`); }
    if (values.click) { await page.click(values.click); await page.waitForTimeout(wait); await shot(page, `${size}-click`); }
    if (values.press) { await page.keyboard.press(values.press); await page.waitForTimeout(wait); await shot(page, `${size}-press`); }
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(problems.length ? problems.join('\n') : 'no errors');
process.exit(problems.length ? 1 : 0);
