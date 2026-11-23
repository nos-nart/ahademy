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
import { useEffect, useRef, useState } from "react"
import { Button } from "../components/button"
import { ButtonGroup } from "../components/button-group"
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
}

const EDITOR_COPY: Record<"vi" | "en", EditorLocaleCopy> = {
	vi: {
		defaultPlaceholder:
			"Viết ghi chú Markdown, công thức $n = \\frac{m}{M}$ hoặc bấm nút chèn nhanh bên trên...",
		editorAriaLabel: "Trình soạn thảo ghi chú Markdown và công thức STEM",
		toolbarAriaLabel: "Chèn nhanh công thức toán và STEM"
	},
	en: {
		defaultPlaceholder:
			"Write Markdown notes, formulas like $n = \\frac{m}{M}$, or use quick-insert above...",
		editorAriaLabel: "STEM Markdown and math formula editor",
		toolbarAriaLabel: "Quick insert math and STEM snippets"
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

	const [isEditorMounted, setIsEditorMounted] = useState(false)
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
		setIsEditorMounted(true)

		return () => {
			view.destroy()
			viewRef.current = null
			mountedDocIdRef.current = null
			setIsEditorMounted(false)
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

	const [focusedToolbarIndex, setFocusedToolbarIndex] = useState(0)
	const toolbarRef = useRef<HTMLDivElement | null>(null)

	const handleSnippetClick = (snippet: StemMarkdownSnippet) => {
		const view = viewRef.current
		if (view === null || readOnly) {
			return
		}
		insertStemSnippet(view, snippet)
	}

	const focusToolbarButtonAt = (nextIndex: number) => {
		const count = STEM_MARKDOWN_SNIPPETS.length
		const clamped = ((nextIndex % count) + count) % count
		setFocusedToolbarIndex(clamped)
		const buttons =
			toolbarRef.current?.querySelectorAll<HTMLButtonElement>("button")
		buttons?.[clamped]?.focus()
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
					ref={toolbarRef}
					data-slot="stem-markdown-editor-toolbar"
					role="toolbar"
					aria-label={copy.toolbarAriaLabel}
					onKeyDown={(event) => {
						if (event.key === "ArrowRight") {
							event.preventDefault()
							focusToolbarButtonAt(focusedToolbarIndex + 1)
						} else if (event.key === "ArrowLeft") {
							event.preventDefault()
							focusToolbarButtonAt(focusedToolbarIndex - 1)
						} else if (event.key === "Home") {
							event.preventDefault()
							focusToolbarButtonAt(0)
						} else if (event.key === "End") {
							event.preventDefault()
							focusToolbarButtonAt(STEM_MARKDOWN_SNIPPETS.length - 1)
						}
					}}
					className="flex shrink-0 items-center border-b border-border/80 bg-background px-5 pb-2.5 pt-0.5"
				>
					<ButtonGroup className="flex-wrap gap-y-1 max-w-full">
						{STEM_MARKDOWN_SNIPPETS.map((snippet, index) => (
							<Button
								key={snippet.id}
								type="button"
								variant="outline"
								size="xs"
								tabIndex={index === focusedToolbarIndex ? 0 : -1}
								data-slot={`stem-snippet-${snippet.id}`}
								title={getSnippetTitle(snippet, locale)}
								onFocus={() => setFocusedToolbarIndex(index)}
								onMouseDown={(event) => {
									event.preventDefault()
								}}
								onClick={() => handleSnippetClick(snippet)}
								className="h-7 shrink-0 px-2 font-mono text-[11px] font-medium text-muted-foreground hover:not-disabled:bg-accent hover:not-disabled:text-foreground focus-visible:border-primary-border active:not-disabled:translate-y-0"
							>
								{snippet.label}
							</Button>
						))}
					</ButtonGroup>
				</div>
			) : null}
			{!isEditorMounted ? (
				<pre
					data-slot="stem-markdown-editor-ssr-fallback"
					aria-label={resolvedAriaLabel}
					className={cn(
						"m-0 flex-1 overflow-auto px-5 py-4 font-sans text-sm leading-relaxed whitespace-pre-wrap",
						value.length > 0 ? "text-foreground" : "text-muted-foreground"
					)}
				>
					{value.length > 0 ? value : resolvedPlaceholder}
				</pre>
			) : null}
			<div
				ref={mountRef}
				data-slot="stem-markdown-editor-surface"
				data-has-value={value.length > 0 ? "true" : "false"}
				className={cn(
					"min-h-0 flex-1 overflow-hidden",
					!isEditorMounted && "hidden"
				)}
			/>
		</div>
	)
}
