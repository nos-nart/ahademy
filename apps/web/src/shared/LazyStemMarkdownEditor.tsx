import { LinkPreviewMetadata } from "@ahademy/domain"
import { Input, Textarea } from "@ahademy/ui"
import type { StemMarkdownEditorProps } from "@ahademy/ui/editor"
import { useAtom } from "@effect/atom-react"
import { Option, Schema } from "effect"
import { Atom } from "effect/reactivity"
import { lazy, Suspense, useMemo } from "react"
import { useI18n } from "../i18n"
import { generateGeometryFromPrompt } from "./geometry-ai"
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

const AsyncStemMarkdownEditor = lazy(() =>
	import("@ahademy/ui/editor").then((mod) => ({
		default: mod.StemMarkdownEditor
	}))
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

export function LazyStemMarkdownEditor(props: LazyStemMarkdownEditorProps) {
	const { dataSlot, fallbackRows, deferUntilFocus, ...editorProps } = props
	const { t } = useI18n()
	const shouldDefer = deferUntilFocus ?? props.variant === "inline"
	const activatedAtom = useMemo(() => Atom.make(false), [])
	const isHydratedClient = useIsHydratedClient()
	const [activated, setActivated] = useAtom(activatedAtom)

	const activate = shouldDefer ? () => setActivated(true) : undefined
	const showLiveEditor = isHydratedClient && (!shouldDefer || activated)

	return (
		<div data-slot={dataSlot} className="min-w-0">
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
						autoFocus={editorProps.autoFocus ?? (shouldDefer && activated)}
					/>
				</Suspense>
			) : (
				<EditorFallbackInput {...editorProps} fallbackRows={fallbackRows} onActivate={activate} />
			)}
		</div>
	)
}
