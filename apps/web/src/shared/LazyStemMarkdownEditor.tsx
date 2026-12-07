import { LinkPreviewMetadata } from "@ahademy/domain"
import { Input, Textarea } from "@ahademy/ui"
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
	const activatedAtom = useMemo(() => Atom.make(false), [])
	const observerRef = useRef<IntersectionObserver | null>(null)
	const isHydratedClient = useIsHydratedClient()
	const [activated, setActivated] = useAtom(activatedAtom)

	const activate = useCallback(() => {
		observerRef.current?.disconnect()
		observerRef.current = null
		setActivated(true)
	}, [setActivated])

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
							setActivated(true)
							return
						}
					}
				},
				{ rootMargin: "320px 0px" }
			)
			observer.observe(node)
			observerRef.current = observer
		},
		[activated, deferUntilFocus, deferUntilVisible, setActivated]
	)

	const showLiveEditor = isHydratedClient && (!shouldDefer || activated)

	return (
		<div ref={wrapperRef} data-slot={dataSlot} className="min-w-0">
			{showLiveEditor ? (
				<Suspense fallback={<EditorFallbackInput {...editorProps} fallbackRows={fallbackRows} />}>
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
						autoFocus={editorProps.autoFocus ?? (shouldDeferFocus && activated)}
					/>
				</Suspense>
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
