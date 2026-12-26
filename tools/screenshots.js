/* Erzeugt echte Screenshots der App (Laden 1.1.0) in einem Headless-Browser.
   Aufruf: node tools/screenshots.js http://127.0.0.1:8765/index.html docs
   Braucht das npm-Paket "playwright-core" und ein installiertes Chrome/Chromium. */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright-core');

const base = process.argv[2] || 'http://127.0.0.1:8765/index.html';
const outDir = process.argv[3] || 'docs';

async function launch() {
  const args = ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'];
  const tries = [
    { channel: 'chrome' },
    { executablePath: '/usr/bin/google-chrome' },
    { executablePath: '/usr/bin/google-chrome-stable' },
    {}
  ];
  let last;
  for (const opt of tries) {
    try { return await chromium.launch(Object.assign({ args }, opt)); } catch (e) { last = e; }
  }
  throw last;
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await launch();
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'de-DE'
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', function (e) { errors.push(String(e)); });
  page.on('console', function (m) { if (m.type() === 'error') errors.push(m.text()); });

  async function waitImgs() {
    await page.waitForFunction(function () {
      const imgs = Array.from(document.images);
      return imgs.length > 0 && imgs.every(function (i) { return i.complete && i.naturalWidth > 0; });
    }, null, { timeout: 15000 });
    await page.waitForTimeout(350);
  }
  async function shot(name) {
    await page.screenshot({ path: path.join(outDir, name) });
    console.log('shot', name);
  }

  await page.goto(base, { waitUntil: 'load' });
  await waitImgs();
  const loaded = await page.evaluate(function () {
    return Array.from(document.querySelectorAll('.card img')).filter(function (i) { return i.complete && i.naturalWidth > 0; }).length;
  });
  console.log('cards', await page.locator('.card').count(), '| card images loaded', loaded);
  await shot('shot-01-start.png');

  await page.locator('.card .btn-open').first().click();
  await waitImgs();
  await shot('shot-02-detail.png');

  await page.locator('[data-edit]').click();
  await page.waitForTimeout(350);
  await page.fill('#fPrice', '777,77');
  await page.fill('#fMrp', '999,00');
  await shot('shot-03-preis.png');

  await page.locator('#sheetPanel [data-del]').click();
  await page.waitForTimeout(350);
  await shot('shot-04-loeschen.png');
  await page.locator('#sheetPanel [data-close]').first().click();
  await page.waitForTimeout(300);

  await page.locator('.tab[data-view="bao"]').click();
  await waitImgs();
  await shot('shot-05-bestellungen.png');

  await page.locator('.order-card .order-status').first().click();
  await waitImgs();
  await shot('shot-06-status.png');
  await page.locator('#sheetPanel [data-st="Versand wird vorbereitet"]').click();
  await page.waitForTimeout(2300);
  await shot('shot-07-status-neu.png');

  await page.locator('.tab[data-view="list"]').click();
  await page.locator('#menuBtn').click();
  await page.waitForTimeout(350);
  await page.locator('#themeToggle').click();
  await page.waitForTimeout(2300);
  await page.locator('#drawerClose').click();
  await page.waitForTimeout(350);
  await page.evaluate(function () { window.scrollTo(0, 0); });
  await waitImgs();
  await shot('shot-08-dark.png');

  console.log('errors', errors.length, errors.slice(0, 4).join(' | '));
  await browser.close();
  if (errors.length) process.exitCode = 1;
})().catch(function (e) { console.error(e); process.exit(1); });
