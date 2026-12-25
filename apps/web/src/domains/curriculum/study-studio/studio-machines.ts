import {
	ConceptId,
	type CompiledMindMapOpsResult,
	type CompiledWhiteboardOpsResult,
	compileMindMapOps,
	compileWhiteboardOps,
	type MindMapNode,
	type MindMapOp,
	MindMapViewerEvents,
	MindMapViewerMachine,
	StemWhiteboardEvents,
	StemWhiteboardMachine,
	type StudioFocusedShape,
	toCompactMindMapOutline,
	toFocusedWhiteboardShapes,
	type WhiteboardBox,
	type WhiteboardCanvasOp,
	type WhiteboardCompileOptions,
	type WhiteboardLintIssue,
	type WhiteboardScene
} from "@ahademy/domain"
import type { MindMapViewerMachineAtom } from "@ahademy/ui"
import { AsyncResult, Atom, type AtomRegistry } from "effect/reactivity"
import { MachineAtoms } from "../../../shared/atom-runtime"
import { registerUserSessionResetHook } from "../../../shared/storage-service-live"
import {
	loadStoredMindMapForConcept,
	loadStoredWhiteboardForConcept,
	saveStoredMindMapForConcept,
	saveStoredWhiteboardForConcept
} from "../../progress/atoms"
import type { StemWhiteboardMachineAtom } from "./StemWhiteboard"

const whiteboardMachineAtomsByConceptId = new Map<
	string,
	StemWhiteboardMachineAtom
>()
const mindMapMachineAtomsByConceptId = new Map<
	string,
	MindMapViewerMachineAtom
>()

const mountedCleanupsByRegistry = new WeakMap<
	AtomRegistry.AtomRegistry,
	Map<object, () => void>
>()
const trackedRegistryRefs = new Set<WeakRef<AtomRegistry.AtomRegistry>>()

function ensureMachineMounted<A>(
	registry: AtomRegistry.AtomRegistry,
	machine: { readonly result: Atom.Atom<A> }
): void {
	let byMachine = mountedCleanupsByRegistry.get(registry)
	if (byMachine === undefined) {
		byMachine = new Map()
		mountedCleanupsByRegistry.set(registry, byMachine)
		for (const ref of trackedRegistryRefs) {
			if (ref.deref() === undefined) {
				trackedRegistryRefs.delete(ref)
			}
		}
		trackedRegistryRefs.add(new WeakRef(registry))
	}
	if (byMachine.has(machine)) {
		return
	}
	const unmount = registry.mount(machine.result)
	byMachine.set(machine, unmount)
}

export function getConceptWhiteboardMachineAtom(
	conceptId: string,
	fallbackScene?: WhiteboardScene | undefined
): StemWhiteboardMachineAtom {
	const existing = whiteboardMachineAtomsByConceptId.get(conceptId)
	if (existing !== undefined) {
		return existing
	}
	const stored = loadStoredWhiteboardForConcept(ConceptId.makeUnsafe(conceptId))
	const hasStoredContent =
		stored.elements.length > 0 ||
		stored.view !== null ||
		stored.background !== "dots"
	const initialScene = hasStoredContent ? stored : (fallbackScene ?? stored)
	const created = MachineAtoms.make(StemWhiteboardMachine, initialScene)
	whiteboardMachineAtomsByConceptId.set(conceptId, created)
	return created
}

export function getConceptMindMapMachineAtom(
	conceptId: string,
	fallbackRoot: MindMapNode
): MindMapViewerMachineAtom {
	const existing = mindMapMachineAtomsByConceptId.get(conceptId)
	if (existing !== undefined) {
		return existing
	}
	const initialRoot = loadStoredMindMapForConcept(conceptId) ?? fallbackRoot
	const created = MachineAtoms.make(MindMapViewerMachine, initialRoot)
	mindMapMachineAtomsByConceptId.set(conceptId, created)
	return created
}

export const studioSessionGenerationAtom = Atom.make(0)

export function resetConceptStudioMachineCache(
	registry?: AtomRegistry.AtomRegistry
): void {
	for (const ref of Array.from(trackedRegistryRefs)) {
		const liveRegistry = ref.deref()
		if (liveRegistry === undefined) {
			trackedRegistryRefs.delete(ref)
			continue
		}
		const cleanups = mountedCleanupsByRegistry.get(liveRegistry)
		if (cleanups !== undefined) {
			for (const unmount of cleanups.values()) {
				unmount()
			}
			cleanups.clear()
			mountedCleanupsByRegistry.delete(liveRegistry)
		}
		trackedRegistryRefs.delete(ref)
	}
	whiteboardMachineAtomsByConceptId.clear()
	mindMapMachineAtomsByConceptId.clear()
	if (registry !== undefined) {
		registry.set(
			studioSessionGenerationAtom,
			registry.get(studioSessionGenerationAtom) + 1
		)
	}
}

registerUserSessionResetHook(resetConceptStudioMachineCache)

