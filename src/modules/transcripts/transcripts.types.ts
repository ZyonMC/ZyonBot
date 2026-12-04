/** Library-agnostic message shape: the renderer depends on this, never on Seyfert. */
export interface TranscriptMessage {
	id: string;
	authorId: string;
	authorName: string;
	authorAvatarUrl: string;
	isBot: boolean;
	content: string;
	createdAt: Date;
	attachments: readonly TranscriptAttachment[];
	embeds: readonly TranscriptEmbed[];
}

export interface TranscriptAttachment {
	name: string;
	url: string;
	isImage: boolean;
}

export interface TranscriptEmbed {
	title?: string;
	description?: string;
	fields: readonly { name: string; value: string }[];
	/** 0xRRGGBB */
	color?: number;
}

export interface TranscriptMeta {
	title: string;
	generatedAt: Date;
}

/** Source of messages, oldest first. Swap the implementation to transcribe anything else. */
export interface MessageSource {
	fetchAll(channelId: string): Promise<TranscriptMessage[]>;
}
