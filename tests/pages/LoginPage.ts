import type { Page } from '@playwright/test'

export class LoginPage {
  readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  get usernameInput() { return this.page.getByPlaceholder('ชื่อผู้ใช้') }
  get passwordInput() { return this.page.getByPlaceholder('รหัสผ่าน') }
  get loginButton() { return this.page.getByRole('button', { name: 'เข้าสู่ระบบ' }) }

  async goto() {
    await this.page.goto('/LoginPage')
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username)
    await this.passwordInput.fill(password)
    await this.loginButton.click()
  }
}
