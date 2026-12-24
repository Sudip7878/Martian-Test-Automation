import { expect, type Page } from '@playwright/test';

export class PublicProfilePage {
  constructor(private readonly page: Page) {}

  async openPublicProfileFromAccountMenu(privateProfilePath: string): Promise<void> {
    const accountMenu = this.page.getByRole('button', { name: /Account menu/i });
    await accountMenu.hover();
    await this.page
      .getByRole('menuitem', { name: 'Profile', exact: true })
      .click();

    await expect(this.page).toHaveURL(
      (actualUrl) =>
        actualUrl.pathname.replace(/\/+$/, '') ===
        privateProfilePath.replace(/\/+$/, ''),
    );

    const publicProfileLink = this.page
      .getByRole('link', { name: 'View public profile', exact: true })
      .first();
    await expect(publicProfileLink).toBeVisible({ timeout: 30_000 });
    await publicProfileLink.click();
  }

  async expectPublicProfile(handle: string): Promise<void> {
    await expect(this.page).toHaveURL(
      (actualUrl) => actualUrl.pathname === `/@${handle}`,
    );
  }

  async openFavoritePlaces(handle: string): Promise<void> {
    await this.page
      .getByRole('button', { name: /^Favorite Places/i })
      .first()
      .click();

    await expect(this.page).toHaveURL(
      (actualUrl) =>
        actualUrl.pathname === `/@${handle}` &&
        actualUrl.search === '?tab=places',
    );
  }

  async openGallery(handle: string): Promise<void> {
    await this.page
      .getByRole('button', { name: /^Gallery/i })
      .first()
      .click();

    await expect(this.page).toHaveURL(
      (actualUrl) =>
        actualUrl.pathname === `/@${handle}` &&
        actualUrl.search === '?tab=gallery',
    );
  }
}
