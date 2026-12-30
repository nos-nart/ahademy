import { LinkPreviewMetadata } from "@ahademy/domain"
import { ErrorBoundary, Input, Textarea } from "@ahademy/ui"
import type { StemMarkdownEditorProps } from "@ahademy/ui/editor"
import { useAtom } from "@effect/atom-react"
import { Option, Schema } from "effect"
import { Atom } from "effect/reactivity"
import { memo, Suspense, useCallback, useMemo, useRef } from "react"
import { useI18n } from "../i18n"
import { generateGeometryFromPrompt } from "./geometry-ai"
import { lazyWithRetry } from "./lazy-with-retry"
import { callAhademyRpc } from "./rpc-client"
import { useIsHydratedClient } from "./use-is-hydrated-client"

const decodeLinkPreviewMetadataOption = Schema.decodeUnknownOption(LinkPreviewMetadata)

export async function unfurlLinkPreviewViaRpc(url: string): Promise<LinkPreviewMetadata | null> {
	const raw = await callAhademyRpc("UnfurlLinkPreview", { url })
	if (raw === null) {
		return null
	}
	const decoded = decodeLinkPreviewMetadataOption(raw)
	return Option.isSome(decoded) ? decoded.value : null
}

const AsyncStemMarkdownEditor = lazyWithRetry("StemMarkdownEditor", () =>
	import("@ahademy/ui/editor").then((mod) => ({
		default: mod.StemMarkdownEditor
	}))
)

export interface LazyStemMarkdownEditorProps extends StemMarkdownEditorProps {
	readonly dataSlot?: string | undefined
	readonly fallbackRows?: number | undefined
	readonly deferUntilFocus?: boolean | undefined
	readonly deferUntilVisible?: boolean | undefined
}

function EditorFallbackInput({
	value,
	onChange,
	onBlur,
	placeholder,
	ariaLabel,
	readOnly,
	variant = "document",
	embedded = false,
	fallbackRows = 3,
	className,
	onActivate
}: Omit<LazyStemMarkdownEditorProps, "dataSlot" | "deferUntilFocus" | "deferUntilVisible"> & {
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
		if (embedded) {
			return (
				<textarea
					aria-label={ariaLabel}
					placeholder={placeholder}
					readOnly={readOnly}
					rows={fallbackRows}
					value={value}
					onFocus={onActivate}
					onPointerDown={onActivate}
					onChange={(event) => onChange(event.currentTarget.value)}
					onBlur={onBlur}
					className={
						className ??
						"block max-h-72 min-h-[96px] w-full resize-none bg-transparent px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
					}
				/>
			)
		}
		return (
			<Textarea
				variant="outline"
				aria-label={ariaLabel}
				placeholder={placeholder}
				readOnly={readOnly}
				rows={fallbackRows}
				value={value}
				onFocus={onActivate}
				onPointerDown={onActivate}
				onChange={(event) => onChange(event.currentTarget.value)}
				onBlur={onBlur}
				className={className ?? "min-h-[96px]"}
			/>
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

export const LazyStemMarkdownEditor = memo(function LazyStemMarkdownEditor(
	props: LazyStemMarkdownEditorProps
) {
	const { dataSlot, fallbackRows, deferUntilFocus, deferUntilVisible, ...editorProps } = props
	const { t } = useI18n()
	const shouldDeferFocus = deferUntilFocus ?? props.variant === "inline"
	const shouldDeferVisibility =
		deferUntilVisible === true && typeof IntersectionObserver !== "undefined"
	const shouldDefer = shouldDeferFocus || shouldDeferVisibility
	const activationModeAtom = useMemo(
		() => Atom.make<"idle" | "visible" | "focus">("idle"),
		[]
	)
	const observerRef = useRef<IntersectionObserver | null>(null)
	const isHydratedClient = useIsHydratedClient()
	const [activationMode, setActivationMode] = useAtom(activationModeAtom)
	const activated = activationMode !== "idle"

	const activate = useCallback(() => {
		observerRef.current?.disconnect()
		observerRef.current = null
		setActivationMode("focus")
	}, [setActivationMode])

	const wrapperRef = useCallback(
		(node: HTMLDivElement | null) => {
			observerRef.current?.disconnect()
			observerRef.current = null
			if (
				node === null ||
				activated ||
				deferUntilVisible !== true ||
				deferUntilFocus === true ||
				typeof IntersectionObserver === "undefined"
			) {
				return
			}
			const observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) {
							observer.disconnect()
							observerRef.current = null
							setActivationMode("visible")
							return
						}
					}
				},
				{ rootMargin: "320px 0px" }
			)
			observer.observe(node)
			observerRef.current = observer
		},
		[activated, deferUntilFocus, deferUntilVisible, setActivationMode]
	)

	const showLiveEditor = isHydratedClient && (!shouldDefer || activated)
	const fallbackInput = (
		<EditorFallbackInput {...editorProps} fallbackRows={fallbackRows} />
	)

	return (
		<div ref={wrapperRef} data-slot={dataSlot} className="min-w-0">
			{showLiveEditor ? (
				<ErrorBoundary fallback={fallbackInput} resetKey={editorProps.docId}>
					<Suspense fallback={fallbackInput}>
						<AsyncStemMarkdownEditor
							{...editorProps}
							blockCopy={editorProps.blockCopy ?? t.editorBlocks}
							geometryCopy={editorProps.geometryCopy ?? t.geometryBuilder}
							onGenerateGeometryFromPrompt={
								editorProps.onGenerateGeometryFromPrompt ?? generateGeometryFromPrompt
							}
							onUnfurlLinkPreview={editorProps.onUnfurlLinkPreview ?? unfurlLinkPreviewViaRpc}
							paletteClearSearchAriaLabel={
								editorProps.paletteClearSearchAriaLabel ?? t.learnHero.searchClear
							}
							autoFocus={
								editorProps.autoFocus ??
								(shouldDeferFocus && activationMode === "focus")
							}
						/>
					</Suspense>
				</ErrorBoundary>
			) : (
				<EditorFallbackInput
					{...editorProps}
					fallbackRows={fallbackRows}
					onActivate={shouldDefer ? activate : undefined}
				/>
			)}
		</div>
	)
})
