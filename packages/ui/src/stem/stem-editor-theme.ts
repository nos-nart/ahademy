import { HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import { EditorView } from "@codemirror/view"
import { tags } from "@lezer/highlight"

export const stemEditorTheme = EditorView.theme({
	"&": {
		height: "100%",
		color: "var(--color-foreground)",
		backgroundColor: "transparent",
		fontSize: "13.5px",
		fontFamily: "var(--font-sans)"
	},
	"&.cm-focused": {
		outline: "none"
	},
	".cm-scroller": {
		fontFamily: "inherit",
		lineHeight: "1.65",
		overflow: "auto"
	},
	".cm-content": {
		minHeight: "100%",
		padding: "12px 14px 48px",
		caretColor: "var(--color-foreground)"
	},
	".cm-cursor, .cm-dropCursor": {
		borderLeftColor: "var(--color-foreground)"
	},
	".cm-placeholder": {
		color: "var(--color-muted-foreground)",
		opacity: "0.75"
	},
	"&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
		backgroundColor:
			"color-mix(in oklab, var(--color-primary) 22%, transparent) !important"
	},
	".cm-activeLine": {
		backgroundColor: "transparent"
	},
	"&.cm-focused .cm-activeLine": {
		backgroundColor:
			"color-mix(in oklab, var(--color-muted) 45%, transparent)"
	},
	".cm-gutters": {
		display: "none"
	},
	".cm-h": {
		fontFamily: "var(--font-display)",
		fontWeight: "700",
		letterSpacing: "-0.01em"
	},
	".cm-h1": {
		fontSize: "1.45em",
		lineHeight: "1.3",
		paddingTop: "0.3em"
	},
	".cm-h2": {
		fontSize: "1.25em",
		lineHeight: "1.35",
		paddingTop: "0.25em"
	},
	".cm-h3": {
		fontSize: "1.1em",
		lineHeight: "1.4"
	},
	".cm-h4, .cm-h5, .cm-h6": {
		fontSize: "1em"
	},
	".cm-inline-code": {
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
		fontSize: "0.86em",
		backgroundColor: "var(--color-muted)",
		borderRadius: "4px",
		padding: "1px 4px"
	},
	".cm-code-line": {
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
		fontSize: "0.85em",
		backgroundColor:
			"color-mix(in oklab, var(--color-muted) 65%, transparent)"
	},
	".cm-stem-math-inline": {
		display: "inline-flex",
		alignItems: "center",
		gap: "1px",
		padding: "0 5px",
		marginInline: "1px",
		borderRadius: "4px",
		backgroundColor:
			"color-mix(in oklab, var(--color-primary) 10%, transparent)",
		border:
			"1px solid color-mix(in oklab, var(--color-primary) 28%, transparent)",
		color: "var(--color-foreground)",
		fontFamily: "var(--font-display)",
		fontStyle: "italic",
		fontWeight: "600",
		cursor: "text",
		verticalAlign: "baseline"
	},
	".cm-stem-math-block": {
		display: "block",
		width: "100%",
		marginBlock: "4px",
		padding: "8px 12px",
		borderRadius: "6px",
		backgroundColor:
			"color-mix(in oklab, var(--color-primary) 8%, transparent)",
		border:
			"1px solid color-mix(in oklab, var(--color-primary) 30%, transparent)",
		color: "var(--color-foreground)",
		textAlign: "center",
		fontFamily: "var(--font-display)",
		fontSize: "1.05em",
		fontStyle: "italic",
		fontWeight: "600",
		cursor: "text"
	},
	".cm-stem-math-source": {
		color: "var(--color-primary-border)",
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
		fontSize: "0.9em"
	},
	".cm-stem-frac": {
		display: "inline-flex",
		flexDirection: "column",
		alignItems: "center",
		verticalAlign: "middle",
		lineHeight: "1.12",
		marginInline: "2px",
		fontSize: "0.88em",
		fontStyle: "normal"
	},
	".cm-stem-frac-num": {
		borderBottom: "1px solid currentColor",
		paddingInline: "3px"
	},
	".cm-stem-frac-den": {
		paddingInline: "3px"
	},
	".cm-stem-sqrt": {
		display: "inline-flex",
		alignItems: "baseline",
		fontStyle: "normal"
	},
	".cm-stem-sqrt-radicand": {
		borderTop: "1px solid currentColor",
		paddingInline: "2px",
		marginLeft: "1px"
	},
	".cm-stem-upright": {
		fontStyle: "normal",
		fontFamily: "var(--font-sans)",
		fontWeight: "600"
	},
	".cm-bullet": {
		color: "var(--color-muted-foreground)",
		paddingInlineEnd: "0.25em"
	},
	".cm-task": {
		marginInlineEnd: "0.35em",
		verticalAlign: "-1px",
		accentColor: "var(--color-primary)"
	},
	".cm-task-done": {
		color: "var(--color-muted-foreground)",
		textDecoration: "line-through"
	},
	".cm-highlight": {
		backgroundColor:
			"color-mix(in oklab, var(--color-warning) 30%, transparent)",
		borderRadius: "2px"
	},
	".cm-quote": {
		borderInlineStart: "3px solid var(--color-border)",
		paddingInlineStart: "0.75em",
		color: "var(--color-muted-foreground)"
	}
})

export const stemHighlightStyle = syntaxHighlighting(
	HighlightStyle.define([
		{ tag: tags.strong, fontWeight: "700" },
		{ tag: tags.emphasis, fontStyle: "italic" },
		{ tag: tags.strikethrough, textDecoration: "line-through" },
		{ tag: tags.link, color: "var(--color-primary-border)" },
		{ tag: tags.url, color: "var(--color-muted-foreground)" },
		{
			tag: [tags.processingInstruction, tags.meta],
			color: "var(--color-muted-foreground)"
		},
		{ tag: tags.quote, color: "var(--color-muted-foreground)" },
		{
			tag: tags.monospace,
			fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
		},
		{ tag: tags.list, color: "var(--color-muted-foreground)" },
		{ tag: tags.contentSeparator, color: "var(--color-muted-foreground)" }
	])
)
