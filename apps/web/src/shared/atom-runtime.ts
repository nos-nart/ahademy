import {
	ProviderConfigMachine,
	type ProviderConfigService
} from "@ahademy/domain"
import type { Machine } from "@typeonce/effect-machine"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"
import { Layer } from "effect"
import { Atom } from "effect/reactivity"
import { ProviderConfigServiceLive } from "./provider-config-service-live"
import { StorageServiceLive } from "./storage-service-live"

export const AppLayer = ProviderConfigServiceLive.pipe(
	Layer.provideMerge(StorageServiceLive)
)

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
