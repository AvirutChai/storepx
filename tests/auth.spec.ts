import { expect, test } from '@playwright/test'
import { USER, WRONG_PASSWORD_TEXT, backendDown, expireToken, mockApi } from './mockApi'
import { LoginPage } from './pages/LoginPage'

let loginPage: LoginPage

test.beforeEach(async ({ page }) => {
  await mockApi(page)
  loginPage = new LoginPage(page)
})

test.describe('เข้าสู่ระบบ', () => {
  test.beforeEach(() => loginPage.goto())

  test('Case 1: ไม่กรอกอะไร ต้องเตือนทั้งสองช่อง', async ({ page }) => {
    await loginPage.loginButton.click()
    await expect(page.getByText('กรุณากรอกชื่อผู้ใช้')).toBeVisible()
    await expect(page.getByText('กรุณากรอกรหัสผ่าน')).toBeVisible()
  })

  test('Case 2: รหัสผิด ต้องแสดงข้อความจาก Backend', async ({ page }) => {
    await loginPage.login(USER.username, 'wrong-pass')
    await expect(page.getByText(WRONG_PASSWORD_TEXT)).toBeVisible()
    await expect(page).toHaveURL('/LoginPage')
  })

  test('Case 3: รหัสถูก ต้องไปหน้าภาพรวม', async ({ page }) => {
    await loginPage.login(USER.username, USER.password)
    await expect(page).toHaveURL('/OverViewPage')
    await expect(page.getByRole('heading', { name: 'ภาพรวมร้านค้า PX' })).toBeVisible()
  })

  test('Case 4: Backend ปิดอยู่ ต้องบอกให้เปิด Backend', async ({ page }) => {
    await backendDown(page)
    await loginPage.login(USER.username, USER.password)
    await expect(page.getByText('เชื่อมต่อ Backend ไม่ได้ กรุณาเปิด Backend ก่อน')).toBeVisible()
    await expect(page).toHaveURL('/LoginPage')
  })
})

test.describe('สิทธิ์เข้าหน้าเว็บ', () => {
  for (const path of ['/OverViewPage', '/SellerPage']) {
    test(`Case 5: ยังไม่ Login เปิด ${path} ต้องกลับไปหน้า Login`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveURL('/LoginPage')
    })
  }

  test('Case 6: ยังไม่ Login เปิด /LayoutPage ต้องกลับไปหน้า Login', async ({ page }) => {
    await page.goto('/LayoutPage')
    await expect(page).toHaveURL('/LoginPage')
  })

  test('Case 7: token หมดอายุ ต้องกลับไปหน้า Login', async ({ page }) => {
    await loginPage.goto()
    await loginPage.login(USER.username, USER.password)
    await expect(page.getByRole('heading', { name: 'ภาพรวมร้านค้า PX' })).toBeVisible()

    await expireToken(page)
    await page.reload()
    await expect(page).toHaveURL('/LoginPage')
  })

  test('Case 8: ออกจากระบบแล้วกดย้อนกลับ ต้องยังอยู่หน้า Login', async ({ page }) => {
    await loginPage.goto()
    await loginPage.login(USER.username, USER.password)
    await expect(page).toHaveURL('/OverViewPage')

    await page.getByRole('button', { name: 'ออกจากระบบ' }).click()
    await expect(loginPage.loginButton).toBeVisible()

    await page.goBack()
    await expect(loginPage.loginButton).toBeVisible()
    await expect(page.getByText('ภาพรวมร้านค้า PX')).toBeHidden()
  })
})

test('Case 9: สมัครด้วยรหัสสั้นกว่า 8 ตัว ต้องเตือน', async ({ page }) => {
  await page.goto('/RegisterPage')
  await page.getByPlaceholder('ชื่อผู้ใช้').fill('newuser')
  await page.getByPlaceholder('รหัสผ่าน').fill('1234567')
  await page.getByRole('button', { name: 'สมัครสมาชิก' }).click()
  await expect(page.getByText('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')).toBeVisible()
  await expect(page).toHaveURL('/RegisterPage')
})

test('Case 10: เปิดที่อยู่ที่ไม่มี ต้องบอกว่าไม่พบหน้า', async ({ page }) => {
  await page.goto('/nope')
  await expect(page.getByText(/ไม่พบหน้า/)).toBeVisible()
})
