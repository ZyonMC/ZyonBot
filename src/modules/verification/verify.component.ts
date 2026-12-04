import { ComponentCommand, type ComponentContext } from "seyfert";
import { ROLES } from "../../core/config";
import { UserError } from "../../core/errors";
import { ui } from "../../shared";
import { VERIFY_BUTTON_ID } from "./verification.ids";

/** "Verificarme" button → grants the verified role. */
export default class VerifyButton extends ComponentCommand {
	override componentType = "Button" as const;
	override customId = VERIFY_BUTTON_ID;

	override async run(ctx: ComponentContext<"Button">) {
		const member = ctx.member;
		if (!member)
			throw new UserError("Solo puedes verificarte dentro del servidor.");
		if (member.roles.keys.includes(ROLES.VERIFIED))
			throw new UserError("Ya estás verificado.");

		await member.roles.add(ROLES.VERIFIED);
		return ctx.write(
			ui.ephemeral(
				ui.success(
					"¡Verificado!",
					"Ya tienes acceso al servidor. ¡Bienvenido a ZyonMC!",
				),
			),
		);
	}
}
