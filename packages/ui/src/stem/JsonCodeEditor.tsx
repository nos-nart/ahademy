import { defaultKeymap, history, historyKeymap } from "@codemirror/commands"
import { json, jsonLanguage } from "@codemirror/lang-json"
import { bracketMatching, HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import { Annotation, Compartment, EditorState } from "@codemirror/state"
import {
	drawSelection,
	dropCursor,
	EditorView,
	highlightActiveLine,
	highlightActiveLineGutter,
	keymap,
	lineNumbers
} from "@codemirror/view"
import { tags } from "@lezer/highlight"
import { Cause, Effect, Exit, Option, Schema } from "effect"
import { AlertCircle, AlignLeft, Braces, CheckCircle2 } from "lucide-react"
import { useEffect, useLayoutEffect, useMemo, useRef } from "react"
import { Button } from "../components/button"
import { cn } from "../lib/utils"

export type JsonValidationResult =
	| { readonly _tag: "Valid"; readonly value: unknown }
	| { readonly _tag: "Empty" }
	| {
			readonly _tag: "Invalid"
			readonly message: string
			readonly line?: number | undefined
			readonly column?: number | undefined
	  }

export interface JsonCodeEditorLabels {
	readonly formatButton: string
	readonly validLabel: string
	readonly invalidLabel: string
	readonly emptyLabel: string
	readonly errorPositionFormat: (line: number, column: number) => string
}

export interface JsonCodeEditorProps {
	readonly value: string
	readonly onChange: (nextValue: string) => void
	readonly ariaLabel?: string | undefined
	readonly readOnly?: boolean | undefined
	readonly className?: string | undefined
	readonly minHeightClassName?: string | undefined
	readonly labels?: Partial<JsonCodeEditorLabels> | undefined
}

const DEFAULT_JSON_EDITOR_LABELS: JsonCodeEditorLabels = {
	formatButton: "Format JSON",
	validLabel: "Valid JSON",
	invalidLabel: "Invalid JSON",
	emptyLabel: "Empty",
	errorPositionFormat: (line, column) => `Line ${line}, col ${column}`
}

const JsonUnknownSchema = Schema.fromJsonString(Schema.Unknown)
const JsonPrettyUnknownSchema = Schema.fromJsonString(Schema.Unknown, {
	space: 2
})
const decodeJsonUnknownExit = Schema.decodeUnknownExit(JsonUnknownSchema)
const encodePrettyJsonExit = Schema.encodeExit(JsonPrettyUnknownSchema)

const ExternalSyncAnnotation = Annotation.define<boolean>()
const readOnlyCompartment = new Compartment()
const contentAttributesCompartment = new Compartment()

const jsonEditorTheme = EditorView.theme({
	"&": {
		flex: "1 1 auto",
		minHeight: "100%",
		color: "var(--color-foreground)",
		backgroundColor: "transparent",
		fontSize: "12.5px",
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
	},
	"&.cm-focused": {
		outline: "none"
	},
	".cm-scroller": {
		fontFamily: "inherit",
		lineHeight: "1.6",
		overflow: "auto",
		minHeight: "100%"
	},
	".cm-content": {
		minHeight: "100%",
		padding: "10px 12px",
		caretColor: "var(--color-foreground)"
	},
	".cm-cursor, .cm-dropCursor": {
		borderLeftColor: "var(--color-foreground)"
	},
	"&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
		backgroundColor: "color-mix(in oklab, var(--color-primary) 22%, transparent) !important"
	},
	".cm-gutters": {
		backgroundColor: "color-mix(in oklab, var(--color-muted) 25%, transparent)",
		color: "var(--color-muted-foreground)",
		borderRight: "1px solid color-mix(in oklab, var(--color-border) 60%, transparent)",
		fontVariantNumeric: "tabular-nums",
		userSelect: "none"
	},
	".cm-lineNumbers .cm-gutterElement": {
		padding: "0 10px 0 8px",
		minWidth: "2.5rem"
	},
	".cm-activeLine": {
		backgroundColor: "color-mix(in oklab, var(--color-muted) 35%, transparent)"
	},
	".cm-activeLineGutter": {
		backgroundColor: "color-mix(in oklab, var(--color-muted) 55%, transparent)",
		color: "var(--color-foreground)"
	},
	"&.cm-focused .cm-matchingBracket": {
		backgroundColor: "color-mix(in oklab, var(--color-primary) 18%, transparent)",
		outline: "1px solid color-mix(in oklab, var(--color-primary) 45%, transparent)",
		borderRadius: "2px"
	},
	"&.cm-focused .cm-nonmatchingBracket": {
		backgroundColor: "color-mix(in oklab, var(--color-destructive) 18%, transparent)",
		outline: "1px solid color-mix(in oklab, var(--color-destructive) 55%, transparent)",
		borderRadius: "2px"
	}
})

