import {
	Button,
	ErrorBoundary,
	type ErrorBoundaryFallbackProps
} from "@ahademy/ui"
import type { ReactNode } from "react"
import { useI18n } from "../i18n"

export interface ChunkErrorBoundaryProps {
	readonly children: ReactNode
	readonly fallback?:
		| ReactNode
		| ((props: ErrorBoundaryFallbackProps) => ReactNode)
		| undefined
	readonly resetKey?: string | number | undefined
	readonly onError?:
		| ((error: Error, errorInfo: React.ErrorInfo) => void)
		| undefined
}

function DefaultChunkErrorFallback({ reset }: ErrorBoundaryFallbackProps) {
	const { t } = useI18n()
	return (
		<div
			data-slot="chunk-error-fallback"
			role="alert"
			className="flex min-h-[240px] w-full flex-col items-center justify-center gap-3 rounded border border-border bg-muted/20 p-6 text-center"
		>
			<p className="max-w-md text-sm text-muted-foreground">
				{t.auth.errorNetwork}
			</p>
			<Button
				type="button"
				variant="outline"
				size="sm"
				data-slot="chunk-error-retry-btn"
				onClick={reset}
			>
				{t.schedule.syncRetryButton}
			</Button>
		</div>
	)
}

const renderDefaultChunkErrorFallback = (props: ErrorBoundaryFallbackProps) => (
	<DefaultChunkErrorFallback {...props} />
)

export function ChunkErrorBoundary({
	children,
	fallback,
	resetKey,
	onError
}: ChunkErrorBoundaryProps) {
	return (
		<ErrorBoundary
			fallback={fallback ?? renderDefaultChunkErrorFallback}
			resetKey={resetKey}
			onError={onError}
		>
			{children}
		</ErrorBoundary>
	)
}
