import { expect, type Page } from '@playwright/test';

export class EventPage {
  constructor(private readonly page: Page) {}

  async openEvents(): Promise<void> {
    await this.page.getByRole('link', { name: /^events$/i }).click();
  }

  async createEvent(): Promise<void> {
    await this.page
      .getByRole('link', { name: 'Create Event', exact: true })
      .click();

    await expect(
      this.page.getByText(/step 1 of 4/i),
    ).toBeVisible();
  }

  async completeBasics(
    eventTitle = 'Daily Run Food & Music Event',
  ): Promise<void> {
    await this.fillField(/event name|event title|title/i, eventTitle);
    await this.fillField(/description/i, 'Join us for great food and music.');

    const imageBytes = await this.generateFoodImage();
    const imageInput = this.page.locator('input[type="file"][accept*="image"]').first();
    await imageInput.setInputFiles({
      name: 'event-food.png',
      mimeType: 'image/png',
      buffer: Buffer.from(imageBytes),
    });
    await this.page
      .getByRole('dialog', { name: /position event photo/i })
      .getByRole('button', { name: 'Save cover', exact: true })
      .click();

    const venueSearch = this.page.getByRole('combobox', {
      name: /venue name/i,
    });
    await venueSearch.fill('newcafes');
    const venueResult = this.page.getByText(/newcafes/i).last();
    await expect(venueResult).toBeVisible();
    await venueResult.click();

    const addressSearch = this.page.getByRole('textbox', {
      name: /full address/i,
    });
    await addressSearch.fill('newcafes');
    const addressResult = this.page
      .getByRole('listbox', { name: /google places address suggestions/i })
      .getByRole('option', { name: /New Heavens Cafe/i });
    await expect(addressResult).toBeVisible();
    await addressResult.click();

    await this.page
      .getByRole('button', { name: /event category/i })
      .click();
    await this.page.getByRole('option', { name: 'DJ', exact: true }).click();
    await this.page.keyboard.press('Escape');
    await expect(this.page.getByRole('listbox')).toBeHidden();
    await this.page.getByRole('button', { name: 'Free Event', exact: true }).click();
    await this.page.getByRole('button', { name: /continue/i }).click();
    await expect(this.page.getByText(/step 2 of 4/i)).toBeVisible();
  }

  async selectAudience(): Promise<void> {
    await this.page.getByText('All Martian Members', { exact: true }).click();
    await this.page.getByRole('button', { name: /continue/i }).click();
    await expect(this.page.getByText(/step 3 of 4/i)).toBeVisible();
  }

  async selectFanAudience(): Promise<void> {
    await this.page.getByText('Fans', { exact: true }).click();
    await this.page.getByRole('button', { name: /continue/i }).click();
    await expect(this.page.getByText(/step 3 of 4/i)).toBeVisible();
  }

  async continueToPreview(): Promise<void> {
    await this.page.getByRole('button', { name: /continue to preview/i }).click();
    await expect(this.page.getByText(/step 4 of 4/i)).toBeVisible();
  }

  async publishEvent(
    eventTitle = 'Daily Run Food & Music Event',
  ): Promise<void> {
    await this.page.getByRole('button', { name: /publish event/i }).click();
    await expect(this.page.getByText('Event Saved', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      this.page.getByText(eventTitle, { exact: true }),
    ).toBeVisible({ timeout: 30_000 });
  }

  private async fillField(name: RegExp, value: string): Promise<void> {
    const field = this.page.getByRole('textbox', { name }).first();
    await expect(field).toBeVisible();
    await field.fill(value);
  }

  private async generateFoodImage(): Promise<number[]> {
    return this.page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 900;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable');

      context.fillStyle = '#f6e8cc';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#ffffff';
      context.beginPath();
      context.ellipse(800, 460, 550, 340, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#d9c7a6';
      context.lineWidth = 28;
      context.stroke();

      context.fillStyle = '#d89b55';
      context.beginPath();
      context.arc(800, 460, 250, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#8f4e2d';
      context.beginPath();
      context.arc(800, 460, 180, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#f1c75b';
      context.beginPath();
      context.arc(800, 460, 150, 0, Math.PI * 2);
      context.fill();

      for (const [x, y] of [[730, 405], [865, 425], [780, 520], [890, 535]]) {
        context.fillStyle = '#c94e3d';
        context.beginPath();
        context.arc(x, y, 26, 0, Math.PI * 2);
        context.fill();
      }

      const encodedImage = canvas.toDataURL('image/png').split(',')[1];
      const binaryImage = atob(encodedImage);
      return Array.from(
        Uint8Array.from(binaryImage, (character) => character.charCodeAt(0)),
      );
    });
  }
}
