"use client";

import {
	announce,
	type AnnouncePriority,
	type Attrs,
	type Part,
	type Primitive,
	type PropSpec,
	type SlotDefinition
} from "@ui-sdk/core"
import {
	attrs,
	commit,
	handlers,
	partState,
	present,
	ref
} from "@ui-sdk/core/renderer"
import * as React from "react"
import { cn } from "../lib/utils"

export const useIsomorphicLayoutEffect =
	typeof window !== "undefined" && typeof document !== "undefined"
		? React.useLayoutEffect
		: React.useEffect

// Keep pointer* and wheel listeners attached natively by @ui-sdk/core so gestures work under @tanstack/redact and jsdom.
const ATTACHED_REACT_EVENTS = [
	"click",
	"keydown",
	"keyup",
	"focus",
	"blur",
	"input",
	"change"
] as const

type AttachedReactEvent = (typeof ATTACHED_REACT_EVENTS)[number]

type ReactEventPropName =
	| "onClick"
	| "onKeyDown"
	| "onKeyUp"
	| "onFocus"
	| "onBlur"
	| "onInput"
	| "onChange"

const REACT_EVENT_PROP_MAP: Record<AttachedReactEvent, ReactEventPropName> = {
	click: "onClick",
	keydown: "onKeyDown",
	keyup: "onKeyUp",
	focus: "onFocus",
	blur: "onBlur",
	input: "onInput",
	change: "onChange"
}

const BOOLEAN_HTML_ATTRS: Record<string, string> = {
	autofocus: "autoFocus",
	checked: "checked",
	controls: "controls",
	default: "default",
	disabled: "disabled",
	formnovalidate: "formNoValidate",
	inert: "inert",
	loop: "loop",
	multiple: "multiple",
	muted: "muted",
	novalidate: "noValidate",
	open: "open",
	playsinline: "playsInline",
	readonly: "readOnly",
	required: "required",
	reversed: "reversed",
	selected: "selected"
}

const CAMEL_CASE_HTML_ATTRS: Record<string, string> = {
	autocapitalize: "autoCapitalize",
	autocomplete: "autoComplete",
	autocorrect: "autoCorrect",
	colspan: "colSpan",
	contenteditable: "contentEditable",
	enterkeyhint: "enterKeyHint",
	inputmode: "inputMode",
	maxlength: "maxLength",
	minlength: "minLength",
	rowspan: "rowSpan",
	spellcheck: "spellCheck"
}

type InferSlotProps<Slot> = Slot extends SlotDefinition<
	infer _State,
	infer _Api,
	infer Props,
	infer _Public
>
	? Props
	: never

type InferSlotState<Slot> = Slot extends SlotDefinition<
	infer _State,
	infer _Api,
	infer _Props,
	infer Public
>
	? Public
	: never

export type UiSdkStoreListener = (
	liveOnly: boolean,
	delivered: boolean,
	changed: readonly string[]
) => void

export interface UiSdkPrimitiveInstance<
	Options extends object,
	State extends object,
	Api,
	Slots extends object
> {
	readonly types: {
		options: Options
		state: State
		api: Api
		slots: Slots
	}
	readonly name: string
	readonly id: string
	readonly get: () => State
	readonly subscribe: (listener: UiSdkStoreListener) => () => void
	readonly api: Api
	readonly part: (
		slot: keyof Slots & string,
		props?: any,
		rendering?: boolean
	) => Part<State, Api, any>
	readonly preview: (next: Options & { id: string }) => State | undefined
	readonly view: <T>(
		state: State,
		read: () => T,
		around?: Record<string, object>
	) => T
	readonly setOptions: (next: Options & { id: string }) => void
	readonly destroy: () => void
}

export type UiSdkPrimitiveFactory<
	Options extends object,
	State extends object,
	Api,
	Slots extends object
> = ((initialOptions: Options & { id: string }) => UiSdkPrimitiveInstance<
	Options,
	State,
	Api,
	Slots
>) & {
	options: Record<string, PropSpec> | undefined
	slots: Slots
}

