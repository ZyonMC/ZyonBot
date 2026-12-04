import {
	ActionRow,
	Button,
	type CommandContext,
	Container,
	Declare,
	Section,
	SubCommand,
	Thumbnail,
} from "seyfert";
import { ButtonStyle } from "seyfert/lib/types";
import { ui } from "../../shared";
import { VERIFY_BUTTON_ID } from "../verification/verification.ids";

@Declare({
	name: "verification",
	description: "Envía el panel de verificación a este canal",
})
export class VerificationPanel extends SubCommand {
	override async run(ctx: CommandContext) {
		const verify = new Button()
			.setCustomId(VERIFY_BUTTON_ID)
			.setLabel("Verificarme")
			.setEmoji("✅")
			.setStyle(ButtonStyle.Success);

		const panel = new Container()
			.setColor("Yellow")
			.addComponents(
				new Section()
					.addComponents(
						ui.text(
							"## 🔒 Centro de Verificación | ZyonMC Network\n> Bienvenido a **ZyonMC**.\n> Pulsa el botón para verificarte y acceder al resto del servidor.",
						),
					)
					.setAccessory(new Thumbnail().setMedia(ctx.client.me.avatarURL())),
				new ActionRow<Button>().setComponents([verify]),
			);

		await ctx.client.messages.write(ctx.channelId, ui.reply(panel));
		return ctx.write(ui.ephemeral(ui.success("Panel de verificación enviado")));
	}
}
