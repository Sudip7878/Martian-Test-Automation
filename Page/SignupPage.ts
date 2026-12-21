import { expect, type Page } from '@playwright/test';

export class SignupPage {
  constructor(private readonly page: Page) {}

  async openFromHome(): Promise<void> {
    await this.page.goto('/');
    await this.page.getByRole('link', { name: /^sign up$/i }).click();
    await expect(
      this.page.getByRole('heading', { name: 'Enter your invite code' }),
    ).toBeVisible();
  }

  async verifyInviteAndChooseFan(inviteCode: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Invite code' }).fill(inviteCode);
    await this.page.getByRole('button', { name: 'Verify & continue' }).click();
    await expect(
      this.page.getByRole('heading', { name: 'Choose your Martian Type' }),
    ).toBeVisible();

    await this.page.getByRole('radio', { name: /Martian Fan/ }).check();
    await this.page
      .getByRole('button', { name: 'Continue as Martian Fan' })
      .click();
    await expect(
      this.page.getByRole('heading', { name: 'Personal information' }),
    ).toBeVisible();
  }

  async completePersonalInformation(fullName: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Full Name *' }).fill(fullName);

    const cityField = this.page.getByRole('textbox', {
      name: 'City / Location *',
    });
    await cityField.fill('New York');
    await this.page
      .getByRole('option', { name: /New York NY, USA/ })
      .click();

    await this.page.getByRole('button', { name: 'Month *' }).click();
    await this.page.getByRole('option', { name: 'January', exact: true }).click();
    await this.page.getByRole('button', { name: 'Day *' }).click();
    await this.page.getByRole('option', { name: '1', exact: true }).click();
    await this.page.getByRole('button', { name: 'Year *' }).click();
    await this.page.getByRole('option', { name: '1990', exact: true }).click();

    await this.page
      .getByRole('button', { name: 'Continue as Martian Fan' })
      .click();
    await expect(
      this.page.getByRole('heading', { name: 'Account & confirmation' }),
    ).toBeVisible();
  }

  async completeAccountInformation(
    handle: string,
    password: string,
    email: string,
    phoneNumber: string,
  ): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Your @handle *' }).fill(handle);
    await this.page
      .getByRole('textbox', { name: 'Create Password *' })
      .fill(password);
    await this.page.getByRole('textbox', { name: 'Email *' }).fill(email);
    await this.page
      .getByRole('textbox', { name: 'Phone number (Optional)' })
      .fill(phoneNumber);
    await this.page
      .getByRole('checkbox', { name: /I confirm I am 18 years of age or older/ })
      .check();
    await this.page
      .getByRole('checkbox', { name: 'I agree to the Terms of Service' })
      .check();
    await this.page
      .getByRole('checkbox', { name: 'I agree to the Privacy Policy' })
      .check();
    await this.page.getByRole('button', { name: 'Continue to follow vendors' }).click();
    await this.page.waitForTimeout(10_000);
    await expect(
      this.page.getByRole('heading', { name: 'Recommended to follow' }),
    ).toBeVisible();
  }

  async createAccountAndVerifyEmail(): Promise<void> {
    await this.page
      .getByRole('button', { name: 'Create account & verify email' })
      .click();
  }

  async submitEmailVerificationCode(code: string): Promise<void> {
    const codeField = this.page.getByRole('textbox', {
      name: /verification code|one.time code|otp/i,
    });
    if (await codeField.count()) {
      await codeField.fill(code);
    } else {
      const codeDigits = this.page.locator('input[maxlength="1"]');
      const digitCount = await codeDigits.count();
      if (digitCount !== code.length) {
        throw new Error('Could not find the email verification code fields.');
      }

      for (let index = 0; index < code.length; index += 1) {
        await codeDigits.nth(index).fill(code[index]);
      }
    }

    await this.page.getByRole('button', { name: /verify.*continue/i }).click();
    await expect(
      this.page.getByRole('button', { name: /enter the cockpit/i }),
    ).toBeVisible();
  }
}