export type UiSdkExportedPrimitive<
	Options extends object,
	State extends object,
	SlotNames extends string
> = Primitive &
	((options: Options & { id: string }) => {
		types: {
			options: Options
			state: State
			api: unknown
			slots: Record<SlotNames, SlotDefinition<any, any, any, any>>
		}
		name: string
		id: string
		get: () => State
		subscribe: (listener: () => void) => () => void
		readonly api: unknown
		part: (slot: SlotNames, props?: any, rendering?: boolean) => Part
		use: (feature: any) => void
		preview: (next: Options & { id: string }) => State | undefined
		view: <T>(state: State, read: () => T, around?: Record<string, object>) => T
		setOptions: (next: Options & { id: string }) => void
		startState: (next: Options & { id: string }) => State
		follow: (
			current: () => Options & { id: string }
		) => (state?: State, before?: Options) => Partial<State> | undefined
		destroy: () => void
	}) & {
		options: Record<string, PropSpec> | undefined
		slots: Record<SlotNames, object>
	}

export interface UiSdkPrimitiveHandle<
	Options extends object,
	State extends object,
	Api,
	Slots extends object
> {
	readonly instance: UiSdkPrimitiveInstance<Options, State, Api, Slots>
	readonly state: State
	readonly api: Api
}

export type UiSdkPartEventHandler = (
	event: React.SyntheticEvent<HTMLElement>
) => void

export type UiSdkPartElementProps = Record<string, unknown> & {
	readonly ref: (el: HTMLElement | null) => void
	readonly style?: React.CSSProperties | undefined
	readonly className?: string | undefined
	readonly htmlFor?: string | undefined
	readonly tabIndex?: number | undefined
	readonly onClick?: UiSdkPartEventHandler | undefined
	readonly onKeyDown?: UiSdkPartEventHandler | undefined
	readonly onKeyUp?: UiSdkPartEventHandler | undefined
	readonly onFocus?: UiSdkPartEventHandler | undefined
	readonly onBlur?: UiSdkPartEventHandler | undefined
	readonly onInput?: UiSdkPartEventHandler | undefined
	readonly onChange?: UiSdkPartEventHandler | undefined
}

type MutableUiSdkPartElementProps = {
	-readonly [K in keyof UiSdkPartElementProps]: UiSdkPartElementProps[K]
}

export interface UiSdkPartResult<SlotPublicState> {
	readonly present: boolean
	readonly state: SlotPublicState
	readonly props: UiSdkPartElementProps
}

function toReactStyleKey(property: string): string {
	if (property.startsWith("--")) {
		return property
	}
	const normalized = property.startsWith("-ms-")
		? property.slice(1)
		: property
	return normalized.replace(/-([a-z])/g, (_match, letter: string) =>
		letter.toUpperCase()
	)
}

function parseInlineStyle(styleText: string): React.CSSProperties | undefined {
	const styleObject: React.CSSProperties = {}
	let hasEntries = false
	let start = 0
	let parenDepth = 0
	let quoteChar: string | null = null

	const pushDeclaration = (raw: string) => {
		const colonIndex = raw.indexOf(":")
		if (colonIndex <= 0) {
			return
		}
		const property = raw.slice(0, colonIndex).trim()
		const value = raw.slice(colonIndex + 1).trim()
		if (!property || !value) {
			return
		}
		Reflect.set(styleObject, toReactStyleKey(property), value)
		hasEntries = true
	}

	for (let i = 0; i < styleText.length; i++) {
		const ch = styleText[i]
		if (quoteChar !== null) {
			if (ch === quoteChar && styleText[i - 1] !== "\\") {
				quoteChar = null
			}
			continue
		}
		if (ch === '"' || ch === "'") {
			quoteChar = ch
		} else if (ch === "(") {
			parenDepth++
		} else if (ch === ")" && parenDepth > 0) {
			parenDepth--
		} else if (ch === ";" && parenDepth === 0) {
			pushDeclaration(styleText.slice(start, i))
			start = i + 1
		}
	}
	if (start < styleText.length) {
		pushDeclaration(styleText.slice(start))
	}
	return hasEntries ? styleObject : undefined
}

