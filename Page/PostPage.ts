import { expect, type Locator, type Page } from '@playwright/test';
import { postData, taggedPostData } from '../utils/PostData';

export class PostPage {
  private readonly postDialog: Locator;

  constructor(
    private readonly page: Page,
    private readonly profilePath: string,
    private readonly role: 'martianFan' | 'industryWorker' | 'vendor',
  ) {
    this.postDialog = page.getByRole('dialog').filter({
      has: page.getByRole('textbox', { name: 'Post content' }),
    });
  }

  private async openCreatePost(): Promise<void> {
    if (this.role === 'martianFan') {
      await this.page.goto('/martian');
      await this.page
        .getByRole('button', { name: 'Create Post', exact: true })
        .click();
    } else if (this.role === 'vendor') {
      await this.page.goto(this.profilePath);
      await this.page
        .getByRole('button', { name: 'Create Post', exact: true })
        .click();
    }

    await expect(
      this.page.getByRole('textbox', { name: 'Post content' }).first(),
    ).toBeVisible({ timeout: 30_000 });
  }

  private async setMediaFile(
    name: string,
    mimeType: string,
    buffer: Buffer,
  ): Promise<void> {
    if (this.role !== 'martianFan') {
      await this.page
        .getByRole('button', { name: 'Add Media', exact: true })
        .first()
        .click();
    }

    const generalMediaInput = this.page.locator(
      'input[type="file"][accept*="video/mp4"]',
    ).first();
    const mediaInput = this.role === 'martianFan'
      ? this.postDialog.locator('input[type="file"]').first()
      : generalMediaInput;

    await mediaInput.setInputFiles({ name, mimeType, buffer });

    if (this.role === 'martianFan') {
      await expect(
        this.page.getByText(/uploading/i).first(),
      ).toBeHidden({ timeout: 60_000 });
    } else {
      await expect(
        this.page.getByText(/uploading/i).first(),
      ).toBeHidden({ timeout: 60_000 });
    }
  }

  async createImagePost(): Promise<void> {
    const imageResponse = await this.page.request.get(postData.media.imageUrl);
    expect(imageResponse.ok(), 'Failed to download the food photo').toBe(true);

    const imageBuffer = await imageResponse.body();

    if (this.role === 'martianFan') {
      await this.page.goto('/martian');
      await this.page
        .getByRole('button', { name: 'Create Post', exact: true })
        .click();
      await expect(this.postDialog).toBeVisible();
      await this.postDialog
        .getByRole('textbox', { name: 'Post content' })
        .fill(postData.photoStatusText);
      await this.postDialog
        .locator('input[type="file"]')
        .first()
        .setInputFiles({
          name: postData.media.imageName,
          mimeType: postData.media.imageMimeType,
          buffer: imageBuffer,
        });
      await expect(
        this.postDialog.getByText(/uploading/i).first(),
      ).toBeHidden({ timeout: 30_000 });
      const submitButton = this.postDialog
        .getByRole('button', { name: 'Post', exact: true })
        .first();
      await expect(submitButton).toBeEnabled({ timeout: 60_000 });
      await submitButton.click();
      return;
    }

    await this.openCreatePost();
    await this.page
      .getByRole('textbox', { name: 'Post content' })
      .first()
      .fill(postData.photoStatusText);
    await this.setMediaFile(
      postData.media.imageName,
      postData.media.imageMimeType,
      imageBuffer,
    );
    const submitButton = this.page
      .getByRole('button', { name: 'Post', exact: true })
      .first();
    await expect(submitButton).toBeEnabled({ timeout: 60_000 });
    await submitButton.click();
  }

