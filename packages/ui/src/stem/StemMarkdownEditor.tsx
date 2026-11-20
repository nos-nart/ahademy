import { defaultKeymap, history, historyKeymap } from "@codemirror/commands"
import { markdown, markdownLanguage } from "@codemirror/lang-markdown"
import { bracketMatching } from "@codemirror/language"
import { EditorState } from "@codemirror/state"
import {
	placeholder as cmPlaceholder,
	drawSelection,
	dropCursor,
	EditorView,
	highlightActiveLine,
	keymap
} from "@codemirror/view"
import { GFM } from "@lezer/markdown"
import { useEffect, useRef } from "react"
import { cn } from "../lib/utils"
import { stemEditorTheme, stemHighlightStyle } from "./stem-editor-theme"
import {
	insertStemSnippet,
	STEM_MARKDOWN_SNIPPETS,
	type StemMarkdownSnippet,
	stemLivePreview,
	stemMarkdownKeymap
} from "./stem-live-preview"

export interface StemMarkdownEditorProps {
	readonly docId: string
	readonly value: string
	readonly onChange: (nextValue: string) => void
	readonly onBlur?: (() => void) | undefined
	readonly placeholder?: string | undefined
	readonly locale?: "vi" | "en" | undefined
	readonly readOnly?: boolean | undefined
	readonly className?: string | undefined
	readonly ariaLabel?: string | undefined
}

interface EditorLocaleCopy {
	readonly defaultPlaceholder: string
	readonly editorAriaLabel: string
	readonly toolbarAriaLabel: string
	readonly shortcutHint: string
}

const EDITOR_COPY: Record<"vi" | "en", EditorLocaleCopy> = {
	vi: {
		defaultPlaceholder:
			"Viết ghi chú Markdown, công thức $n = \\frac{m}{M}$ hoặc bấm nút chèn nhanh bên trên...",
		editorAriaLabel: "Trình soạn thảo ghi chú Markdown và công thức STEM",
		toolbarAriaLabel: "Chèn nhanh công thức toán và STEM",
		shortcutHint: "Markdown • $LaTeX$"
	},
	en: {
		defaultPlaceholder:
			"Write Markdown notes, formulas like $n = \\frac{m}{M}$, or use quick-insert above...",
		editorAriaLabel: "STEM Markdown and math formula editor",
		toolbarAriaLabel: "Quick insert math and STEM snippets",
		shortcutHint: "Markdown • $LaTeX$"
	}
}

function getSnippetTitle(
	snippet: StemMarkdownSnippet,
	locale: "vi" | "en"
): string {
	return snippet.title[locale]
}

export function StemMarkdownEditor({
	docId,
	value,
	onChange,
	onBlur,
	placeholder,
	locale = "vi",
	readOnly = false,
	className,
	ariaLabel
}: StemMarkdownEditorProps) {
	const copy = EDITOR_COPY[locale]
	const resolvedPlaceholder = placeholder ?? copy.defaultPlaceholder
	const resolvedAriaLabel = ariaLabel ?? copy.editorAriaLabel

	const mountRef = useRef<HTMLDivElement | null>(null)
	const viewRef = useRef<EditorView | null>(null)
	const onChangeRef = useRef(onChange)
	const onBlurRef = useRef(onBlur)
	const lastEmittedRef = useRef(value)
	const suppressChangeRef = useRef(false)
	const mountedDocIdRef = useRef<string | null>(null)

	onChangeRef.current = onChange
	onBlurRef.current = onBlur

	const buildState = (doc: string): EditorState =>
		EditorState.create({
			doc,
			extensions: [
				history(),
				drawSelection(),
				dropCursor(),
				highlightActiveLine(),
				bracketMatching(),
				EditorView.lineWrapping,
				markdown({
					base: markdownLanguage,
					extensions: GFM
				}),
				stemEditorTheme,
				stemHighlightStyle,
				stemLivePreview(),
				cmPlaceholder(resolvedPlaceholder),
				keymap.of([
					...stemMarkdownKeymap(),
					...defaultKeymap,
					...historyKeymap
				]),
				EditorView.editable.of(!readOnly),
				EditorState.readOnly.of(readOnly),
				EditorView.contentAttributes.of({
					"aria-label": resolvedAriaLabel,
					spellcheck: "false"
				}),
				EditorView.updateListener.of((update) => {
					if (!update.docChanged || suppressChangeRef.current) {
						return
					}
					const next = update.state.doc.toString()
					lastEmittedRef.current = next
					onChangeRef.current(next)
				}),
				EditorView.domEventHandlers({
					blur: () => {
						onBlurRef.current?.()
						return false
					}
				})
			]
		})

	useEffect(() => {
		const container = mountRef.current
		if (container === null) {
			return
		}
		lastEmittedRef.current = value
		mountedDocIdRef.current = docId
		const view = new EditorView({
			state: buildState(value),
			parent: container
		})
		viewRef.current = view

		return () => {
			view.destroy()
			viewRef.current = null
			mountedDocIdRef.current = null
		}
	}, [docId, readOnly, resolvedPlaceholder, resolvedAriaLabel])

	useEffect(() => {
		const view = viewRef.current
		if (view === null || mountedDocIdRef.current !== docId) {
			return
		}
		const currentDoc = view.state.doc.toString()
		if (
			value === currentDoc ||
			value === lastEmittedRef.current ||
			value.trim() === lastEmittedRef.current.trim()
		) {
			return
		}
		suppressChangeRef.current = true
		try {
			view.dispatch({
				changes: {
					from: 0,
					to: currentDoc.length,
					insert: value
				}
			})
			lastEmittedRef.current = value
		} finally {
			suppressChangeRef.current = false
		}
	}, [docId, value])

	const handleSnippetClick = (snippet: StemMarkdownSnippet) => {
		const view = viewRef.current
		if (view === null || readOnly) {
			return
		}
		insertStemSnippet(view, snippet)
	}

	return (
		<div
			data-slot="stem-markdown-editor"
			data-doc-id={docId}
			className={cn(
				"flex min-h-0 flex-1 flex-col overflow-hidden bg-background",
				className
			)}
		>
			{!readOnly ? (
				<div
					data-slot="stem-markdown-editor-toolbar"
					role="toolbar"
					aria-label={copy.toolbarAriaLabel}
					className="flex shrink-0 flex-wrap items-center gap-1 border-b border-border bg-muted/35 px-2.5 py-1.5"
				>
					{STEM_MARKDOWN_SNIPPETS.map((snippet) => (
						<button
							key={snippet.id}
							type="button"
							data-slot={`stem-snippet-${snippet.id}`}
							title={getSnippetTitle(snippet, locale)}
							onMouseDown={(event) => {
								event.preventDefault()
							}}
							onClick={() => handleSnippetClick(snippet)}
							className="inline-flex h-6 items-center rounded border border-border bg-card px-1.5 font-mono text-[11px] font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary"
						>
							{snippet.label}
						</button>
					))}
					<span className="ml-auto hidden text-[10px] font-medium text-muted-foreground sm:inline">
						{copy.shortcutHint}
					</span>
				</div>
			) : null}
			<div
				ref={mountRef}
				data-slot="stem-markdown-editor-surface"
				data-has-value={value.length > 0 ? "true" : "false"}
				className="min-h-0 flex-1 overflow-hidden"
			/>
		</div>
	)
}
