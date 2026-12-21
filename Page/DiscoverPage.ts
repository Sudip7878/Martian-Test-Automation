import { expect, type Locator, type Page } from '@playwright/test';

export class DiscoverPage {
	private readonly searchInput: Locator;
	private readonly viewToggle: Locator;
	private readonly mapViewButton: Locator;
	private readonly mapRegion: Locator;

	constructor(private readonly page: Page) {
		this.searchInput = page.getByRole('textbox', { name: /search/i });
		this.viewToggle = page.getByRole('group', { name: 'Board or map view' });
		this.mapViewButton = this.viewToggle.getByRole('button', {
			name: 'Map view',
			exact: true,
		});
		this.mapRegion = page.getByRole('region', { name: 'Map' });
	}

	async open(): Promise<void> {
		await this.page.goto('/');
	}

	async searchByCategory(category: string, searchTerm: string): Promise<void> {
		await this.page.getByRole('tab', { name: category }).click();
		await this.searchInput.fill(searchTerm);
	}

	async expectResultVisible(name: string): Promise<void> {
		await expect(this.page.getByText(name, { exact: true })).toBeVisible();
	}

	async switchToMapView(): Promise<void> {
		await this.mapViewButton.click();
		await expect(this.mapViewButton).toHaveAttribute('aria-pressed', 'true');
		await expect(this.mapRegion).toBeVisible();
	}
}
