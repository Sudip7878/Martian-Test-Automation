export const interactionData = {
	discover: {
		venueCategory: 'Venues',
		stationName: 'The Grove Station',
	},
	profile: {
		handle: 'industry3',
		displayName: 'Priya Nair',
	},
	commentPrefix: 'Automated notification check @industry3',
	messagePrefix: 'Automated message from industry4',
	replyPrefix: 'Automated reply from industry3',
} as const;

export function createUniqueInteractionText(prefix: string): string {
	return `${prefix} ${Date.now()}`;
}
