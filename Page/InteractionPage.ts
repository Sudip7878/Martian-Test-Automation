import { expect, type Locator, type Page } from '@playwright/test';
import {
	createUniqueInteractionText,
	interactionData,
} from '../utils/InteractionData';

export class InteractionPage {
	private readonly searchInput: Locator;
	private readonly peopleMatchingSearch: Locator;
	private readonly followButton: Locator;
	private readonly firstPost: Locator;
	private readonly likeButton: Locator;
	private readonly postDialog: Locator;
	private readonly alertsLink: Locator;
	private readonly todayAlerts: Locator;
	private readonly conversation: Locator;

	constructor(private readonly page: Page) {
		this.searchInput = page.getByRole('textbox', { name: /search/i }).first();
		this.peopleMatchingSearch = page.getByRole('region', {
			name: 'People matching search',
		});
		this.followButton = page.getByRole('button', {
			name: /^(follow|following)$/i,
		}).first();
		this.firstPost = page.getByRole('article', {
			name: new RegExp(`Post by ${interactionData.profile.displayName}`),
		}).first();
		this.likeButton = this.firstPost.getByRole('button', {
			name: /^Like(?:\s*[·(].*)?$/i,
		});
		this.postDialog = page.getByRole('dialog', {
			name: new RegExp(`Post by ${interactionData.profile.displayName}`),
		});
		this.alertsLink = page.getByRole('link', {
			name: /Alerts|Notifications/i,
		});
		this.todayAlerts = page.getByRole('region', { name: 'Today' });
		this.conversation = page.getByRole('region', { name: 'Conversation' });
	}

	async openProfileFromDiscover(): Promise<void> {
		await this.page.goto('/industry/discover');
		await this.searchInput.fill(interactionData.profile.handle);
		const profileLink = this.peopleMatchingSearch.getByRole('link', {
			name: `Open ${interactionData.profile.displayName}`,
			exact: true,
		});
		await expect(profileLink).toBeVisible();
		await profileLink.click();
	}

	async followProfile(): Promise<void> {
		if ((await this.followButton.getAttribute('aria-label')) === 'Following') {
			await this.followButton.click();
			await expect(this.followButton).toHaveAttribute('aria-label', 'Follow');
		}
		await this.followButton.click();
		await expect(this.followButton).toHaveAttribute('aria-label', 'Following');
	}

	async likeFirstPost(): Promise<void> {
		await expect(this.firstPost).toBeVisible();
		if ((await this.likeButton.getAttribute('aria-pressed')) !== 'true') {
			await this.likeButton.click();
			await expect(this.likeButton).toHaveAttribute('aria-pressed', 'true');
		}
	}

	async commentOnFirstPost(): Promise<string> {
		const comment = createUniqueInteractionText(interactionData.commentPrefix);
		await this.firstPost.getByRole('button', { name: /^Comment/i }).click();
		const commentBox = this.postDialog.getByRole('textbox', {
			name: /comment as/i,
		});
		await commentBox.fill(comment);
		await this.postDialog.getByRole('button', { name: 'Post comment' }).click();
		await expect(this.postDialog.getByText(comment, { exact: true })).toBeVisible();
		return comment;
	}

	async expectEngagementNotifications(comment: string): Promise<void> {
		await this.alertsLink.click();
		await expect(
			this.todayAlerts
				.getByRole('link', { name: /New follower.*started following you/i })
				.first(),
		).toBeVisible();
		await expect(
			this.todayAlerts
				.getByRole('link', { name: /New like.*liked your post/i })
				.first(),
		).toBeVisible();
		await expect(
			this.todayAlerts.getByRole('link').filter({ hasText: comment }),
		).toContainText('New comment');
	}

	async sendMessageFromProfile(): Promise<string> {
		const message = createUniqueInteractionText(interactionData.messagePrefix);
		await this.page.getByRole('button', { name: 'Message', exact: true }).first().click();
		const messageInput = this.page.getByRole('textbox', { name: /message/i }).last();
		await messageInput.fill(message);
		await this.page.getByRole('button', { name: /send/i }).last().click();
		await expect(this.conversation.getByText(message, { exact: true })).toBeVisible();
		return message;
	}

	async openFirstNewMessageAlert(message: string): Promise<void> {
		await this.alertsLink.click();
		const newMessageAlert = this.todayAlerts
			.getByRole('link', { name: /New message/i })
			.first();
		await expect(newMessageAlert).toBeVisible();
		await newMessageAlert.click();
		await expect(this.conversation.getByText(message, { exact: true })).toBeVisible();
	}

	async replyToConversation(): Promise<void> {
		const reply = createUniqueInteractionText(interactionData.replyPrefix);
		const replyInput = this.conversation.getByRole('textbox', { name: /message/i });
		await replyInput.fill(reply);
		await this.conversation.getByRole('button', { name: 'Send message' }).click();
		await expect(this.conversation.getByText(reply, { exact: true })).toBeVisible();
	}

	async resetFollowAndLike(): Promise<void> {
		await this.postDialog.getByRole('button', { name: 'Close post' }).click();
		if ((await this.likeButton.getAttribute('aria-pressed')) === 'true') {
			await this.likeButton.click();
		}
		await expect(this.likeButton).toHaveAttribute('aria-pressed', 'false');
		if ((await this.followButton.getAttribute('aria-label')) === 'Following') {
			await this.followButton.click();
		}
		await expect(this.followButton).toHaveAttribute('aria-label', 'Follow');
	}
}
