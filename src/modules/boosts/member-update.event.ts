import { createEvent, Embed } from "seyfert";
import { CHANNELS } from "../../core/config";

export default createEvent({
	data: { name: "guildMemberUpdate" },
	async run([member, previous], client) {
		// Fires once, on the transition "not boosting" → "boosting" (needs the cached previous state).
		const startedBoosting =
			Boolean(member.premiumSince) &&
			previous !== undefined &&
			!previous.premiumSince;
		if (!CHANNELS.BOOSTS || !startedBoosting) return;

		const embed = new Embed()
			.setColor("Purple")
			.setTitle("🎉 Nuevo booster")
			.setDescription(
				`<@${member.id}> impulsó el servidor. ¡Muchas gracias por apoyarnos!`,
			)
			.setThumbnail(member.user.avatarURL())
			.setTimestamp();
		await client.messages.write(CHANNELS.BOOSTS, { embeds: [embed] });
	},
});