  async createTaggedImagePost(): Promise<void> {
    const imageResponse = await this.page.request.get(postData.media.imageUrl);
    expect(imageResponse.ok(), 'Failed to download the food photo').toBe(true);

    const imageBuffer = await imageResponse.body();
    if (this.role === 'martianFan') {
      await this.page.goto('/martian');
    } else {
      await this.page.goto(this.profilePath);
    }

    await this.page
      .getByRole('button', { name: 'Create Post', exact: true })
      .click();

    if (this.role === 'martianFan') {
      await expect(this.postDialog).toBeVisible();
    } else {
      await expect(
        this.page.getByRole('textbox', { name: 'Post content' }).first(),
      ).toBeVisible({ timeout: 30_000 });
    }

    const composer = this.role === 'martianFan'
      ? this.postDialog
      : this.page.getByRole('main').first();

    await composer
      .getByRole('tab', { name: /Tag to post/i })
      .first()
      .click();
    await composer
      .getByRole('button', { name: /Tag a related/i })
      .first()
      .click();

    const tagPicker = this.page
      .getByRole('dialog')
      .filter({ hasText: 'Tap rows below' })
      .first();
    await tagPicker
      .getByRole('textbox', { name: 'Search tags' })
      .fill(taggedPostData.tagHandle);

    const tagResult = tagPicker
      .getByRole('button', { name: new RegExp(taggedPostData.tagHandle, 'i') })
      .first();
    await expect(tagResult).toBeVisible({ timeout: 30_000 });
    await tagResult.click();

    const openPicker = this.page.getByRole('dialog').last();
    await expect(openPicker.getByTitle(taggedPostData.tagName, { exact: true })).toBeVisible();
    await openPicker
      .getByRole('button', { name: 'Done', exact: true })
      .click();

    await this.page
      .getByRole('textbox', { name: 'Post content' })
      .first()
      .fill(taggedPostData.statusText);

    if (this.role === 'martianFan') {
      const imageCountBeforeUpload = await this.postDialog.locator('img').count();
      await this.postDialog
        .locator('input[type="file"]')
        .first()
        .setInputFiles({
          name: postData.media.imageName,
          mimeType: postData.media.imageMimeType,
          buffer: imageBuffer,
        });
      await expect
        .poll(
          () => this.postDialog.locator('img').count(),
          { timeout: 60_000 },
        )
        .toBeGreaterThan(imageCountBeforeUpload);
      await expect(
        this.postDialog.getByText(/uploading/i).first(),
      ).toBeHidden({ timeout: 30_000 });

      const statusInput = this.postDialog
        .getByRole('textbox', { name: 'Post content' })
        .first();
      await statusInput.fill(taggedPostData.statusText);

      const submitButton = this.postDialog
        .getByRole('button', { name: 'Post', exact: true })
        .first();
      await expect(submitButton).toBeEnabled({ timeout: 60_000 });
      await submitButton.click();
      return;
    }

    await this.setMediaFile(
      postData.media.imageName,
      postData.media.imageMimeType,
      imageBuffer,
    );
    const submitButton = this.page
      .getByRole('button', { name: 'Post', exact: true })
      .first();
    await expect(submitButton).toBeEnabled({ timeout: 60_000 });
    await submitButton.click();
  }

  async createVideoPost(): Promise<void> {
    const imageResponse = await this.page.request.get(postData.media.imageUrl);
    expect(imageResponse.ok(), 'Failed to download the food photo').toBe(true);

    const imageBuffer = await imageResponse.body();
    const videoBuffer = await this.createShortFoodVideo(imageBuffer);

    if (this.role === 'martianFan') {
      await this.page.goto('/martian');
      await this.page
        .getByRole('button', { name: 'Create Post', exact: true })
        .click();
      await expect(this.postDialog).toBeVisible();
      await this.postDialog
        .getByRole('textbox', { name: 'Post content' })
        .fill(postData.videoStatusText);
      await this.postDialog
        .locator('input[type="file"]')
        .first()
        .setInputFiles({
          name: postData.media.videoName,
          mimeType: postData.media.videoMimeType,
          buffer: videoBuffer,
        });
      await expect(
        this.postDialog.getByText(/uploading/i).first(),
      ).toBeHidden({ timeout: 30_000 });
      const submitButton = this.postDialog
        .getByRole('button', { name: 'Post', exact: true })
        .first();
      await expect(submitButton).toBeEnabled({ timeout: 60_000 });
      await submitButton.click();
      return;
    }

    await this.openCreatePost();
    await this.page
      .getByRole('textbox', { name: 'Post content' })
      .first()
      .fill(postData.videoStatusText);
    await this.setMediaFile(
      postData.media.videoName,
      postData.media.videoMimeType,
      videoBuffer,
    );
    const submitButton = this.page
      .getByRole('button', { name: 'Post', exact: true })
      .first();
    await expect(submitButton).toBeEnabled({ timeout: 60_000 });
    await submitButton.click();
  }

