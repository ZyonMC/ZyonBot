/** Every customId used by the ticket module, in one place. */
export const MAX_ACTIVE_TICKETS_PER_USER = 2;

export const TICKET_ACTIONS = [
	"claim",
	"unclaim",
	"close",
	"confirm-close",
	"reopen",
	"transcript",
	"delete",
] as const;
export type TicketAction = (typeof TICKET_ACTIONS)[number];

export const ids = {
	panelSelect: "ticket:panel",
	openModal: (typeId: string) => `ticket:open:${typeId}`,
	action: (action: TicketAction) => `ticket:${action}`,
	rate: (ticketId: string) => `ticket:rate:${ticketId}`,
} as const;

export const patterns = {
	openModal: /^ticket:open:(.+)$/,
	action: new RegExp(`^ticket:(${TICKET_ACTIONS.join("|")})$`),
	rate: /^ticket:rate:(.+)$/,
} as const;
