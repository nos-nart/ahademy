import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli/vi"
import {
	ConceptPack,
	type EducationStage,
	type Subject
} from "@ahademy/domain"
import { useAtomValue } from "@effect/atom-react"
import { Schema } from "effect"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import {
	type AhademyRpcCallOptions,
	callAhademyRpc,
	dispatchAhademyRpc
} from "../../shared/rpc-client"
import { storageServiceImplementation } from "../../shared/storage-service-live"

export const PUBLISHED_CONCEPTS_STORAGE_KEY = "ahademy:published-concepts:v1"

const decodeConceptPackListJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(Schema.Array(ConceptPack))
)
const encodeConceptPackListJson = Schema.encodeSync(
	Schema.fromJsonString(Schema.Array(ConceptPack))
)
const decodeConceptPackArray = Schema.decodeUnknownOption(
	Schema.Array(ConceptPack)
)
const decodeSingleConceptPack = Schema.decodeUnknownOption(ConceptPack)

export async function fetchConceptPackByIdFromRpc(
	conceptId: string,
	fallbackPack?: ConceptPack | undefined,
	options?: AhademyRpcCallOptions | undefined
): Promise<ConceptPack | undefined> {
	const remoteRaw = await callAhademyRpc<unknown>(
		"GetConceptPack",
		{ conceptId },
		options
	)
	if (remoteRaw !== null) {
		const decoded = decodeSingleConceptPack(remoteRaw)
		if (decoded._tag === "Some") {
			return decoded.value
		}
	}
	const storedCustom = loadStoredCustomConceptPacks().find(
		(item) => item.conceptId === conceptId
	)
	return storedCustom ?? fallbackPack
}

export function loadStoredCustomConceptPacks(): ReadonlyArray<ConceptPack> {
	const raw = storageServiceImplementation.getItem(PUBLISHED_CONCEPTS_STORAGE_KEY)
	if (raw === null || raw.length === 0) {
		return []
	}
	try {
		const decoded = decodeConceptPackListJson(raw)
		return decoded._tag === "Some" ? decoded.value : []
	} catch {
		return []
	}
}

export function mergeConceptCatalogWithSeeds(
	customPacks: ReadonlyArray<ConceptPack>,
	seedPacks: ReadonlyArray<ConceptPack> = HIGH_SCHOOL_SEED_PACKS
): ReadonlyArray<ConceptPack> {
	const customById = new Map<string, ConceptPack>(
		customPacks.map((pack) => [pack.conceptId, pack])
	)
	const merged: Array<ConceptPack> = seedPacks.map(
		(seed) => customById.get(seed.conceptId) ?? seed
	)
	const seedIds = new Set<string>(seedPacks.map((s) => s.conceptId))
	for (const custom of customPacks) {
		if (!seedIds.has(custom.conceptId)) {
			merged.push(custom)
		}
	}
	return merged
}

export function loadConceptCatalogFromStorage(
	seedPacks: ReadonlyArray<ConceptPack> = HIGH_SCHOOL_SEED_PACKS
): ReadonlyArray<ConceptPack> {
	return mergeConceptCatalogWithSeeds(loadStoredCustomConceptPacks(), seedPacks)
}

function saveCustomConceptPacksToStorage(
	packs: ReadonlyArray<ConceptPack>
): void {
	storageServiceImplementation.setItem(
		PUBLISHED_CONCEPTS_STORAGE_KEY,
		encodeConceptPackListJson(packs)
	)
}

export const conceptCatalogAtom = Atom.make<
	AsyncResult.AsyncResult<ReadonlyArray<ConceptPack>>
>(AsyncResult.success(loadConceptCatalogFromStorage())).pipe(
	Atom.keepAlive,
	Atom.withLabel("ahademy:concept-catalog")
)

export function useConceptCatalogResult(): AsyncResult.AsyncResult<
	ReadonlyArray<ConceptPack>
> {
	return useAtomValue(conceptCatalogAtom)
}

export interface ConceptCatalogRpcFilterPayload {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
	readonly query?: string | undefined
}

const conceptCatalogHydrationSeqByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	number
>()