function convertAttrsToReactProps(
	rawAttrs: Attrs,
	target: Record<string, unknown>
): void {
	for (const [key, value] of Object.entries(rawAttrs)) {
		if (value === undefined) {
			continue
		}
		if (key === "class") {
			target.className = value
			continue
		}
		if (key === "for") {
			target.htmlFor = value
			continue
		}
		if (key === "tabindex") {
			const parsed = Number(value)
			if (value !== "" && Number.isFinite(parsed)) {
				target.tabIndex = parsed
			}
			continue
		}
		if (key === "style") {
			const parsedStyle = parseInlineStyle(value)
			if (parsedStyle !== undefined) {
				target.style = parsedStyle
			}
			continue
		}
		if (key === "hidden") {
			target.hidden = value === "" ? true : value
			continue
		}
		const booleanPropName = BOOLEAN_HTML_ATTRS[key]
		if (booleanPropName !== undefined) {
			target[booleanPropName] =
				value === "" ? true : value === "false" ? false : Boolean(value)
			continue
		}
		const camelPropName = CAMEL_CASE_HTML_ATTRS[key]
		if (camelPropName !== undefined) {
			target[camelPropName] = value
			continue
		}
		target[key] = value
	}
}

function shallowEqualOptions(
	previous: Record<string, unknown>,
	next: Record<string, unknown>
): boolean {
	const prevKeys = Object.keys(previous)
	const nextKeys = Object.keys(next)
	if (prevKeys.length !== nextKeys.length) {
		return false
	}
	for (const key of nextKeys) {
		if (!Object.prototype.hasOwnProperty.call(previous, key)) {
			return false
		}
		if (!Object.is(previous[key], next[key])) {
			return false
		}
	}
	return true
}

export function useUiSdkPrimitive<
	Options extends object,
	State extends object,
	Api,
	Slots extends object
>(
	primitive: UiSdkPrimitiveFactory<Options, State, Api, Slots>,
	options: Options & { id?: string | undefined }
): UiSdkPrimitiveHandle<Options, State, Api, Slots> {
	const generatedId = React.useId()
	const resolvedId = options.id ?? generatedId
	const fullOptions: Options & { id: string } = {
		...options,
		id: resolvedId
	}

	const [instance, setInstance] = React.useState(() => primitive(fullOptions))
	const [destroyedInstances] = React.useState(() => new WeakSet<object>())
	const initializedInstanceRef = React.useRef(instance)
	const fullOptionsRef = React.useRef(fullOptions)
	const hasCommittedMountRef = React.useRef<
		UiSdkPrimitiveInstance<Options, State, Api, Slots> | null
	>(null)
	const lastCommittedOptionsRef = React.useRef<Record<string, unknown>>(
		fullOptions as Record<string, unknown>
	)

	useIsomorphicLayoutEffect(() => {
		fullOptionsRef.current = fullOptions
	})

	useIsomorphicLayoutEffect(() => {
		if (
			destroyedInstances.has(instance) ||
			initializedInstanceRef.current !== instance
		) {
			const freshOptions = fullOptionsRef.current
			const fresh = primitive(freshOptions)
			initializedInstanceRef.current = fresh
			hasCommittedMountRef.current = fresh
			lastCommittedOptionsRef.current = freshOptions as Record<string, unknown>
			setInstance(fresh)
			return () => {
				destroyedInstances.add(fresh)
				fresh.destroy()
			}
		}
		return () => {
			destroyedInstances.add(instance)
			instance.destroy()
		}
	}, [primitive])

	useIsomorphicLayoutEffect(() => {
		if (
			destroyedInstances.has(instance) ||
			initializedInstanceRef.current !== instance
		) {
			return
		}
		const nextRecord = fullOptions as Record<string, unknown>
		if (hasCommittedMountRef.current !== instance) {
			hasCommittedMountRef.current = instance
			lastCommittedOptionsRef.current = nextRecord
			return
		}
		if (shallowEqualOptions(lastCommittedOptionsRef.current, nextRecord)) {
			return
		}
		lastCommittedOptionsRef.current = nextRecord
		instance.setOptions(fullOptions)
	})

	const subscribe = React.useCallback(
		(onStoreChange: () => void) => {
			if (destroyedInstances.has(instance)) {
				return () => undefined
			}
			return instance.subscribe((liveOnly) => {
				if (!liveOnly) {
					onStoreChange()
				}
			})
		},
		[destroyedInstances, instance]
	)
	const getSnapshot = React.useCallback(() => instance.get(), [instance])
	const storeState = React.useSyncExternalStore(
		subscribe,
		getSnapshot,
		getSnapshot
	)

	const previewState = instance.preview(fullOptions)
	const state = previewState ?? storeState

	return {
		instance,
		state,
		api: instance.api
	}
}

