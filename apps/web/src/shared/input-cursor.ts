export interface TextInputSelectionTarget {
	readonly selectionStart: number | null
	readonly selectionEnd: number | null
	focus: () => void
	setSelectionRange: (start: number, end: number) => void
}

export function insertSnippetAtInputCursor<T extends TextInputSelectionTarget>(
	inputRef: { readonly current: T | null },
	rafRef: { current: number | null },
	currentValue: string,
	snippet: string,
	onNextValue: (nextValue: string) => void
): void {
	const inputEl = inputRef.current
	const start = inputEl?.selectionStart ?? currentValue.length
	const end = inputEl?.selectionEnd ?? currentValue.length
	const before = currentValue.slice(0, start)
	const after = currentValue.slice(end)
	const spacer = before.length > 0 && !before.endsWith(" ") ? " " : ""
	const nextValue = `${before}${spacer}${snippet}${after}`
	onNextValue(nextValue)
	if (rafRef.current !== null) {
		cancelAnimationFrame(rafRef.current)
	}
	rafRef.current = requestAnimationFrame(() => {
		rafRef.current = null
		const target = inputRef.current
		if (target !== null) {
			const nextCursor = start + spacer.length + snippet.length
			target.focus()
			target.setSelectionRange(nextCursor, nextCursor)
		}
	})
}