const jsonHighlightStyle = syntaxHighlighting(
	HighlightStyle.define([
		{
			tag: tags.propertyName,
			color: "var(--color-math-command)",
			fontWeight: "500"
		},
		{
			tag: tags.string,
			color: "var(--color-math-fn)"
		},
		{
			tag: tags.number,
			color: "var(--color-math-num)"
		},
		{
			tag: [tags.bool, tags.null],
			color: "var(--color-math-var)",
			fontWeight: "600"
		},
		{
			tag: [tags.brace, tags.squareBracket, tags.separator, tags.punctuation],
			color: "var(--color-muted-foreground)"
		},
		{
			tag: tags.invalid,
			color: "var(--color-destructive)",
			textDecoration: "underline wavy"
		}
	])
)

function offsetToLineColumn(
	source: string,
	offset: number
): { readonly line: number; readonly column: number } {
	const clamped = Math.max(0, Math.min(offset, source.length))
	let line = 1
	let column = 1
	for (let index = 0; index < clamped; index += 1) {
		const code = source.charCodeAt(index)
		if (code === 10) {
			line += 1
			column = 1
		} else if (code !== 13) {
			column += 1
		}
	}
	return { line, column }
}

function extractSyntaxErrorLocation(
	source: string,
	message: string
): { readonly line?: number | undefined; readonly column?: number | undefined } {
	const lineColumnMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message)
	if (lineColumnMatch?.[1] !== undefined && lineColumnMatch[2] !== undefined) {
		const line = Number.parseInt(lineColumnMatch[1], 10)
		const column = Number.parseInt(lineColumnMatch[2], 10)
		if (Number.isFinite(line) && Number.isFinite(column) && line > 0 && column > 0) {
			return { line, column }
		}
	}
	const positionMatch = /position\s+(\d+)/i.exec(message)
	if (positionMatch?.[1] !== undefined) {
		const offset = Number.parseInt(positionMatch[1], 10)
		if (Number.isFinite(offset) && offset >= 0) {
			return offsetToLineColumn(source, offset)
		}
	}
	const tree = jsonLanguage.parser.parse(source)
	let errorOffset: number | undefined
	tree.iterate({
		enter: (node) => {
			if (node.type.isError && errorOffset === undefined) {
				errorOffset = node.from
				return false
			}
			return undefined
		}
	})
	if (errorOffset !== undefined) {
		return offsetToLineColumn(source, errorOffset)
	}
	return {}
}

function extractJsonSyntaxMessage(source: string, fallback: string): string {
	const syntaxExit = Effect.runSyncExit(
		Effect.try({
			try: () => JSON.parse(source),
			catch: (error): string => (error instanceof Error ? error.message : String(error))
		})
	)
	if (Exit.isFailure(syntaxExit)) {
		return Option.getOrElse(Cause.findErrorOption(syntaxExit.cause), () => fallback)
	}
	return fallback
}

export function parseJsonValidation(source: string): JsonValidationResult {
	if (source.trim().length === 0) {
		return { _tag: "Empty" }
	}
	const exit = decodeJsonUnknownExit(source)
	if (Exit.isSuccess(exit)) {
		return { _tag: "Valid", value: exit.value }
	}
	const fallbackMessage = Cause.pretty(exit.cause)
	const message = extractJsonSyntaxMessage(source, fallbackMessage)
	const location = extractSyntaxErrorLocation(source, message)
	return {
		_tag: "Invalid",
		message,
		line: location.line,
		column: location.column
	}
}

export function formatJsonString(
	source: string
):
	| { readonly ok: true; readonly formatted: string }
	| { readonly ok: false; readonly message: string } {
	const parsed = parseJsonValidation(source)
	if (parsed._tag === "Empty") {
		return { ok: false, message: "JSON input is empty." }
	}
	if (parsed._tag === "Invalid") {
		return { ok: false, message: parsed.message }
	}
	const encoded = encodePrettyJsonExit(parsed.value)
	if (Exit.isSuccess(encoded)) {
		return { ok: true, formatted: encoded.value }
	}
	return { ok: false, message: Cause.pretty(encoded.cause) }
}

