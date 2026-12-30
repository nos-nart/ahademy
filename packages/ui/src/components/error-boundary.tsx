import * as React from "react"

export interface ErrorBoundaryFallbackProps {
	readonly error: Error
	readonly reset: () => void
}

export interface ErrorBoundaryProps {
	readonly children: React.ReactNode
	readonly fallback:
		| React.ReactNode
		| ((props: ErrorBoundaryFallbackProps) => React.ReactNode)
	readonly resetKey?: string | number | undefined
	readonly onError?: ((error: Error, errorInfo: React.ErrorInfo) => void) | undefined
}

interface ErrorBoundaryState {
	readonly error: Error | null
	readonly lastResetKey: string | number | undefined
}

function normalizeBoundaryError(error: unknown): Error {
	if (error instanceof Error) {
		return error
	}
	return new Error(typeof error === "string" ? error : "Unexpected render error")
}

export class ErrorBoundary extends React.Component<
	ErrorBoundaryProps,
	ErrorBoundaryState
> {
	static getDerivedStateFromProps(
		nextProps: ErrorBoundaryProps,
		prevState: ErrorBoundaryState
	): Partial<ErrorBoundaryState> | null {
		if (!Object.is(nextProps.resetKey, prevState.lastResetKey)) {
			return {
				error: null,
				lastResetKey: nextProps.resetKey
			}
		}
		return null
	}

	static getDerivedStateFromError(error: unknown): Partial<ErrorBoundaryState> {
		return {
			error: normalizeBoundaryError(error)
		}
	}

	override state: ErrorBoundaryState = {
		error: null,
		lastResetKey: this.props.resetKey
	}

	override componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
		this.props.onError?.(normalizeBoundaryError(error), errorInfo)
	}

	private readonly handleReset = (): void => {
		this.setState({ error: null })
	}

	override render(): React.ReactNode {
		const { error } = this.state
		if (error !== null) {
			const { fallback } = this.props
			return typeof fallback === "function"
				? fallback({ error, reset: this.handleReset })
				: fallback
		}
		return this.props.children
	}
}
