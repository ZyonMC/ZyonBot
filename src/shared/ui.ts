import {
	Container,
	MessageFlags,
	type Section,
	Separator,
	TextDisplay,
} from "seyfert";

/** Components v2 building blocks. Every message built here must be sent with `reply`/`ephemeral`. */
type Tone = "Green" | "Red" | "Blue" | "Yellow" | "Purple";

export const text = (content: string) => new TextDisplay().setContent(content);
export const divider = () => new Separator().setDivider(true);

/** Accent-coloured card: `### title` + optional description. Append more children with `.addComponents`. */
export const card = (tone: Tone, title: string, description?: string) =>
	new Container()
		.setColor(tone)
		.addComponents(
			text(description ? `### ${title}\n${description}` : `### ${title}`),
		);

export const success = (title: string, description?: string) =>
	card("Green", title, description);
export const error = (title: string, description?: string) =>
	card("Red", title, description);
export const info = (title: string, description?: string) =>
	card("Blue", title, description);

type Layout = Container | TextDisplay | Section<never>;

/** Message body for any v2 layout (Discord requires the flag on every send AND edit). */
export const reply = (...components: Layout[]) =>
	({ components, flags: MessageFlags.IsComponentsV2 }) as const;

/** Same as `reply`, visible only to the invoking user. */
export const ephemeral = (...components: Layout[]) =>
	({
		components,
		flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
	}) as const;