export function JsonCodeEditor({
	value,
	onChange,
	ariaLabel,
	readOnly = false,
	className,
	minHeightClassName,
	labels
}: JsonCodeEditorProps) {
	const resolvedLabels: JsonCodeEditorLabels = {
		...DEFAULT_JSON_EDITOR_LABELS,
		...labels
	}
	const resolvedAriaLabel = ariaLabel ?? "JSON editor"
	const validation = useMemo(() => parseJsonValidation(value), [value])

	const mountRef = useRef<HTMLDivElement | null>(null)
	const viewRef = useRef<EditorView | null>(null)
	const onChangeRef = useRef(onChange)
	const initialValueRef = useRef(value)
	const initialReadOnlyRef = useRef(readOnly)
	const initialAriaLabelRef = useRef(resolvedAriaLabel)

	useLayoutEffect(() => {
		onChangeRef.current = onChange
		initialValueRef.current = value
		initialReadOnlyRef.current = readOnly
		initialAriaLabelRef.current = resolvedAriaLabel
	})

	useEffect(() => {
		const container = mountRef.current
		if (container === null) {
			return
		}
		const state = EditorState.create({
			doc: initialValueRef.current,
			extensions: [
				json(),
				jsonEditorTheme,
				jsonHighlightStyle,
				lineNumbers(),
				highlightActiveLineGutter(),
				highlightActiveLine(),
				drawSelection(),
				dropCursor(),
				EditorView.lineWrapping,
				history(),
				bracketMatching(),
				keymap.of([...defaultKeymap, ...historyKeymap]),
				readOnlyCompartment.of([
					EditorState.readOnly.of(initialReadOnlyRef.current),
					EditorView.editable.of(!initialReadOnlyRef.current)
				]),
				contentAttributesCompartment.of(
					EditorView.contentAttributes.of({
						"aria-label": initialAriaLabelRef.current
					})
				),
				EditorView.updateListener.of((update) => {
					if (!update.docChanged) {
						return
					}
					const isExternalSync = update.transactions.every(
						(transaction) => transaction.annotation(ExternalSyncAnnotation) === true
					)
					if (isExternalSync) {
						return
					}
					onChangeRef.current(update.state.doc.toString())
				})
			]
		})
		const view = new EditorView({
			state,
			parent: container
		})
		viewRef.current = view

		return () => {
			view.destroy()
			viewRef.current = null
		}
	}, [])

	useEffect(() => {
		const view = viewRef.current
		if (view === null) {
			return
		}
		const current = view.state.doc.toString()
		if (value === current) {
			return
		}
		view.dispatch({
			changes: { from: 0, to: current.length, insert: value },
			annotations: ExternalSyncAnnotation.of(true)
		})
	}, [value])

	useEffect(() => {
		const view = viewRef.current
		if (view === null) {
			return
		}
		view.dispatch({
			effects: readOnlyCompartment.reconfigure([
				EditorState.readOnly.of(readOnly),
				EditorView.editable.of(!readOnly)
			])
		})
	}, [readOnly])

	useEffect(() => {
		const view = viewRef.current
		if (view === null) {
			return
		}
		view.dispatch({
			effects: contentAttributesCompartment.reconfigure(
				EditorView.contentAttributes.of({
					"aria-label": resolvedAriaLabel
				})
			)
		})
	}, [resolvedAriaLabel])

	const handleFormat = () => {
		if (readOnly) {
			return
		}
		const formattedResult = formatJsonString(value)
		if (formattedResult.ok) {
			onChange(formattedResult.formatted)
		}
	}

	const isInvalid = validation._tag === "Invalid"

	return (
		<div
			data-slot="json-code-editor"
			data-invalid={isInvalid ? "true" : undefined}
			className={cn(
				"flex flex-col overflow-hidden rounded border border-border bg-background transition-[border-color,box-shadow] duration-150 focus-within:border-primary-border focus-within:ring-2 focus-within:ring-ring/40",
				isInvalid && "border-destructive/75 focus-within:border-destructive",
				className
			)}
		>
			<div className="flex items-center justify-between gap-2 border-b border-border/75 bg-muted/25 px-3 py-1.5">
				{validation._tag === "Valid" ? (
					<span
						data-slot="json-editor-status"
						data-status="valid"
						className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
					>
						<CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
						<span>{resolvedLabels.validLabel}</span>
					</span>
				) : validation._tag === "Invalid" ? (
					<span
						data-slot="json-editor-status"
						data-status="invalid"
						className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive"
					>
						<AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
						<span>
							{resolvedLabels.invalidLabel}
							{validation.line !== undefined && validation.column !== undefined
								? ` (${resolvedLabels.errorPositionFormat(validation.line, validation.column)})`
								: ""}
						</span>
					</span>
				) : (
					<span
						data-slot="json-editor-status"
						data-status="empty"
						className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
					>
						<Braces className="size-3.5 shrink-0" aria-hidden="true" />
						<span>{resolvedLabels.emptyLabel}</span>
					</span>
				)}
				<Button
					type="button"
					size="xs"
					variant="outline"
					data-slot="json-editor-format-btn"
					disabled={readOnly || validation._tag !== "Valid"}
					onClick={handleFormat}
				>
					<AlignLeft className="size-3.5 shrink-0" aria-hidden="true" />
					<span>{resolvedLabels.formatButton}</span>
				</Button>
			</div>
			<div
				ref={mountRef}
				data-slot="json-editor-surface"
				className={cn(
					"flex min-h-[24rem] max-h-[36rem] flex-col overflow-auto",
					minHeightClassName
				)}
			/>
			{validation._tag === "Invalid" ? (
				<div
					data-slot="json-editor-error"
					role="alert"
					className="flex items-start gap-2 border-t border-destructive/40 bg-destructive/8 px-3 py-2 text-xs text-destructive"
				>
					<AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
					<div className="min-w-0 flex-1 break-words font-mono leading-relaxed">
						{validation.line !== undefined && validation.column !== undefined ? (
							<span className="mr-1.5 font-sans font-semibold">
								{resolvedLabels.errorPositionFormat(validation.line, validation.column)}:
							</span>
						) : null}
						<span>{validation.message}</span>
					</div>
				</div>
			) : null}
		</div>
	)
}