  private async createShortFoodVideo(imageBuffer: Buffer): Promise<Buffer> {
    const base64Image = imageBuffer.toString('base64');
    const bytes = await this.page.evaluate(async (imageData) => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable');

      const image = new Image();
      image.src = `data:image/jpeg;base64,${imageData}`;
      await image.decode();

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const stream = canvas.captureStream(24);
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];
      recorder.addEventListener('dataavailable', (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      });

      const stopped = new Promise<void>((resolve) => {
        recorder.addEventListener('stop', () => resolve(), { once: true });
      });

      recorder.start();
      const startedAt = Date.now();
      await new Promise<void>((resolve) => {
        const drawFrame = () => {
          const elapsed = Date.now() - startedAt;
          const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
          const width = image.width * scale;
          const height = image.height * scale;
          const pan = ((elapsed / 5000) * 40) - 20;
          context.drawImage(
            image,
            (canvas.width - width) / 2 + pan,
            (canvas.height - height) / 2,
            width,
            height,
          );

          if (elapsed < 5000) requestAnimationFrame(drawFrame);
          else resolve();
        };
        drawFrame();
      });

      recorder.stop();
      await stopped;
      stream.getTracks().forEach((track) => track.stop());

      const blob = new Blob(chunks, { type: 'video/webm' });
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    }, base64Image);

    return Buffer.from(bytes);
  }

  async expectPostPublished(): Promise<void> {
    await expect(
      this.page.getByText(postData.publishedTextPattern).first(),
    ).toBeVisible({ timeout: 30_000 });
  }

  async expectTaggedImagePost(): Promise<void> {
    await this.page.goto(this.profilePath);

    const status = this.page
      .getByText(taggedPostData.statusText, { exact: true })
      .first();
    await expect(status).toBeVisible({ timeout: 30_000 });

    const postCard = status.locator(
      'xpath=ancestor::*[contains(@class,"signal-feed-card__body")][1]',
    );
    const mediaContainer = postCard.locator('.signal-feed-card__media').first();
    await expect(mediaContainer.locator('img').first()).toBeVisible();
    await expect(mediaContainer.locator('video')).toHaveCount(0);
  }

  async expectPostContainsOnlyImage(): Promise<void> {
    await this.page.goto(this.profilePath);

    const status = this.page
      .getByText(postData.photoStatusText, { exact: true })
      .first();
    await expect(status).toBeVisible({ timeout: 30_000 });

    const postCard = status.locator(
      'xpath=ancestor::*[contains(@class,"signal-feed-card__body")][1]',
    );
    const mediaContainer = postCard.locator('.signal-feed-card__media').first();
    await expect(mediaContainer.locator('img').first()).toBeVisible();
    await expect(mediaContainer.locator('video')).toHaveCount(0);
  }

  async expectPostContainsOnlyVideo(): Promise<void> {
    await this.page.goto(this.profilePath);

    const status = this.page
      .getByText(postData.videoStatusText, { exact: true })
      .first();
    await expect(status).toBeVisible({ timeout: 30_000 });

    const postCard = status.locator(
      'xpath=ancestor::*[contains(@class,"signal-feed-card__body")][1]',
    );
    const mediaContainer = postCard.locator('.signal-feed-card__media').first();
    await expect(mediaContainer.locator('video').first()).toBeAttached();
  }
}
