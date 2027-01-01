// ขั้นสำรวจตามสกิล: เปิดหน้า รอให้นิ่ง ถ่ายภาพ แล้วดูว่ามีอะไรให้กดบ้าง
const { chromium } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.on('console', (m) => console.log('[console]', m.text()));
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));

  await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /^หยิบ/ }).first().waitFor();
  await page.screenshot({ path: path.join(__dirname, 'recon.png'), fullPage: true });

  for (const b of await page.getByRole('button').all())
    console.log('ปุ่ม:', (await b.getAttribute('aria-label')) || (await b.innerText()));
  for (const i of await page.locator('input').all())
    console.log('ช่องกรอก:', await i.getAttribute('id'));
  await browser.close();
})();
