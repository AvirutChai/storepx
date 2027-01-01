const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
  await page.waitForLoadState('networkidle');
});

const add = (page, name) => page.getByRole('button', { name: `หยิบ ${name}` }).click();

test('Case 1: หยิบสินค้า 2 ชิ้น ยอดรวมถูกต้อง', async ({ page }) => {
  await add(page, 'แก้วเซรามิก');
  await add(page, 'แก้วใส');
  await expect(page.getByTestId('total')).toHaveText('300 บาท');
});

test('Case 2: โค้ดผิด ต้องแจ้งเตือน', async ({ page }) => {
  await page.getByLabel('โค้ดส่วนลด').fill('WRONG');
  await page.getByRole('button', { name: 'ใช้โค้ด' }).click();
  await expect(page.getByRole('status')).toHaveText('โค้ดไม่ถูกต้อง');
});

test('Case 3: กดใช้โค้ดซ้ำ ต้องลดแค่ครั้งเดียว', async ({ page }) => {
  await add(page, 'แก้วเซรามิก');
  await page.getByLabel('โค้ดส่วนลด').fill('SAVE10');
  await page.getByRole('button', { name: 'ใช้โค้ด' }).click();
  await expect(page.getByTestId('total')).toHaveText('180 บาท');
  await page.getByRole('button', { name: 'ใช้โค้ด' }).click();
  await expect(page.getByTestId('total')).toHaveText('180 บาท');
});

test('Case 4: ลบชิ้นสุดท้าย ตะกร้าต้องว่างและไม่มี error', async ({ page }) => {
  await add(page, 'แก้วใส');
  await page.getByRole('button', { name: 'ลบ แก้วใส' }).click();
  await expect.soft(page.getByTestId('cart')).toHaveText('ตะกร้าว่าง');
  expect(errors).toEqual([]);
});
