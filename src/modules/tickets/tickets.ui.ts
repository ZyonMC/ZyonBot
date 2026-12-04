import {
	ActionRow,
	Button,
	Container,
	Label,
	Modal,
	Section,
	StringSelectMenu,
	StringSelectOption,
	TextInput,
	Thumbnail,
	type UsingClient,
} from "seyfert";
import { ButtonStyle, TextInputStyle } from "seyfert/lib/types";
import { LINKS, ROLES } from "../../core/config";
import type { Ticket } from "../../core/db";
import { truncate, ui } from "../../shared";
import { ids, type TicketAction } from "./tickets.ids";
import { TICKET_TYPES, type TicketType } from "./tickets.types";

const MAX_ANSWER_LENGTH = 700; // v2 messages share a 4000-char text budget

const numberOf = (ticket: Pick<Ticket, "number">) =>
	`#${String(ticket.number).padStart(4, "0")}`;

// ── Panel ──

export function panelMessage(client: UsingClient) {
	const menu = new StringSelectMenu()
		.setCustomId(ids.panelSelect)
		.setPlaceholder("Selecciona una categoría...")
		.setOptions(
			TICKET_TYPES.map((t) =>
				new StringSelectOption()
					.setLabel(t.label)
					.setValue(t.id)
					.setEmoji(t.emoji)
					.setDescription(t.description),
			),
		);

	const header = new Section()
		.addComponents(
			ui.text(
				"## 🎫 Centro de Soporte | ZyonMC Network\nSelecciona la categoría que mejor se adapte a tu necesidad.",
			),
		)
		.setAccessory(new Thumbnail().setMedia(client.me.avatarURL()));

	return ui.reply(
		new Container()
			.setColor("Yellow")
			.addComponents(
				header,
				ui.divider(),
				ui.text(
					TICKET_TYPES.map(
						(t) => `> ${t.emoji} **${t.label}:** ${t.description}`,
					).join("\n"),
				),
				ui.divider(),
				ui.text("-# ⚠️ El mal uso de los tickets será sancionado."),
				new ActionRow<StringSelectMenu>().setComponents([menu]),
			),
	);
}

export function openingModal(type: TicketType) {
	return new Modal()
		.setTitle(`${type.emoji} ${type.label}`)
		.setCustomId(ids.openModal(type.id))
		.setComponents(
			type.fields.map((field) =>
				new Label().setLabel(field.label).setComponent(
					new TextInput()
						.setCustomId(field.id)
						.setPlaceholder(field.placeholder)
						.setStyle(
							field.long ? TextInputStyle.Paragraph : TextInputStyle.Short,
						)
						.setRequired(true)
						.setLength({ min: 2, max: field.long ? 1000 : 200 }),
				),
			),
		);
}

// ── Ticket channel ──

const button = (
	action: TicketAction,
	label: string,
	emoji: string,
	style: ButtonStyle,
) =>
	new Button()
		.setCustomId(ids.action(action))
		.setLabel(label)
		.setEmoji(emoji)
		.setStyle(style);

const openRow = () =>
	new ActionRow<Button>().setComponents([
		button("close", "Cerrar", "🔒", ButtonStyle.Danger),
		button("claim", "Reclamar", "🤝", ButtonStyle.Success),
		button("unclaim", "Liberar", "🚪", ButtonStyle.Secondary),
	]);

const closedRow = () =>
	new ActionRow<Button>().setComponents([
		button("transcript", "Transcript", "⌨️", ButtonStyle.Primary),
		button("reopen", "Re-abrir", "🔓", ButtonStyle.Success),
		button("delete", "Borrar", "🗑️", ButtonStyle.Danger),
	]);

/** First message of a ticket: answers + the staff control buttons. */
export function welcomeMessage(
	type: TicketType,
	ticket: Ticket,
	answers: Record<string, string>,
) {
	const body = type.fields
		.map(
			(f) =>
				`**${f.label}**\n${truncate(answers[f.id] ?? "—", MAX_ANSWER_LENGTH)}`,
		)
		.join("\n\n");

	return ui.reply(
		new Container()
			.setColor("Red")
			.addComponents(
				ui.text(`<@${ticket.ownerId}> <@&${ROLES.STAFF}>`),
				ui.text(
					`## ${type.emoji} Ticket ${numberOf(ticket)} · ${type.label}\n> ¡Gracias por contactar con el staff! Te atenderemos tan pronto como podamos.`,
				),
				ui.divider(),
				ui.text(body),
				ui.divider(),
				openRow(),
			),
	);
}

export const closedMessage = (closedById: string) =>
	ui.reply(
		ui
			.error("Ticket cerrado", `Cerrado por <@${closedById}>.`)
			.addComponents(closedRow()),
	);

export const confirmCloseMessage = () =>
	ui.ephemeral(
		ui
			.error("¿Cerrar este ticket?", "Confirma con el botón.")
			.addComponents(
				new ActionRow<Button>().setComponents([
					button("confirm-close", "Sí, cerrar", "✔️", ButtonStyle.Danger),
				]),
			),
	);

export const linkToChannel = (guildId: string, channelId: string) =>
	new ActionRow<Button>().setComponents([
		new Button()
			.setStyle(ButtonStyle.Link)
			.setLabel("Ir al ticket")
			.setEmoji("🔗")
			.setURL(`https://discord.com/channels/${guildId}/${channelId}`),
	]);

// ── Rating ──

export function ratingMessage(ticket: Ticket) {
	const menu = new StringSelectMenu()
		.setCustomId(ids.rate(ticket.id))
		.setPlaceholder("Califica la atención recibida")
		.setOptions(
			[1, 2, 3, 4, 5].map((n) =>
				new StringSelectOption().setLabel("⭐".repeat(n)).setValue(String(n)),
			),
		);

	return ui.reply(
		new Container()
			.setColor("Yellow")
			.addComponents(
				ui.text(
					`### Tu ticket ${numberOf(ticket)} fue cerrado\n¿Cómo fue tu experiencia? Tu opinión nos ayuda a mejorar.\n\n🛒 ${LINKS.STORE}`,
				),
				new ActionRow<StringSelectMenu>().setComponents([menu]),
			),
	);
}