export function useUiSdkPart<
	Options extends object,
	State extends object,
	Api,
	Slots extends object,
	S extends keyof Slots & string
>(
	handle: UiSdkPrimitiveHandle<Options, State, Api, Slots>,
	slot: S,
	partProps?: InferSlotProps<Slots[S]> & { readonly id?: string | undefined }
): UiSdkPartResult<InferSlotState<Slots[S]>> {
	const { instance, state } = handle
	const resolvedPartProps = partProps ?? {}
	const part = instance.part(slot, resolvedPartProps, true)

	const computed = instance.view(state, () => ({
		isPresent: present(part, resolvedPartProps, state),
		slotState: partState(part, resolvedPartProps, state),
		rawAttrs: attrs(part, resolvedPartProps, state)
	}))

	useIsomorphicLayoutEffect(() => {
		commit(part, resolvedPartProps)
	})

	// Keep the callback ref identity stable per Part so React does not detach and re-bind DOM listeners on every render.
	const partRef = React.useMemo(
		() =>
			ref(part, {
				by: "framework",
				attaches: ATTACHED_REACT_EVENTS
			}),
		[part]
	)
	const partHandlers = handlers(part)

	const elementProps: MutableUiSdkPartElementProps = {
		ref: partRef
	}
	convertAttrsToReactProps(computed.rawAttrs, elementProps)

	for (const eventName of ATTACHED_REACT_EVENTS) {
		const coreHandler = partHandlers[eventName]
		if (!coreHandler) {
			continue
		}
		const reactPropName = REACT_EVENT_PROP_MAP[eventName]
		elementProps[reactPropName] = (
			reactEvent: React.SyntheticEvent<HTMLElement>
		) => {
			if (!reactEvent.isDefaultPrevented()) {
				coreHandler(reactEvent.nativeEvent)
			}
		}
	}

	return {
		present: computed.isPresent,
		state: computed.slotState,
		props: elementProps
	}
}

export function mergeUiSdkRefs<T>(
	...refs: ReadonlyArray<React.Ref<T> | undefined>
): React.RefCallback<T> {
	return (value: T | null) => {
		if (value === null) {
			for (const refItem of refs) {
				if (!refItem) {
					continue
				}
				if (typeof refItem === "function") {
					refItem(null)
				} else {
					refItem.current = null
				}
			}
			return undefined
		}

		const cleanups: Array<() => void> = []
		let hasExplicitCleanup = false
		for (const refItem of refs) {
			if (!refItem) {
				continue
			}
			if (typeof refItem === "function") {
				const cleanup = refItem(value)
				if (typeof cleanup === "function") {
					hasExplicitCleanup = true
					cleanups.push(cleanup)
				} else {
					cleanups.push(() => {
						refItem(null)
					})
				}
			} else {
				refItem.current = value
				cleanups.push(() => {
					refItem.current = null
				})
			}
		}
		if (hasExplicitCleanup) {
			return () => {
				for (const cleanup of cleanups) {
					cleanup()
				}
			}
		}
		return undefined
	}
}

