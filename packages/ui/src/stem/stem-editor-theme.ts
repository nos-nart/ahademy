import { HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import { EditorView } from "@codemirror/view"
import { tags } from "@lezer/highlight"

const MONO_FONT_FAMILY =
	"var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace)"

export const stemEditorTheme = EditorView.theme({
	"&": {
		height: "100%",
		color: "var(--color-foreground)",
		backgroundColor: "transparent",
		fontSize: "14px",
		fontFamily: "var(--font-sans)"
	},
	"&.cm-focused": {
		outline: "none"
	},
	".cm-scroller": {
		fontFamily: "inherit",
		lineHeight: "1.7",
		overflow: "auto"
	},
	".cm-content": {
		minHeight: "100%",
		padding: "16px 20px 56px",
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
		backgroundColor: "color-mix(in oklab, var(--color-primary) 22%, transparent) !important"
	},
	".cm-activeLine": {
		backgroundColor: "transparent"
	},
	"&.cm-focused .cm-activeLine": {
		backgroundColor: "color-mix(in oklab, var(--color-muted) 45%, transparent)"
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
	".cm-inline-code, .cm-inline-code *": {
		fontFamily: `${MONO_FONT_FAMILY} !important`
	},
	".cm-inline-code": {
		fontSize: "0.88em",
		backgroundColor: "color-mix(in oklab, var(--color-muted) 80%, transparent)",
		border: "1px solid color-mix(in oklab, var(--color-border) 70%, transparent)",
		borderRadius: "4px",
		padding: "1px 5px"
	},
	".cm-code-line, .cm-code-line *": {
		fontFamily: `${MONO_FONT_FAMILY} !important`
	},
	".cm-code-line": {
		fontSize: "0.86em",
		backgroundColor: "color-mix(in oklab, var(--color-muted) 65%, transparent)"
	},
	".cm-stem-math-inline": {
		display: "inline-block",
		maxWidth: "100%",
		overflow: "visible",
		padding: "0 6px",
		marginInline: "1px",
		borderRadius: "4px",
		backgroundColor: "color-mix(in oklab, var(--color-primary) 9%, transparent)",
		border: "1px solid color-mix(in oklab, var(--color-primary) 26%, transparent)",
		color: "var(--color-foreground)",
		fontFamily: "var(--font-sans)",
		fontVariantNumeric: "lining-nums tabular-nums",
		fontStyle: "normal",
		fontWeight: "600",
		cursor: "text",
		verticalAlign: "baseline"
	},
	".cm-stem-math-block": {
		display: "block",
		width: "100%",
		maxWidth: "100%",
		boxSizing: "border-box",
		overflowX: "auto",
		marginBlock: "6px",
		padding: "10px 14px",
		borderRadius: "4px",
		backgroundColor: "color-mix(in oklab, var(--color-primary) 8%, transparent)",
		border: "1px solid color-mix(in oklab, var(--color-primary) 26%, transparent)",
		color: "var(--color-foreground)",
		textAlign: "center",
		fontFamily: "var(--font-sans)",
		fontVariantNumeric: "lining-nums tabular-nums",
		fontSize: "1.05em",
		fontStyle: "normal",
		fontWeight: "600",
		cursor: "text"
	},
	".cm-stem-math-source, .cm-stem-math-source *": {
		fontFamily: `${MONO_FONT_FAMILY} !important`,
		fontVariantNumeric: "lining-nums tabular-nums"
	},
	".cm-stem-math-source": {
		fontSize: "0.9em",
		fontStyle: "normal",
		backgroundColor: "color-mix(in oklab, var(--color-primary) 7%, transparent)",
		borderRadius: "3px"
	},
	".cm-math-cmd": {
		color: "var(--color-math-command)",
		fontStyle: "normal"
	},
	".cm-math-fn": {
		color: "var(--color-math-fn)",
		fontStyle: "normal"
	},
	".cm-math-var": {
		color: "var(--color-math-var)"
	},
	".cm-math-var-italic": {
		fontStyle: "italic",
		letterSpacing: "0.04em",
		paddingInlineEnd: "0.12em"
	},
	".cm-math-var-upright": {
		fontStyle: "normal"
	},
	".cm-math-num": {
		color: "var(--color-math-num)",
		fontStyle: "normal",
		fontVariantNumeric: "lining-nums tabular-nums"
	},
	".cm-math-op": {
		color: "var(--color-math-op)",
		fontStyle: "normal"
	},
	".cm-math-op-rel": {
		marginInline: "0.26em"
	},
	".cm-math-op-bin": {
		marginInline: "0.2em"
	},
	".cm-math-delim": {
		color: "var(--color-math-delim)",
		fontStyle: "normal"
	},
	".cm-math-delim-punct": {
		marginInlineEnd: "0.24em"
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
		borderBottom: "1px solid var(--color-math-delim)",
		paddingInline: "3px"
	},
	".cm-stem-frac-den": {
		paddingInline: "3px"
	},
	".cm-stem-sqrt": {
		display: "inline-flex",
		alignItems: "stretch",
		verticalAlign: "middle",
		lineHeight: "1.18",
		fontStyle: "normal",
		marginInline: "1px"
	},
	".cm-stem-sqrt-radical": {
		width: "0.7em",
		minWidth: "9px",
		height: "auto",
		flexShrink: "0",
		color: "var(--color-math-command)",
		overflow: "visible",
		marginRight: "-0.5px"
	},
	".cm-stem-sqrt-index": {
		alignSelf: "flex-start",
		fontSize: "0.66em",
		lineHeight: "1",
		marginRight: "-0.3em",
		transform: "translateY(-0.1em)",
		color: "var(--color-math-var)"
	},
	".cm-stem-sqrt-radicand": {
		display: "inline-flex",
		alignItems: "baseline",
		borderTop: "1.4px solid var(--color-math-command)",
		paddingTop: "1px",
		paddingInline: "3px 4px",
		lineHeight: "1.15"
	},
	".cm-stem-bigop": {
		display: "inline-flex",
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		verticalAlign: "middle",
		lineHeight: "1.02",
		marginInline: "3px",
		fontStyle: "normal"
	},
	".cm-stem-bigop-glyph": {
		fontSize: "1.3em",
		lineHeight: "1",
		fontStyle: "normal"
	},
	".cm-stem-bigop-lim": {
		fontFamily: "var(--font-sans)",
		fontSize: "0.92em",
		fontWeight: "600",
		lineHeight: "1.05",
		fontStyle: "normal"
	},
	".cm-stem-bigop-upper, .cm-stem-bigop-lower": {
		fontSize: "0.66em",
		lineHeight: "1.08",
		fontStyle: "normal"
	},
	".cm-stem-binom": {
		display: "inline-flex",
		alignItems: "center",
		verticalAlign: "middle",
		marginInline: "2px",
		fontStyle: "normal"
	},
	".cm-stem-binom-paren": {
		fontSize: "1.35em",
		lineHeight: "1",
		fontWeight: "400"
	},
	".cm-stem-binom-stack": {
		display: "inline-flex",
		flexDirection: "column",
		alignItems: "center",
		fontSize: "0.82em",
		lineHeight: "1.1",
		paddingInline: "2px"
	},
	".cm-stem-matrix": {
		display: "inline-flex",
		alignItems: "stretch",
		verticalAlign: "middle",
		marginInline: "3px",
		maxWidth: "100%",
		fontStyle: "normal"
	},
	".cm-stem-matrix-bracket": {
		width: "7px",
		flexShrink: "0",
		display: "block",
		color: "var(--color-math-delim)"
	},
	".cm-stem-matrix-grid": {
		display: "inline-grid",
		alignItems: "center",
		justifyItems: "center",
		columnGap: "10px",
		rowGap: "3px",
		padding: "2px 6px"
	},
	".cm-stem-matrix-grid-cases": {
		justifyItems: "start"
	},
	".cm-stem-matrix-cell": {
		whiteSpace: "nowrap"
	},
	".cm-stem-upright": {
		fontStyle: "normal",
		fontFamily: "var(--font-sans)",
		fontWeight: "600"
	},
	".cm-stem-upright-text": {
		color: "var(--color-foreground)"
	},
	".cm-task-done": {
		color: "var(--color-muted-foreground)",
		textDecoration: "line-through"
	},
	".cm-highlight": {
		backgroundColor: "color-mix(in oklab, var(--color-warning) 30%, transparent)",
		borderRadius: "2px"
	},
	".cm-quote": {
		borderInlineStart: "3px solid var(--color-border)",
		paddingInlineStart: "0.75em",
		color: "var(--color-muted-foreground)"
	},
	".cm-stem-math-valid": {
		textDecorationLine: "underline",
		textDecorationStyle: "solid",
		textDecorationColor: "color-mix(in oklab, var(--color-primary) 55%, transparent)",
		textUnderlineOffset: "3px"
	},
	".cm-stem-math-error": {
		textDecorationLine: "underline",
		textDecorationStyle: "wavy",
		textDecorationColor: "var(--color-destructive)",
		textUnderlineOffset: "3px"
	},
	".cm-stem-boxed": {
		display: "inline-block",
		border: "1px solid currentColor",
		padding: "0 4px",
		marginInline: "2px",
		fontStyle: "normal"
	},
	".cm-stem-cancel": {
		textDecorationLine: "line-through",
		textDecorationColor: "var(--color-destructive)"
	},
	".cm-stem-overline": {
		textDecorationLine: "overline"
	},
	".cm-stem-hat": {
		display: "inline-flex",
		flexDirection: "column",
		alignItems: "center",
		verticalAlign: "baseline",
		lineHeight: "1"
	},
	".cm-stem-hat-mark": {
		fontSize: "0.68em",
		lineHeight: "0.65",
		fontStyle: "normal"
	},
	".cm-stem-xarrow": {
		display: "inline-flex",
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		verticalAlign: "middle",
		marginInline: "3px",
		lineHeight: "1",
		fontStyle: "normal"
	},
	".cm-stem-xarrow-label": {
		fontSize: "0.68em",
		lineHeight: "1.1"
	},
	".cm-stem-brace-group": {
		display: "inline-flex",
		flexDirection: "column",
		alignItems: "center",
		verticalAlign: "middle",
		marginInline: "2px",
		fontStyle: "normal"
	},
	".cm-stem-brace-over": {
		borderBottom: "1px solid var(--color-math-delim)",
		paddingInline: "4px",
		fontSize: "0.68em",
		lineHeight: "1.1",
		color: "var(--color-muted-foreground)"
	},
	".cm-stem-brace-under": {
		borderTop: "1px solid var(--color-math-delim)",
		paddingInline: "4px",
		fontSize: "0.68em",
		lineHeight: "1.1",
		color: "var(--color-muted-foreground)"
	},
	".cm-stem-ce": {
		fontStyle: "normal",
		fontWeight: "600",
		color: "var(--color-foreground)"
	},
	".cm-stem-stacked-scripts": {
		display: "inline-flex",
		flexDirection: "column",
		alignItems: "flex-start",
		verticalAlign: "middle",
		lineHeight: "0.95",
		marginInlineStart: "1px",
		fontSize: "0.7em",
		fontStyle: "normal"
	},
	"&.cm-stem-inline-variant .cm-content": {
		padding: "7px 10px"
	},
	"&.cm-stem-composer-variant .cm-content": {
		padding: "10px 14px 20px"
	},
	"&.cm-stem-block-gutter-enabled.cm-stem-document-variant .cm-content": {
		paddingInlineStart: "50px"
	},
	"&.cm-stem-block-gutter-enabled.cm-stem-composer-variant .cm-content": {
		paddingInlineStart: "46px"
	},
	".cm-block-highlight": {
		backgroundColor: "color-mix(in oklab, var(--color-primary) 12%, transparent)",
		borderRadius: "2px"
	},
	".cm-block-dragging": {
		opacity: "0.35",
		transition: "opacity 120ms ease"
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
			fontFamily: MONO_FONT_FAMILY
		},
		{ tag: tags.list, color: "var(--color-muted-foreground)" },
		{ tag: tags.contentSeparator, color: "var(--color-muted-foreground)" }
	])
)
