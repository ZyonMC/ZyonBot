import type { UsingClient } from "seyfert";

/**
 * A step of an event pipeline. Return `true` when the event was fully handled
 * (e.g. the message was deleted) so later steps are skipped.
 */
export type Step<T> = (
	payload: T,
	client: UsingClient,
) => Promise<boolean | undefined> | boolean | undefined;

/**
 * Runs steps in order until one claims the event. A failing step is logged and skipped,
 * so one broken feature never takes the others down.
 *
 * Seyfert allows a single listener per gateway event; pipelines are how modules share one.
 */
export async function runPipeline<T>(
	steps: readonly Step<T>[],
	payload: T,
	client: UsingClient,
) {
	for (const step of steps) {
		try {
			if (await step(payload, client)) return;
		} catch (error) {
			client.logger.error(`${step.name || "pipeline step"} failed:`, error);
		}
	}
}
