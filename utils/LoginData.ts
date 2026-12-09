import { expect, type Page } from '@playwright/test';

export interface LoginData {
  username: string;
  password: string;
}

function requiredEnv(name: string): string {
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
} satisfies Record<string, LoginData>;