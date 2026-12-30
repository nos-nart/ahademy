import { ErrorBoundary, Textarea } from "@ahademy/ui"
import type { JsonCodeEditorProps } from "@ahademy/ui/editor"
import { Suspense } from "react"
import { useI18n } from "../i18n"
import { lazyWithRetry } from "./lazy-with-retry"
import { useIsHydratedClient } from "./use-is-hydrated-client"

const AsyncJsonCodeEditor = lazyWithRetry("JsonCodeEditor", () =>
	import("@ahademy/ui/editor").then((mod) => ({
		default: mod.JsonCodeEditor
	}))
)

export interface LazyJsonCodeEditorProps extends JsonCodeEditorProps {
	readonly dataSlot?: string | undefined
}

function JsonEditorFallback({
	value,
	onChange,
	ariaLabel,
	readOnly,
	className,
	minHeightClassName
}: JsonCodeEditorProps) {
	const fallbackClassName = [minHeightClassName ?? "min-h-[24rem]", "font-mono text-xs", className]
		.filter(Boolean)
		.join(" ")

	return (
		<Textarea
			variant="outline"
			aria-label={ariaLabel}
			readOnly={readOnly}
			value={value}
			onChange={(event) => onChange(event.currentTarget.value)}
			className={fallbackClassName}
		/>
	)
}

export function LazyJsonCodeEditor(props: LazyJsonCodeEditorProps) {
	const { dataSlot, labels, ...editorProps } = props
	const { t } = useI18n()
	const isHydratedClient = useIsHydratedClient()

	const localizedLabels = {
		formatButton: t.editor.jsonFormatButton,
		validLabel: t.editor.jsonValidLabel,
		invalidLabel: t.editor.jsonInvalidLabel,
		emptyLabel: t.editor.jsonEmptyLabel,
		errorPositionFormat: t.editor.jsonErrorPositionFormat,
		...labels
	}

	const fallbackEditor = <JsonEditorFallback {...editorProps} />

	return (
		<div data-slot={dataSlot} className="min-w-0">
			{isHydratedClient ? (
				<ErrorBoundary fallback={fallbackEditor}>
					<Suspense fallback={fallbackEditor}>
						<AsyncJsonCodeEditor {...editorProps} labels={localizedLabels} />
					</Suspense>
				</ErrorBoundary>
			) : (
				fallbackEditor
			)}
		</div>
	)
}