export async function hydrateConceptCatalogFromRpc(
	registry: AtomRegistry.AtomRegistry,
	options?: AhademyRpcCallOptions | undefined,
	filterPayload?: ConceptCatalogRpcFilterPayload | undefined
): Promise<ReadonlyArray<ConceptPack>> {
	const requestSeq = (conceptCatalogHydrationSeqByRegistry.get(registry) ?? 0) + 1
	conceptCatalogHydrationSeqByRegistry.set(registry, requestSeq)
	const trimmedQuery = filterPayload?.query?.trim()
	const hasFilter =
		filterPayload?.stage !== undefined ||
		filterPayload?.gradeOrTrack !== undefined ||
		filterPayload?.subject !== undefined ||
		(trimmedQuery !== undefined && trimmedQuery.length > 0)
	const rpcPayload: Record<string, unknown> = {
		...(filterPayload?.stage !== undefined
			? { stage: filterPayload.stage }
			: {}),
		...(filterPayload?.gradeOrTrack !== undefined
			? { gradeOrTrack: filterPayload.gradeOrTrack }
			: {}),
		...(filterPayload?.subject !== undefined
			? { subject: filterPayload.subject }
			: {}),
		...(trimmedQuery !== undefined && trimmedQuery.length > 0
			? { query: trimmedQuery }
			: {})
	}
	const remoteRaw = await callAhademyRpc<ReadonlyArray<unknown>>(
		"ListConceptPacks",
		rpcPayload,
		options
	)
	if (conceptCatalogHydrationSeqByRegistry.get(registry) !== requestSeq) {
		return AsyncResult.getOrElse(registry.get(conceptCatalogAtom), () =>
			loadConceptCatalogFromStorage()
		)
	}
	if (remoteRaw !== null) {
		const decoded = decodeConceptPackArray(remoteRaw)
		if (decoded._tag === "Some" && decoded.value.length > 0) {
			const existingCatalog = AsyncResult.getOrElse(
				registry.get(conceptCatalogAtom),
				() => HIGH_SCHOOL_SEED_PACKS
			)
			const baseSeeds = hasFilter ? existingCatalog : HIGH_SCHOOL_SEED_PACKS
			const mergedWithSeeds = mergeConceptCatalogWithSeeds(
				decoded.value,
				baseSeeds
			)
			const merged = mergeConceptCatalogWithSeeds(
				loadStoredCustomConceptPacks(),
				mergedWithSeeds
			)
			registry.set(conceptCatalogAtom, AsyncResult.success(merged))
			return merged
		}
	}
	return AsyncResult.getOrElse(registry.get(conceptCatalogAtom), () =>
		loadConceptCatalogFromStorage()
	)
}

export function upsertConceptPackInAtoms(
	registry: AtomRegistry.AtomRegistry,
	pack: ConceptPack,
	options?: AhademyRpcCallOptions | undefined
): void {
	const currentStored = loadStoredCustomConceptPacks()
	const nextStored = [
		pack,
		...currentStored.filter((item) => item.conceptId !== pack.conceptId)
	]
	saveCustomConceptPacksToStorage(nextStored)

	const currentCatalog = AsyncResult.getOrElse(
		registry.get(conceptCatalogAtom),
		() => loadConceptCatalogFromStorage()
	)
	const exists = currentCatalog.some(
		(item) => item.conceptId === pack.conceptId
	)
	const nextCatalog = exists
		? currentCatalog.map((item) =>
				item.conceptId === pack.conceptId ? pack : item
			)
		: [...currentCatalog, pack]

	registry.set(conceptCatalogAtom, AsyncResult.success(nextCatalog))
	dispatchAhademyRpc(
		"UpsertConceptPack",
		{
			actorUserId: "user-admin-1",
			pack
		},
		options
	)
}

export function deleteConceptPackFromAtoms(
	registry: AtomRegistry.AtomRegistry,
	conceptId: string,
	options?: AhademyRpcCallOptions | undefined
): void {
	const currentStored = loadStoredCustomConceptPacks()
	const nextStored = currentStored.filter(
		(item) => item.conceptId !== conceptId
	)
	saveCustomConceptPacksToStorage(nextStored)

	const seedMatch = HIGH_SCHOOL_SEED_PACKS.find(
		(seed) => seed.conceptId === conceptId
	)
	const currentCatalog = AsyncResult.getOrElse(
		registry.get(conceptCatalogAtom),
		() => loadConceptCatalogFromStorage()
	)
	const nextCatalog =
		seedMatch !== undefined
			? currentCatalog.map((item) =>
					item.conceptId === conceptId ? seedMatch : item
				)
			: currentCatalog.filter((item) => item.conceptId !== conceptId)

	registry.set(conceptCatalogAtom, AsyncResult.success(nextCatalog))
	dispatchAhademyRpc(
		"DeleteConceptPack",
		{
			actorUserId: "user-admin-1",
			conceptId
		},
		options
	)
}
