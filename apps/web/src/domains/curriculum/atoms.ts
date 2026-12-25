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
const decodeStoredSessionActorJson = Schema.decodeUnknownOption(
	Schema.fromJsonString(
		Schema.Struct({
			profile: Schema.optional(
				Schema.Struct({
					userId: Schema.String,
					authStatus: Schema.optional(Schema.String)
				})
			)
		})
	)
)

const STUDENT_PROGRESS_STORAGE_KEY = "ahademy:student-progress:v1"

export interface ConceptPackMutationOptions extends AhademyRpcCallOptions {
	readonly actorUserId?: string | undefined
}

function resolveActiveSessionActorUserId(
	explicitActorUserId?: string | undefined
): string | undefined {
	if (
		explicitActorUserId !== undefined &&
		explicitActorUserId.trim().length > 0 &&
		explicitActorUserId !== "guest"
	) {
		return explicitActorUserId.trim()
	}
	const raw = storageServiceImplementation.getItem(STUDENT_PROGRESS_STORAGE_KEY)
	if (raw === null || raw.trim().length === 0) {
		return undefined
	}
	const decoded = decodeStoredSessionActorJson(raw)
	if (decoded._tag === "None") {
		return undefined
	}
	const profile = decoded.value.profile
	if (profile === undefined || profile.authStatus !== "authenticated") {
		return undefined
	}
	const userId = profile.userId.trim()
	return userId.length > 0 && userId !== "guest" ? userId : undefined
}

export async function fetchConceptPackByIdFromRpc(
	conceptId: string,
	fallbackPack?: ConceptPack | undefined,
	options?: AhademyRpcCallOptions | undefined,
	includeUnpublishedFallback = false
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
	const candidate = storedCustom ?? fallbackPack
	if (
		candidate !== undefined &&
		!includeUnpublishedFallback &&
		candidate.status !== undefined &&
		candidate.status !== "published"
	) {
		return undefined
	}
	return candidate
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
	seedPacks: ReadonlyArray<ConceptPack> = HIGH_SCHOOL_SEED_PACKS,
	preferNewerVersion = false
): ReadonlyArray<ConceptPack> {
	const customById = new Map<string, ConceptPack>(
		customPacks.map((pack) => [pack.conceptId, pack])
	)
	const merged: Array<ConceptPack> = seedPacks.map((seed) => {
		const custom = customById.get(seed.conceptId)
		if (custom === undefined) {
			return seed
		}
		if ((seed.locale ?? "vi") === "en" && (custom.locale ?? "vi") !== "en") {
			return seed
		}
		if (preferNewerVersion && seed.version >= custom.version) {
			return seed
		}
		return custom
	})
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
	readonly includeUnpublished?: boolean | undefined
}

const conceptCatalogHydrationSeqByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	number
>()

const bumpConceptCatalogHydrationSeq = (
	registry: AtomRegistry.AtomRegistry
): number => {
	const nextSeq = (conceptCatalogHydrationSeqByRegistry.get(registry) ?? 0) + 1
	conceptCatalogHydrationSeqByRegistry.set(registry, nextSeq)
	return nextSeq
}

export function resetConceptCatalogInAtoms(
	registry: AtomRegistry.AtomRegistry
): void {
	bumpConceptCatalogHydrationSeq(registry)
	storageServiceImplementation.removeItem(PUBLISHED_CONCEPTS_STORAGE_KEY)
	registry.set(conceptCatalogAtom, AsyncResult.success(HIGH_SCHOOL_SEED_PACKS))
}

export async function hydrateConceptCatalogFromRpc(
	registry: AtomRegistry.AtomRegistry,
	options?: AhademyRpcCallOptions | undefined,
	filterPayload?: ConceptCatalogRpcFilterPayload | undefined
): Promise<ReadonlyArray<ConceptPack>> {
	const requestSeq = bumpConceptCatalogHydrationSeq(registry)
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
			: {}),
		...(filterPayload?.includeUnpublished === true
			? { includeUnpublished: true }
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
			const merged = mergeConceptCatalogWithSeeds(decoded.value, baseSeeds)
			if (!hasFilter) {
				const remoteIds = new Set(decoded.value.map((pack) => pack.conceptId))
				const seedVersionById = new Map(
					HIGH_SCHOOL_SEED_PACKS.map((seed) => [seed.conceptId, seed.version])
				)
				const nextStoredCustom = decoded.value.filter((pack) => {
					const seedVersion = seedVersionById.get(pack.conceptId)
					return seedVersion === undefined || pack.version > seedVersion
				})
				const prunedExisting = loadStoredCustomConceptPacks().filter((pack) =>
					remoteIds.has(pack.conceptId)
				)
				saveCustomConceptPacksToStorage(
					nextStoredCustom.length > 0 || prunedExisting.length === 0
						? nextStoredCustom
						: prunedExisting
				)
			}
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
	options?: ConceptPackMutationOptions | undefined
): void {
	bumpConceptCatalogHydrationSeq(registry)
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
	const actorUserId = resolveActiveSessionActorUserId(options?.actorUserId)
	dispatchAhademyRpc(
		"UpsertConceptPack",
		{
			...(actorUserId !== undefined ? { actorUserId } : {}),
			pack
		},
		options
	)
}

export function deleteConceptPackFromAtoms(
	registry: AtomRegistry.AtomRegistry,
	conceptId: string,
	options?: ConceptPackMutationOptions | undefined
): void {
	bumpConceptCatalogHydrationSeq(registry)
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
	const actorUserId = resolveActiveSessionActorUserId(options?.actorUserId)
	dispatchAhademyRpc(
		"DeleteConceptPack",
		{
			...(actorUserId !== undefined ? { actorUserId } : {}),
			conceptId
		},
		options
	)
}
