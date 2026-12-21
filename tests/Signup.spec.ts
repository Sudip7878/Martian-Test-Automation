import { expect, test } from '@playwright/test';
import { SignupPage } from '../Page/SignupPage';
import { requiredEnv } from '../utils/LoginData';

interface RandomProfileResponse {
  results: Array<{
    name: { first: string; last: string };
  }>;
}

async function getRandomName(page: import('@playwright/test').Page): Promise<string> {
  const profileResponse = await page.request.get(
    'https://randomuser.me/api/?nat=us&inc=name&noinfo',
  );
  expect(profileResponse.ok()).toBeTruthy();

  const profileData = (await profileResponse.json()) as RandomProfileResponse;
  const profile = profileData.results[0];
  if (!profile) {
    throw new Error('Random profile service returned no name.');
  }

  return `${profile.name.first} ${profile.name.last}`;
}

async function readEmailVerificationCode(
  mailboxPage: import('@playwright/test').Page,
): Promise<string> {
  const message = mailboxPage.getByText(/martianlist|verify your email|verification/i).last();
  await expect(message).toBeVisible({ timeout: 90_000 });
  await message.click();

  let code: string | undefined;
  await expect
    .poll(
      async () => {
        const emailText = await mailboxPage.locator('body').innerText();
        const match =
          emailText.match(/(?:verification|security|email)\s+code\D{0,20}(\d{6})/i) ??
          emailText.match(/\b(\d{6})\b/);
        code = match?.[1];
        return code ?? '';
      },
      { timeout: 60_000, intervals: [1_000] },
    )
    .toMatch(/^\d{6}$/);

  return code as string;
}

test('Signup as Martian Fan', async ({ page }) => {
  test.setTimeout(240_000);

  const inviteCode = requiredEnv('INVITE_CODE');

  const signupPage = new SignupPage(page);
  const mailboxPage = await page.context().newPage();

  try {
    await mailboxPage.goto('https://10minutemail.com/');
    const emailField = mailboxPage.getByRole('textbox', {
      name: 'Your temporary email address',
    });
    await expect(emailField).toBeVisible();
    const email = await emailField.inputValue();

    const fullName = await getRandomName(page);
    const uniqueSuffix = `${Date.now()}${Math.floor(Math.random() * 100)}`;
    const handle = `fan${uniqueSuffix.slice(-12)}`;
    const phoneNumber = `20155501${Math.floor(Math.random() * 100)
      .toString()
      .padStart(2, '0')}`;

    await signupPage.openFromHome();
    await signupPage.verifyInviteAndChooseFan(inviteCode);
    await signupPage.completePersonalInformation(fullName);
    await signupPage.completeAccountInformation(
      handle,
      'MartianFanTest2026!',
      email,
      phoneNumber,
    );
    await signupPage.createAccountAndVerifyEmail();
    const verificationCode = await readEmailVerificationCode(mailboxPage);
    await signupPage.submitEmailVerificationCode(verificationCode);
  } finally {
    await mailboxPage.close();
  }
});