export function readConceptWhiteboardScene(
	registry: AtomRegistry.AtomRegistry,
	conceptId: string,
	fallbackScene?: WhiteboardScene | undefined
): WhiteboardScene {
	const machine = getConceptWhiteboardMachineAtom(conceptId, fallbackScene)
	ensureMachineMounted(registry, machine)
	const result = registry.get(machine.result)
	return AsyncResult.isSuccess(result)
		? result.value.value.present
		: (fallbackScene ??
				loadStoredWhiteboardForConcept(ConceptId.makeUnsafe(conceptId)))
}

export function readConceptMindMapRoot(
	registry: AtomRegistry.AtomRegistry,
	conceptId: string,
	fallbackRoot: MindMapNode
): MindMapNode {
	const machine = getConceptMindMapMachineAtom(conceptId, fallbackRoot)
	ensureMachineMounted(registry, machine)
	const result = registry.get(machine.result)
	return AsyncResult.isSuccess(result)
		? result.value.value.rootNode
		: (loadStoredMindMapForConcept(conceptId) ?? fallbackRoot)
}

export interface ApplyConceptWhiteboardOpsOptions
	extends WhiteboardCompileOptions {
	readonly fallbackScene?: WhiteboardScene | undefined
}

export interface ApplyConceptWhiteboardOpsResult {
	readonly ok: boolean
	readonly appliedCount: number
	readonly shapes: ReadonlyArray<StudioFocusedShape>
	readonly adjusted: ReadonlyArray<string>
	readonly lints: ReadonlyArray<WhiteboardLintIssue>
	readonly didFitView: boolean
	readonly results: CompiledWhiteboardOpsResult["results"]
	readonly createdIds: ReadonlyArray<string>
	readonly removedIds: ReadonlyArray<string>
	readonly contentBounds: WhiteboardBox | null
}

export function applyConceptWhiteboardOps(
	registry: AtomRegistry.AtomRegistry,
	conceptId: string,
	ops: ReadonlyArray<WhiteboardCanvasOp>,
	options?: ApplyConceptWhiteboardOpsOptions | undefined
): ApplyConceptWhiteboardOpsResult {
	const currentScene = readConceptWhiteboardScene(
		registry,
		conceptId,
		options?.fallbackScene
	)
	const compiled = compileWhiteboardOps(currentScene, ops, options)
	const machine = getConceptWhiteboardMachineAtom(conceptId, currentScene)
	ensureMachineMounted(registry, machine)

	registry.set(
		machine.send,
		StemWhiteboardEvents.ApplyCanvasOps({
			ops: [...ops],
			...(options?.viewportWidth !== undefined
				? { viewportWidth: options.viewportWidth }
				: {}),
			...(options?.viewportHeight !== undefined
				? { viewportHeight: options.viewportHeight }
				: {}),
			...(options?.fitPadding !== undefined
				? { fitPadding: options.fitPadding }
				: {})
		})
	)

	const nextScene = readConceptWhiteboardScene(
		registry,
		conceptId,
		compiled.nextScene
	)
	saveStoredWhiteboardForConcept(ConceptId.makeUnsafe(conceptId), nextScene)

	return {
		ok: compiled.results.every((entry) => entry.ok),
		appliedCount: compiled.results.filter((entry) => entry.ok).length,
		shapes: toFocusedWhiteboardShapes(nextScene),
		adjusted: compiled.adjusted,
		lints: compiled.lints,
		didFitView: compiled.didFitView,
		results: compiled.results,
		createdIds: compiled.createdIds,
		removedIds: compiled.removedIds,
		contentBounds: compiled.contentBounds
	}
}

export interface ApplyConceptMindMapOpsResult {
	readonly ok: boolean
	readonly changed: boolean
	readonly outline: string
	readonly focusNodeId: string | null
	readonly results: CompiledMindMapOpsResult["results"]
}

export function applyConceptMindMapOps(
	registry: AtomRegistry.AtomRegistry,
	conceptId: string,
	ops: ReadonlyArray<MindMapOp>,
	fallbackRoot: MindMapNode
): ApplyConceptMindMapOpsResult {
	const currentRoot = readConceptMindMapRoot(registry, conceptId, fallbackRoot)
	const compiled = compileMindMapOps(currentRoot, ops)
	const machine = getConceptMindMapMachineAtom(conceptId, currentRoot)
	ensureMachineMounted(registry, machine)

	registry.set(
		machine.send,
		MindMapViewerEvents.ApplyTreeOps({
			ops: [...ops]
		})
	)

	const nextRoot = readConceptMindMapRoot(
		registry,
		conceptId,
		compiled.nextRoot
	)
	if (compiled.changed) {
		saveStoredMindMapForConcept(
			ConceptId.makeUnsafe(conceptId),
			nextRoot,
			nextRoot.label
		)
	}

	return {
		ok: compiled.results.every((entry) => entry.ok),
		changed: compiled.changed,
		outline: toCompactMindMapOutline(nextRoot),
		focusNodeId: compiled.focusNodeId,
		results: compiled.results
	}
}
