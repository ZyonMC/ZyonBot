import { TICKET_CATEGORIES } from "../../core/config";

export interface TicketField {
	id: string;
	label: string;
	placeholder: string;
	/** Renders a multi-line input. */
	long?: boolean;
}

export interface TicketType {
	id: string;
	label: string;
	emoji: string;
	description: string;
	/** Discord category the ticket channel is created under. */
	categoryId: string;
	channelPrefix: string;
	/** Questions asked in the opening modal (max 5 — Discord limit). */
	fields: readonly TicketField[];
}

const nick: TicketField = {
	id: "nick",
	label: "¿Cuál es tu nick?",
	placeholder: "Tu nick de Minecraft",
};

/**
 * Ticket type registry. Adding a new kind of ticket = adding an entry here;
 * the panel, modal, channel creation and welcome message are all derived from it.
 */
export const TICKET_TYPES: readonly TicketType[] = [
	{
		id: "support",
		label: "Soporte",
		emoji: "❓",
		description: "Obtén ayuda general del servidor",
		categoryId: TICKET_CATEGORIES.SUPPORT,
		channelPrefix: "soporte",
		fields: [
			nick,
			{
				id: "doubt",
				label: "¿Cuál es tu duda?",
				placeholder: "Describe tu duda",
				long: true,
			},
		],
	},
	{
		id: "reports",
		label: "Reportes",
		emoji: "⚠️",
		description: "Reporta a un jugador",
		categoryId: TICKET_CATEGORIES.REPORTS,
		channelPrefix: "reporte",
		fields: [
			nick,
			{
				id: "reported",
				label: "¿A quién reportas?",
				placeholder: "Nick del jugador",
			},
			{
				id: "modality",
				label: "¿Qué modalidad?",
				placeholder: "Nombre de la modalidad",
			},
			{
				id: "reason",
				label: "¿Cuál es la razón?",
				placeholder: "Describe lo ocurrido",
				long: true,
			},
		],
	},
	{
		id: "bugs",
		label: "Bugs",
		emoji: "🐛",
		description: "Reporta un error del servidor",
		categoryId: TICKET_CATEGORIES.BUGS,
		channelPrefix: "bug",
		fields: [
			nick,
			{
				id: "modality",
				label: "¿Qué modalidad?",
				placeholder: "Nombre de la modalidad",
			},
			{
				id: "bug",
				label: "¿Cuál es el bug?",
				placeholder: "Describe el bug",
				long: true,
			},
		],
	},
	{
		id: "store",
		label: "Tienda",
		emoji: "🛒",
		description: "Problemas con una compra",
		categoryId: TICKET_CATEGORIES.STORE,
		channelPrefix: "tienda",
		fields: [
			nick,
			{
				id: "purchaseId",
				label: "ID de la compra",
				placeholder: "Ingresa la ID de la compra",
			},
			{
				id: "problem",
				label: "¿Cuál es el problema?",
				placeholder: "Describe el problema",
				long: true,
			},
		],
	},
	{
		id: "appeals",
		label: "Apelaciones",
		emoji: "⚖️",
		description: "Apela una sanción",
		categoryId: TICKET_CATEGORIES.APPEALS,
		channelPrefix: "apelacion",
		fields: [
			nick,
			{
				id: "sanction",
				label: "¿Cuál es la sanción?",
				placeholder: "Nombre de la sanción",
			},
			{
				id: "staff",
				label: "¿Quién te sancionó?",
				placeholder: "Nombre del staff",
			},
			{
				id: "reason",
				label: "Razón de la apelación",
				placeholder: "Explica por qué apelas",
				long: true,
			},
		],
	},
];

export const getTicketType = (id: string) =>
	TICKET_TYPES.find((type) => type.id === id);
