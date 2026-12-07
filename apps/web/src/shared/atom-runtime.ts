import {
	BrowserHttpClientLive,
	BrowserProviderRuntimeLive,
	ByokProviderServiceLive,
	ProviderConfigMachine,
	type ProviderConfigService,
	type SchedulePersistenceService,
	StudentScheduleMachine
} from "@ahademy/domain"
import type { Machine } from "@typeonce/effect-machine"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { type Effect, Layer, ManagedRuntime } from "effect"
import { Atom } from "effect/reactivity"
import { SchedulePersistenceServiceLive } from "../domains/schedule/schedule-persistence-live"
import { getDesktopBridge } from "./desktop-bridge"
import {
	makeDesktopByokProviderServiceLive,
	makeDesktopProviderRuntimeLive
} from "./desktop-provider-runtime-live"
import {
	makeDesktopPersistedSecretStore,
	makeProviderConfigServiceLive,
	ProviderConfigServiceLive
} from "./provider-config-service-live"
import { StorageServiceLive } from "./storage-service-live"

export function resolveRuntimeAppLayer() {
	const desktopBridge = getDesktopBridge()
	const basePlatformLayer = Layer.mergeAll(
		BrowserHttpClientLive,
		StorageServiceLive
	)
	if (desktopBridge !== undefined) {
		const desktopByokLayer = makeDesktopByokProviderServiceLive(desktopBridge)
		const desktopRuntimeLayer = makeDesktopProviderRuntimeLive(desktopBridge).pipe(
			Layer.provideMerge(desktopByokLayer)
		)
		return Layer.mergeAll(
			makeProviderConfigServiceLive(
				undefined,
				makeDesktopPersistedSecretStore(desktopBridge)
			),
			desktopRuntimeLayer,
			SchedulePersistenceServiceLive
		).pipe(Layer.provideMerge(basePlatformLayer))
	}

	const browserRuntimeLayer = BrowserProviderRuntimeLive.pipe(
		Layer.provideMerge(ByokProviderServiceLive)
	)
	return Layer.mergeAll(
		ProviderConfigServiceLive,
		browserRuntimeLayer,
		SchedulePersistenceServiceLive
	).pipe(Layer.provideMerge(basePlatformLayer))
}

export const AppLayer = resolveRuntimeAppLayer()

export type AppLayerServices = Layer.Success<typeof AppLayer>

export const appManagedRuntime = ManagedRuntime.make(AppLayer)

export const runAppEffect = <A, E>(
	effect: Effect.Effect<A, E, AppLayerServices>,
	options?: { readonly signal?: AbortSignal | undefined }
): Promise<A> => appManagedRuntime.runPromise(effect, options)

export const appAtomRuntime = Atom.runtime(AppLayer)

export const MachineAtoms = AtomMachine.bind(appAtomRuntime)

type ProviderConfigMachineType = typeof ProviderConfigMachine
type ProviderConfigMachineState = Machine.Machine.Snapshot<
	Machine.Machine.States<ProviderConfigMachineType>
>
type ProviderConfigMachineEvent = Machine.Machine.EventInput<
	Machine.Machine.InputEvent<ProviderConfigMachineType>
>
type ProviderConfigMachineRuntimeError =
	| Machine.Machine.Error<ProviderConfigMachineType>
	| Machine.ActionError<Machine.Machine.Services<ProviderConfigMachineType>>
	| Machine.InfiniteTransitionError
	| Machine.MachineSchemaDecodeError
	| Machine.StoppedError
type ProviderConfigMachineStartError =
	| Machine.Machine.InitialError<ProviderConfigMachineType>
	| Machine.Machine.Error<ProviderConfigMachineType>
	| Machine.ActionError<
			| Machine.Machine.InitialServices<ProviderConfigMachineType>
			| Machine.Machine.Services<ProviderConfigMachineType>
	  >
	| Machine.InfiniteTransitionError
	| Machine.MachineSchemaDecodeError
	| Machine.StartupError
	| Machine.StoppedError

export type ProviderConfigMachineBridge = AtomMachine.MachineAtom<
	ProviderConfigMachineState,
	ProviderConfigMachineEvent,
	ProviderConfigMachineRuntimeError,
	Machine.Machine.Output<ProviderConfigMachineType>,
	ProviderConfigMachineStartError,
	Machine.Machine.EmittedEvent<ProviderConfigMachineType>
>

export const ProviderConfigMachineAtom: ProviderConfigMachineBridge =
	MachineAtoms.make(ProviderConfigMachine)

export const createProviderConfigMachineAtom = (
	layer: Layer.Layer<ProviderConfigService>
): ProviderConfigMachineBridge =>
	AtomMachine.bind(Atom.runtime(layer)).make(ProviderConfigMachine)

type StudentScheduleMachineType = typeof StudentScheduleMachine
type StudentScheduleMachineState = Machine.Machine.Snapshot<
	Machine.Machine.States<StudentScheduleMachineType>
>
type StudentScheduleMachineEvent = Machine.Machine.EventInput<
	Machine.Machine.InputEvent<StudentScheduleMachineType>
>
type StudentScheduleMachineRuntimeError =
	| Machine.Machine.Error<StudentScheduleMachineType>
	| Machine.ActionError<Machine.Machine.Services<StudentScheduleMachineType>>
	| Machine.InfiniteTransitionError
	| Machine.MachineSchemaDecodeError
	| Machine.StoppedError
type StudentScheduleMachineStartError =
	| Machine.Machine.InitialError<StudentScheduleMachineType>
	| Machine.Machine.Error<StudentScheduleMachineType>
	| Machine.ActionError<
			| Machine.Machine.InitialServices<StudentScheduleMachineType>
			| Machine.Machine.Services<StudentScheduleMachineType>
	  >
	| Machine.InfiniteTransitionError
	| Machine.MachineSchemaDecodeError
	| Machine.StartupError
	| Machine.StoppedError

export type StudentScheduleMachineBridge = AtomMachine.MachineAtom<
	StudentScheduleMachineState,
	StudentScheduleMachineEvent,
	StudentScheduleMachineRuntimeError,
	Machine.Machine.Output<StudentScheduleMachineType>,
	StudentScheduleMachineStartError,
	Machine.Machine.EmittedEvent<StudentScheduleMachineType>
>

export const StudentScheduleMachineAtom: StudentScheduleMachineBridge =
	MachineAtoms.make(StudentScheduleMachine)

export const createStudentScheduleMachineAtom = (
	layer: Layer.Layer<SchedulePersistenceService>
): StudentScheduleMachineBridge =>
	AtomMachine.bind(Atom.runtime(layer)).make(StudentScheduleMachine)
