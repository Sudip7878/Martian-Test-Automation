import { test } from '@playwright/test';
import { LoginPage } from '../../Page/LoginPage';
import { expectHomePage, loginData } from '../../utils/LoginData';

test.describe('LGMF — Martian fan can log in', () => {
  test('LGMF', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginData.martianFan.username,
      loginData.martianFan.password,
    );

    await expectHomePage(page, 'MARTIAN_FAN_HOME_URL');
  });
});

test.describe('LGMV — Vendor can log in', () => {
  test('LGMV', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginData.vendor.username,
      loginData.vendor.password,
    );

    await expectHomePage(page, 'VENDOR_HOME_URL');
  });
});

test.describe('LGMIO — Industry worker can log in', () => {
  test('LGMIO', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginData.industryWorker.username,
      loginData.industryWorker.password,
    );

    await expectHomePage(page, 'INDUSTRY_WORKER_HOME_URL');
  });
});
