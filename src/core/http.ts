import { env } from "./env";

type Routes = NonNullable<Parameters<typeof Bun.serve>[0]["routes"]>;

/** Native Bun HTTP server. Modules contribute their own routes; `/health` is built in. */
export function startHttpServer(
	client: { gateway: { latency: number } },
	routes: Routes = {},
) {
	const server = Bun.serve({
		port: env.PORT,
		routes: {
			"/health": () =>
				Response.json({
					status: "ok",
					uptimeMin: Number((process.uptime() / 60).toFixed(2)),
					memoryMb: Number(
						(process.memoryUsage().rss / 1024 / 1024).toFixed(2),
					),
					latencyMs: client.gateway.latency,
				}),
			...routes,
		},
		fetch: () => new Response("Not found", { status: 404 }),
	});
	return server;
}
