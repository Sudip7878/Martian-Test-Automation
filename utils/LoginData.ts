import { expect, type Page } from '@playwright/test';

export interface LoginData {
  username: string;
  password: string;
}

export const protectedPageEnvNames = [
  'VENDOR_DROPS_URL',
  'VENDOR_EVENTS_URL',
  'VENDOR_QR_URL',
  'VENDOR_ANALYTICS_URL',
] as const;

export const publicProfileEnvNames = [
  'VENDOR_PUBLIC_PROFILE_URL',
  'MARTIAN_FAN_PUBLIC_PROFILE_URL',
  'INDUSTRY_WORKER_PUBLIC_PROFILE_URL',
] as const;

export const otherRolePageEnvNames = [
  'MARTIAN_FAN_HOME_URL',
  'MARTIAN_FAN_MESSAGES_URL',
  'MARTIAN_FAN_NOTIFICATIONS_URL',
  'MARTIAN_FAN_SETTINGS_URL',
  'MARTIAN_FAN_PROFILE_URL',
  'VENDOR_HOME_URL',
  'VENDOR_DROPS_URL',
  'VENDOR_EVENTS_URL',
  'VENDOR_QR_URL',
  'VENDOR_ANALYTICS_URL',
  'VENDOR_SETTINGS_URL',
  'VENDOR_PROFILE_URL',
  'VENDOR_MESSAGES_URL',
  'VENDOR_NOTIFICATIONS_URL',
] as const;

export function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} must be set.`);
  }
  return value;
}

export function requiredHomeUrl(name: string): URL {
  return new URL(requiredEnv(name));
}

export async function expectHomePage(
  page: Page,
  homeUrlEnvName: string,
): Promise<void> {
  const expectedHome = requiredHomeUrl(homeUrlEnvName);
  await expect(page).toHaveURL(
    (actualUrl) =>
      actualUrl.origin === expectedHome.origin &&
      actualUrl.pathname.replace(/\/+$/, '') ===
        expectedHome.pathname.replace(/\/+$/, ''),
  );
}

export async function expectPageAccessDenied(
  page: Page,
  targetUrl: string,
): Promise<void> {
  const response = await page.goto(targetUrl);
  if (response?.status() === 401 || response?.status() === 403) {
    return;
  }

  const expectedUrl = new URL(targetUrl);
  await expect(page).not.toHaveURL(
    (actualUrl) =>
      actualUrl.origin === expectedUrl.origin &&
      actualUrl.pathname.replace(/\/+$/, '') ===
        expectedUrl.pathname.replace(/\/+$/, ''),
  );
}

export const loginData = {
  martianFan: {
    username: requiredEnv('MARTIAN_FAN_USERNAME'),
    password: requiredEnv('MARTIAN_FAN_PASSWORD'),
  },
  vendor: {
    username: requiredEnv('VENDOR_USERNAME'),
    password: requiredEnv('VENDOR_PASSWORD'),
  },
  industryWorker: {
    username: requiredEnv('INDUSTRY_WORKER_USERNAME'),
    password: requiredEnv('INDUSTRY_WORKER_PASSWORD'),
  },
  industryWorker3: {
    username: requiredEnv('INDUSTRY_WORKER3_USERNAME'),
    password: requiredEnv('INDUSTRY_WORKER3_PASSWORD'),
  },
} satisfies Record<string, LoginData>;