export function useMergedUiSdkRef<T>(
	partRef: React.RefCallback<T>,
	externalRef: React.Ref<T> | undefined
): React.RefCallback<T> {
	return React.useMemo(
		() =>
			externalRef === undefined || externalRef === null
				? partRef
				: mergeUiSdkRefs(partRef, externalRef),
		[partRef, externalRef]
	)
}

const SYNTHETIC_EVENT_HANDLER_NAME = /^on[A-Z]/

const mergedUiSdkRefPairCache = new WeakMap<
	object,
	WeakMap<object, React.RefCallback<unknown>>
>()

function getCachedMergedUiSdkRef(
	partRef: NonNullable<React.Ref<unknown>>,
	userRef: NonNullable<React.Ref<unknown>>
): React.RefCallback<unknown> {
	let inner = mergedUiSdkRefPairCache.get(partRef)
	if (inner === undefined) {
		inner = new WeakMap<object, React.RefCallback<unknown>>()
		mergedUiSdkRefPairCache.set(partRef, inner)
	}
	let cached = inner.get(userRef)
	if (cached === undefined) {
		cached = mergeUiSdkRefs(partRef, userRef)
		inner.set(userRef, cached)
	}
	return cached
}

export function mergeUiSdkPartProps<
	P extends Record<string, unknown>,
	U extends Record<string, unknown>
>(partProps: P, userProps: U): P & U {
	const merged: Record<string, unknown> = { ...partProps }
	for (const [key, userValue] of Object.entries(userProps)) {
		if (userValue === undefined) {
			continue
		}
		if (key === "className") {
			const partClass =
				typeof partProps.className === "string" ? partProps.className : undefined
			const userClass = typeof userValue === "string" ? userValue : undefined
			merged.className = cn(partClass, userClass)
			continue
		}
		if (key === "style") {
			const partStyle =
				typeof partProps.style === "object" && partProps.style !== null
					? (partProps.style as Record<string, unknown>)
					: undefined
			const userStyle =
				typeof userValue === "object" && userValue !== null
					? (userValue as Record<string, unknown>)
					: undefined
			merged.style =
				partStyle !== undefined && userStyle !== undefined
					? { ...partStyle, ...userStyle }
					: (userStyle ?? partStyle)
			continue
		}
		if (key === "ref") {
			const partRef = partProps.ref as React.Ref<unknown> | undefined
			const userRef = userValue as React.Ref<unknown> | undefined
			merged.ref =
				partRef !== undefined &&
				partRef !== null &&
				userRef !== undefined &&
				userRef !== null &&
				partRef !== userRef
					? getCachedMergedUiSdkRef(partRef, userRef)
					: (userRef ?? partRef)
			continue
		}
		const partValue = partProps[key]
		if (
			SYNTHETIC_EVENT_HANDLER_NAME.test(key) &&
			typeof userValue === "function" &&
			typeof partValue === "function"
		) {
			const userHandler = userValue as (
				event: unknown,
				...args: ReadonlyArray<unknown>
			) => void
			const partHandler = partValue as (
				event: unknown,
				...args: ReadonlyArray<unknown>
			) => void
			merged[key] = (event: unknown, ...args: ReadonlyArray<unknown>) => {
				userHandler(event, ...args)
				const defaultPrevented =
					typeof event === "object" &&
					event !== null &&
					"isDefaultPrevented" in event &&
					typeof (event as { readonly isDefaultPrevented?: () => boolean })
						.isDefaultPrevented === "function"
						? (
								event as { readonly isDefaultPrevented: () => boolean }
							).isDefaultPrevented()
						: false
				if (!defaultPrevented) {
					partHandler(event, ...args)
				}
			}
			continue
		}
		merged[key] = userValue
	}
	return merged as P & U
}

export function announceStatus(
	text: string,
	priority: AnnouncePriority = "polite"
): void {
	if (typeof document === "undefined" || text.trim().length === 0) {
		return
	}
	announce(text, { priority })
}
