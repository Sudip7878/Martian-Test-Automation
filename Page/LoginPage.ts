import type { Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/auth/login');
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.getByLabel(/username|email/i).fill(username);
    await this.page.getByRole('textbox', { name: /password/i }).fill(password);
    await this.page
      .getByRole('button', {
        name: /log ?in|sign ?in|submit|access cockpit/i,
      })
      .click();
  }
}