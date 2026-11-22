import { makeInMemoryScheduleRepository } from "@ahademy/database"
import type { ScheduleEntry, ScheduleOverride, UserId } from "@ahademy/domain"
import { Layer } from "effect"
import { makeBackedScheduleStoreService } from "./backed-schedule-store"
import { ScheduleStore } from "./schedule-store"

export interface ScheduleSeedState {
	readonly entries?:
		| ReadonlyArray<{
				readonly userId: UserId
				readonly entry: ScheduleEntry
		  }>
		| undefined
	readonly overrides?:
		| ReadonlyArray<{
				readonly userId: UserId
				readonly override: ScheduleOverride
		  }>
		| undefined
}

export const makeInMemoryScheduleStoreLayer = (
	seed?: ScheduleSeedState | undefined
): Layer.Layer<ScheduleStore> =>
	Layer.sync(ScheduleStore, () =>
		makeBackedScheduleStoreService(
			makeInMemoryScheduleRepository(
				seed === undefined
					? undefined
					: {
							...(seed.entries !== undefined ? { entries: seed.entries } : {}),
							...(seed.overrides !== undefined
								? { overrides: seed.overrides }
								: {})
						}
			)
		)
	)
