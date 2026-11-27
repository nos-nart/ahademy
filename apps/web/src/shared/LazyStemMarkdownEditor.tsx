import { Input, Textarea } from "@ahademy/ui"
import type { StemMarkdownEditorProps } from "@ahademy/ui/editor"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { lazy, Suspense, useId, useSyncExternalStore } from "react"

const AsyncStemMarkdownEditor = lazy(() =>
	import("@ahademy/ui/editor").then((mod) => ({
		default: mod.StemMarkdownEditor
	}))
)

const EMPTY_SUBSCRIBE = () => () => {}

function useIsHydratedClient(): boolean {
	return useSyncExternalStore(
		EMPTY_SUBSCRIBE,
		() => true,
		() => false
	)
}

const activatedEditorAtomFamily = Atom.family((_instanceId: string) =>
	Atom.make(false)
)

export interface LazyStemMarkdownEditorProps extends StemMarkdownEditorProps {
	readonly dataSlot?: string | undefined
	readonly fallbackRows?: number | undefined
	readonly deferUntilFocus?: boolean | undefined
}

function EditorFallbackInput({
	value,
	onChange,
	onBlur,
	placeholder,
	ariaLabel,
	readOnly,
	variant = "document",
	fallbackRows = 3,
	className,
	onActivate
}: Omit<LazyStemMarkdownEditorProps, "dataSlot" | "deferUntilFocus"> & {
	readonly onActivate?: (() => void) | undefined
}) {
	if (variant === "inline") {
		return (
			<Input
				aria-label={ariaLabel}
				placeholder={placeholder}
				readOnly={readOnly}
				value={value}
				onFocus={onActivate}
				onPointerDown={onActivate}
				onChange={(event) => onChange(event.currentTarget.value)}
				onBlur={onBlur}
				className={className}
			/>
		)
	}
	if (variant === "composer") {
		return (
			<div
				className="flex flex-col overflow-hidden rounded border-2 border-border bg-background"
				onPointerDown={onActivate}
			>
				{!readOnly ? (
					<div className="h-[42px] shrink-0 border-b border-border/70 bg-muted/25" />
				) : null}
				<Textarea
					aria-label={ariaLabel}
					placeholder={placeholder}
					readOnly={readOnly}
					rows={fallbackRows}
					value={value}
					onFocus={onActivate}
					onChange={(event) => onChange(event.currentTarget.value)}
					onBlur={onBlur}
					className={
						className ??
						"min-h-[96px] rounded-none border-0 shadow-none focus-visible:ring-0"
					}
				/>
			</div>
		)
	}
	return (
		<Textarea
			aria-label={ariaLabel}
			placeholder={placeholder}
			readOnly={readOnly}
			rows={fallbackRows}
			value={value}
			onFocus={onActivate}
			onPointerDown={onActivate}
			onChange={(event) => onChange(event.currentTarget.value)}
			onBlur={onBlur}
			className={className ?? "min-h-[164px]"}
		/>
	)
}

export function LazyStemMarkdownEditor(props: LazyStemMarkdownEditorProps) {
	const {
		dataSlot,
		fallbackRows,
		deferUntilFocus,
		...editorProps
	} = props
	const shouldDefer = deferUntilFocus ?? props.variant === "inline"
	const instanceId = useId()
	const isHydratedClient = useIsHydratedClient()
	const [activated, setActivated] = useAtom(
		activatedEditorAtomFamily(instanceId)
	)

	const activate = shouldDefer ? () => setActivated(true) : undefined
	const showLiveEditor = isHydratedClient && (!shouldDefer || activated)

	return (
		<div data-slot={dataSlot} className="min-w-0">
			{showLiveEditor ? (
				<Suspense
					fallback={
						<EditorFallbackInput
							{...editorProps}
							fallbackRows={fallbackRows}
						/>
					}
				>
					<AsyncStemMarkdownEditor
						{...editorProps}
						autoFocus={editorProps.autoFocus ?? (shouldDefer && activated)}
					/>
				</Suspense>
			) : (
				<EditorFallbackInput
					{...editorProps}
					fallbackRows={fallbackRows}
					onActivate={activate}
				/>
			)}
		</div>
	)
}
