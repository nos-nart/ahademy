import type {
	DaemonChatChunk,
	DaemonChatStreamRequest,
	RuntimeProviderId,
	RuntimeProviderSnapshot
} from "@ahademy/domain/desktop"
import type { ProviderRuntimeError } from "@ahademy/domain/errors"
import type { Effect, Stream } from "effect"

export interface LocalProviderDriver {
	readonly id: RuntimeProviderId
	readonly probe: () => Effect.Effect<RuntimeProviderSnapshot>
	readonly streamChat: (
		request: DaemonChatStreamRequest
	) => Stream.Stream<DaemonChatChunk, ProviderRuntimeError>
}
