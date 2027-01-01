import type { Page } from '@playwright/test'

const API = 'http://localhost:5123/api'

// บัญชีสมมติ ใช้ได้เฉพาะกับ API จำลองในไฟล์นี้
export const USER = { username: 'demo', password: 'demo-pass-1' }
export const WRONG_PASSWORD_TEXT = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'

/** ตอบแทน Backend เพื่อให้เทสรันได้โดยไม่ต้องเปิด Backend และไม่แตะข้อมูลจริง */
export async function mockApi(page: Page) {
  await page.route(`${API}/**`, async (route) => {
    const request = route.request()
    const reply = (status: number, body: unknown) =>
      route.fulfill({
        status,
        json: body,
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      })

    if (request.method() === 'OPTIONS') return reply(200, {})

    switch (request.url().replace(API, '')) {
      case '/Auth/CanRegister':
        return reply(200, true)
      case '/Auth/Login': {
        const { username, password } = request.postDataJSON()
        return username === USER.username && password === USER.password
          ? reply(200, { accessToken: 'mock-token' })
          : reply(401, WRONG_PASSWORD_TEXT)
      }
      case '/Product/GetAllProducts':
      case '/Category/GetAllCategories':
      case '/Sale':
        return reply(200, [])
      default:
        return reply(404, 'ไม่มีใน API จำลอง')
    }
  })
}

/** จำลองว่าไม่ได้เปิด Backend */
export const backendDown = (page: Page) => page.route(`${API}/**`, (route) => route.abort())

/** จำลองว่า token หมดอายุ: ทุกคำขอได้ 401 */
export const expireToken = (page: Page) =>
  page.route(`${API}/**`, (route) =>
    route.fulfill({
      status: route.request().method() === 'OPTIONS' ? 200 : 401,
      json: 'หมดอายุ',
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
    }),
  )
