# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: shop.spec.js >> Case 3: กดใช้โค้ดซ้ำ ต้องลดแค่ครั้งเดียว
- Location: tests\shop.spec.js:27:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('total')
Expected: "180 บาท"
Received: "160 บาท"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('total') with timeout 5000ms
  - waiting for getByTestId('total')
    14 × locator resolved to <span id="total" data-testid="total">160 บาท</span>
       - unexpected value "160 บาท"

```

```yaml
- text: 160 บาท
```

# Test source

```ts
  1  | const { test, expect } = require('@playwright/test');
  2  | const path = require('path');
  3  | const { pathToFileURL } = require('url');
  4  | 
  5  | let errors;
  6  | test.beforeEach(async ({ page }) => {
  7  |   errors = [];
  8  |   page.on('pageerror', (e) => errors.push(e.message));
  9  |   await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
  10 |   await page.waitForLoadState('networkidle');
  11 | });
  12 | 
  13 | const add = (page, name) => page.getByRole('button', { name: `หยิบ ${name}` }).click();
  14 | 
  15 | test('Case 1: หยิบสินค้า 2 ชิ้น ยอดรวมถูกต้อง', async ({ page }) => {
  16 |   await add(page, 'แก้วเซรามิก');
  17 |   await add(page, 'แก้วใส');
  18 |   await expect(page.getByTestId('total')).toHaveText('300 บาท');
  19 | });
  20 | 
  21 | test('Case 2: โค้ดผิด ต้องแจ้งเตือน', async ({ page }) => {
  22 |   await page.getByLabel('โค้ดส่วนลด').fill('WRONG');
  23 |   await page.getByRole('button', { name: 'ใช้โค้ด' }).click();
  24 |   await expect(page.getByRole('status')).toHaveText('โค้ดไม่ถูกต้อง');
  25 | });
  26 | 
  27 | test('Case 3: กดใช้โค้ดซ้ำ ต้องลดแค่ครั้งเดียว', async ({ page }) => {
  28 |   await add(page, 'แก้วเซรามิก');
  29 |   await page.getByLabel('โค้ดส่วนลด').fill('SAVE10');
  30 |   await page.getByRole('button', { name: 'ใช้โค้ด' }).click();
  31 |   await expect(page.getByTestId('total')).toHaveText('180 บาท');
  32 |   await page.getByRole('button', { name: 'ใช้โค้ด' }).click();
> 33 |   await expect(page.getByTestId('total')).toHaveText('180 บาท');
     |                                           ^ Error: expect(locator).toHaveText(expected) failed
  34 | });
  35 | 
  36 | test('Case 4: ลบชิ้นสุดท้าย ตะกร้าต้องว่างและไม่มี error', async ({ page }) => {
  37 |   await add(page, 'แก้วใส');
  38 |   await page.getByRole('button', { name: 'ลบ แก้วใส' }).click();
  39 |   await expect.soft(page.getByTestId('cart')).toHaveText('ตะกร้าว่าง');
  40 |   expect(errors).toEqual([]);
  41 | });
  42 | 
```