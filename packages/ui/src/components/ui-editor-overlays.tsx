"use client"

import { command, type CommandOptions } from "@ui-sdk/core/command"
import { input, inputGroup, type InputOptions } from "@ui-sdk/core/input"
import { listbox, type ListboxOptions } from "@ui-sdk/core/listbox"
import { Search, X } from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"
import { scoreEditorSearchCandidate } from "../lib/editor-search"
import {
	resolvePortalContainer,
	usePortalContainer
} from "../lib/portal-provider"
import { cn } from "../lib/utils"
import { Kbd } from "./kbd"
import {
	mergeUiSdkPartProps,
	type UiSdkPrimitiveHandle,
	useIsomorphicLayoutEffect,
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"
import { UiSegmentedControl } from "./ui-segmented-control"

function toStableGroupId(label: string): string {
	const slug = label
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
	return `group-${slug || "default"}`
}

export interface EditorOverlayPosition {
	readonly top: number
	readonly left: number
	readonly anchorTop?: number | undefined
}

function clampOverlayPosition(
	position: EditorOverlayPosition,
	width: number,
	estimatedHeight: number
): EditorOverlayPosition {
	if (typeof window === "undefined") {
		return position
	}
	const margin = 8
	const effectiveWidth = Math.min(
		width,
		Math.max(240, window.innerWidth - margin * 2)
	)
	const maxLeft = Math.max(margin, window.innerWidth - effectiveWidth - margin)
	const left = Math.max(margin, Math.min(position.left, maxLeft))
	const fitsBelow = position.top + estimatedHeight <= window.innerHeight - margin
	if (fitsBelow) {
		return { top: Math.max(margin, position.top), left }
	}
	const flipBaseTop = position.anchorTop ?? position.top - 28
	const top = Math.max(margin, flipBaseTop - estimatedHeight - 6)
	return { top, left }
}

type CommandHandle = UiSdkPrimitiveHandle<
	CommandOptions,
	ReturnType<typeof command>["types"]["state"],
	ReturnType<typeof command>["types"]["api"],
	ReturnType<typeof command>["types"]["slots"]
>

// Enforces explicit { id, group } bindings required by @ui-sdk/core/command composed slots.
function useTypedCommandGroupParts(
	handle: CommandHandle,
	spec: { readonly id: string; readonly group: string }
) {
	const groupPart = useUiSdkPart(handle, "group", { id: spec.id })
	const labelPart = useUiSdkPart(handle, "group-label", {
		id: spec.id,
		group: spec.group
	})
	return { groupPart, labelPart }
}

const UiEditorCommandContext = React.createContext<CommandHandle | null>(null)

function useUiEditorCommandContext(): CommandHandle {
	const handle = React.useContext(UiEditorCommandContext)
	if (handle === null) {
		throw new Error(
			"UiEditorCommandMenu items must be rendered inside UiEditorCommandMenu"
		)
	}
	return handle
}

export interface UiEditorCommandItem {
	readonly id: string
	readonly label: string
	readonly codeHint?: string | undefined
	readonly description?: string | undefined
	readonly group?: string | undefined
	readonly keywords?: ReadonlyArray<string> | undefined
	readonly shortcut?: string | undefined
	readonly badge?: string | undefined
	readonly disabled?: boolean | undefined
}

export interface UiEditorCommandMenuProps {
	readonly open: boolean
	readonly items: ReadonlyArray<UiEditorCommandItem>
	readonly onAction: (id: string) => void
	readonly onClose?: (() => void) | undefined
	readonly ariaLabel: string
	readonly searchPlaceholder: string
	readonly clearSearchAriaLabel?: string | undefined
	readonly emptyLabel: string
	readonly position?: EditorOverlayPosition | undefined
	readonly triggerRef?: React.RefObject<HTMLElement | null> | undefined
	readonly inline?: boolean | undefined
	readonly widthPx?: number | undefined
	readonly renderBadge?: ((item: UiEditorCommandItem) => React.ReactNode) | undefined
	readonly className?: string | undefined
	readonly dataTestId?: string | undefined
}

function UiEditorCommandMenuItemRow({
	item,
	groupId,
	renderBadge
}: {
	readonly item: UiEditorCommandItem
	readonly groupId?: string | undefined
	readonly renderBadge?: ((item: UiEditorCommandItem) => React.ReactNode) | undefined
}) {
	const handle = useUiEditorCommandContext()
	const partProps: {
		value: string
		label: string
		keywords?: string[]
		disabled?: boolean
		group?: string
	} = {
		value: item.id,
		label: item.label
	}
	if (item.keywords && item.keywords.length > 0) {
		partProps.keywords = [...item.keywords]
	}
	if (item.disabled !== undefined) {
		partProps.disabled = item.disabled
	}
	if (groupId !== undefined) {
		partProps.group = groupId
	}
	const itemPart = useUiSdkPart(handle, "item", partProps)
	const badgeContent = renderBadge
		? renderBadge(item)
		: item.badge !== undefined
			? item.badge
			: null

	return (
		<div
			{...mergeUiSdkPartProps(itemPart.props, {
				onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => {
					event.preventDefault()
				},
				onClick: (event: React.MouseEvent<HTMLDivElement>) => {
					if (itemPart.state.disabled) {
						event.preventDefault()
					}
				},
				className:
					"group flex cursor-pointer select-none items-center justify-between gap-2.5 rounded-sm border border-transparent px-2 py-1.5 text-left text-xs text-popover-foreground transition-colors duration-150 hover:bg-muted/55 data-[highlighted]:border-primary-border/75 data-[highlighted]:bg-primary/10 data-[highlighted]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
			})}
		>
			<div className="flex min-w-0 flex-1 items-center gap-2.5">
				{badgeContent !== null ? (
					<span
						data-slot="editor-command-badge"
						className="inline-flex h-8 w-9 shrink-0 items-center justify-center rounded-sm border border-border/70 bg-muted/35 font-serif text-xs font-semibold text-foreground transition-colors duration-150 group-data-[highlighted]:border-primary-border/60 group-data-[highlighted]:bg-background"
					>
						{badgeContent}
					</span>
				) : null}
				<div className="min-w-0 flex-1">
					<div className="flex min-w-0 items-center gap-1.5">
						<span className="truncate font-medium leading-tight text-foreground">
							{item.label}
						</span>
						{item.codeHint ? (
							<code className="shrink-0 rounded-sm bg-muted/65 px-1 py-px font-mono text-[10px] font-medium leading-tight text-muted-foreground transition-colors duration-150 group-data-[highlighted]:bg-background/85 group-data-[highlighted]:text-foreground/80">
								{item.codeHint}
							</code>
						) : null}
					</div>
					{item.description ? (
						<div className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">
							{item.description}
						</div>
					) : null}
				</div>
			</div>
			{item.shortcut ? (
				<kbd className="inline-flex h-5 shrink-0 items-center justify-center rounded-sm border border-border/80 bg-muted/45 px-1.5 font-mono text-[10px] font-medium leading-none text-muted-foreground transition-colors duration-150 group-data-[highlighted]:border-primary-border/60 group-data-[highlighted]:bg-background group-data-[highlighted]:text-foreground">
					{item.shortcut}
				</kbd>
			) : null}
		</div>
	)
}

function UiEditorCommandMenuGroup({
	groupId,
	label,
	items,
	renderBadge
}: {
	readonly groupId: string
	readonly label: string
	readonly items: ReadonlyArray<UiEditorCommandItem>
	readonly renderBadge?: ((item: UiEditorCommandItem) => React.ReactNode) | undefined
}) {
	const handle = useUiEditorCommandContext()
	const { groupPart, labelPart } = useTypedCommandGroupParts(handle, {
		id: groupId,
		group: groupId
	})

	return (
		<div
			{...mergeUiSdkPartProps(groupPart.props, {
				className:
					"space-y-0.5 py-1 first:pt-0.5 [&+&]:mt-1 [&+&]:border-t [&+&]:border-border/60 [&+&]:pt-2"
			})}
		>
			{label ? (
				<div
					{...mergeUiSdkPartProps(labelPart.props, {
						className:
							"px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
					})}
				>
					{label}
				</div>
			) : null}
			{items.map((item) => (
				<UiEditorCommandMenuItemRow
					key={item.id}
					item={item}
					groupId={groupId}
					renderBadge={renderBadge}
				/>
			))}
		</div>
	)
}

function UiEditorCommandMenuSurface({
	items,
	onAction,
	onClose,
	ariaLabel,
	searchPlaceholder,
	clearSearchAriaLabel = "Clear search",
	emptyLabel,
	position,
	triggerRef,
	inline = false,
	widthPx = 356,
	renderBadge,
	className,
	dataTestId
}: Omit<UiEditorCommandMenuProps, "open">) {
	const containerRef = React.useRef<HTMLDivElement | null>(null)
	const inputElementRef = React.useRef<HTMLInputElement | null>(null)
	const portalContainer = usePortalContainer()
	const [query, setQuery] = React.useState("")
	const [measuredHeight, setMeasuredHeight] = React.useState(336)

	const handleSelectAction = React.useCallback(
		(id: string) => {
			onAction(id)
			onClose?.()
		},
		[onAction, onClose]
	)

	const filteredItems = React.useMemo(() => {
		const trimmed = query.trim()
		if (trimmed.length === 0) {
			return items
		}
		const scored: Array<{ item: UiEditorCommandItem; score: number }> = []
		for (const item of items) {
			const score = scoreEditorSearchCandidate(
				{
					label: item.label,
					keywords: [
						...(item.codeHint ? [item.codeHint] : []),
						...(item.description ? [item.description] : []),
						...(item.keywords ?? [])
					]
				},
				trimmed
			)
			if (score > 0) {
				scored.push({ item, score })
			}
		}
		scored.sort((a, b) => b.score - a.score)
		return scored.map((entry) => entry.item)
	}, [items, query])

	const options: CommandOptions = {
		query,
		onQueryChange: (nextQuery) => {
			setQuery(nextQuery)
		},
		filter: false,
		autoHighlight: true,
		loop: true,
		onAction: (value) => {
			handleSelectAction(value)
		}
	}

	const handle = useUiSdkPrimitive(command, options)
	const rootPart = useUiSdkPart(handle, "root")
	const inputPart = useUiSdkPart(handle, "input")
	const listPart = useUiSdkPart(handle, "list")
	const emptyPart = useUiSdkPart(handle, "empty")

	const { ref: _rootPartRef, ...rootRestProps } = rootPart.props
	const {
		ref: _inputPartRef,
		onInput: inputPartOnInput,
		onChange: inputPartOnChange,
		...inputRestProps
	} = inputPart.props
	const mergedRootRef = useMergedUiSdkRef(rootPart.props.ref, containerRef)
	const mergedInputRef = useMergedUiSdkRef(inputPart.props.ref, inputElementRef)

	React.useEffect(() => {
		const frameId = requestAnimationFrame(() => {
			inputElementRef.current?.focus()
		})
		return () => cancelAnimationFrame(frameId)
	}, [])

	React.useEffect(() => {
		if (inline || !onClose) {
			return
		}
		const handlePointerDown = (event: PointerEvent) => {
			const target = event.target
			if (
				containerRef.current &&
				target instanceof Node &&
				!containerRef.current.contains(target) &&
				!(triggerRef?.current?.contains(target) ?? false)
			) {
				onClose()
			}
		}
		document.addEventListener("pointerdown", handlePointerDown)
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown)
		}
	}, [inline, onClose, triggerRef])

	const groupedItems = React.useMemo(() => {
		const groups = new Map<string, UiEditorCommandItem[]>()
		for (const item of filteredItems) {
			const groupKey = item.group ?? ""
			const bucket = groups.get(groupKey)
			if (bucket) {
				bucket.push(item)
			} else {
				groups.set(groupKey, [item])
			}
		}
		return Array.from(groups.entries())
	}, [filteredItems])

	useIsomorphicLayoutEffect(() => {
		if (inline || position === undefined) {
			return
		}
		const height = containerRef.current?.offsetHeight ?? 0
		if (height > 0 && Math.abs(height - measuredHeight) > 1) {
			setMeasuredHeight(height)
		}
	}, [inline, position, filteredItems.length, measuredHeight])

	const clamped = position
		? clampOverlayPosition(position, widthPx, measuredHeight)
		: undefined

	const content = (
		<UiEditorCommandContext.Provider value={handle}>
			<div
				{...mergeUiSdkPartProps(rootRestProps, {
					"data-slot": "editor-command-menu",
					"aria-label": ariaLabel,
					"data-open": "true",
					"data-testid": dataTestId,
					style:
						!inline && clamped
							? {
									position: "fixed",
									top: clamped.top,
									left: clamped.left,
									width: `min(${widthPx}px, calc(100vw - 16px))`,
									zIndex: 80
								}
							: undefined,
					onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
						if (event.key === "Escape") {
							event.preventDefault()
							event.stopPropagation()
							onClose?.()
						}
					},
					className: cn(
						"flex flex-col overflow-hidden rounded border-2 border-border bg-popover text-popover-foreground elevate",
						className
					)
				})}
				ref={mergedRootRef}
			>
				<div className="border-b border-border/60 p-2.5 pb-2">
					<div
						data-slot="editor-command-search-group"
						className="flex h-9 sm:h-8 w-full items-center gap-2 rounded-sm border border-border/90 bg-background px-2.5 transition-[border-color,box-shadow] duration-150 ease-out focus-within:border-primary-border focus-within:ring-2 focus-within:ring-ring/25"
					>
						<Search
							aria-hidden="true"
							className="size-3.5 shrink-0 text-muted-foreground"
						/>
						<input
							{...mergeUiSdkPartProps(inputRestProps, {
								type: "text",
								value: query,
								onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
									setQuery(event.target.value)
									inputPartOnChange?.(event)
									inputPartOnInput?.(event)
								},
								placeholder: searchPlaceholder,
								"aria-label": searchPlaceholder,
								onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
									if (event.key === "Escape") {
										event.preventDefault()
										event.stopPropagation()
										onClose?.()
									}
								},
								className:
									"h-full min-w-0 flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
							})}
							ref={mergedInputRef}
						/>
						{query.length > 0 ? (
							<button
								type="button"
								aria-label={clearSearchAriaLabel}
								onMouseDown={(event) => event.preventDefault()}
								onClick={() => {
									setQuery("")
									inputElementRef.current?.focus()
								}}
								className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								<X className="size-3" aria-hidden="true" />
							</button>
						) : null}
					</div>
				</div>
				<div
					{...mergeUiSdkPartProps(listPart.props, {
						className: "max-h-[280px] overflow-y-auto p-1.5"
					})}
				>
					{groupedItems.map(([groupLabel, groupEntries]) =>
						groupLabel ? (
							<UiEditorCommandMenuGroup
								key={groupLabel}
								groupId={toStableGroupId(groupLabel)}
								label={groupLabel}
								items={groupEntries}
								renderBadge={renderBadge}
							/>
						) : (
							<div key="__ungrouped" className="space-y-0.5">
								{groupEntries.map((item) => (
									<UiEditorCommandMenuItemRow
										key={item.id}
										item={item}
										renderBadge={renderBadge}
									/>
								))}
							</div>
						)
					)}
					{filteredItems.length === 0 ? (
						<div
							{...mergeUiSdkPartProps(emptyPart.props, {
								className:
									"m-1 rounded-sm border border-dashed border-border/80 px-3 py-5 text-center text-xs text-muted-foreground"
							})}
						>
							{emptyLabel}
						</div>
					) : null}
				</div>
			</div>
		</UiEditorCommandContext.Provider>
	)

	if (inline || typeof document === "undefined") {
		return content
	}
	return createPortal(content, resolvePortalContainer(portalContainer))
}

export function UiEditorCommandMenu(props: UiEditorCommandMenuProps) {
	if (!props.open) {
		return null
	}
	return <UiEditorCommandMenuSurface {...props} />
}

type SingleListboxOptions = ListboxOptions<string, false>

type SingleListboxHandle = UiSdkPrimitiveHandle<
	SingleListboxOptions,
	ReturnType<typeof listbox>["types"]["state"],
	ReturnType<typeof listbox>["types"]["api"],
	ReturnType<typeof listbox>["types"]["slots"]
>

function UiTriggerListboxOptionRow<T>({
	handle,
	item,
	itemKey,
	index,
	isActive,
	optionIdPrefix,
	itemDataSlot,
	extraAttrs,
	activeOptionRef,
	selectedOnMouseDownRef,
	selectedInClickRef,
	onActiveIndexChange,
	onSelect,
	renderItem
}: {
	readonly handle: SingleListboxHandle
	readonly item: T
	readonly itemKey: string
	readonly index: number
	readonly isActive: boolean
	readonly optionIdPrefix?: string | undefined
	readonly itemDataSlot: string
	readonly extraAttrs?: Record<string, string | undefined> | undefined
	readonly activeOptionRef: React.RefObject<HTMLDivElement | null>
	readonly selectedOnMouseDownRef: React.RefObject<boolean>
	readonly selectedInClickRef: React.RefObject<boolean>
	readonly onActiveIndexChange: (index: number) => void
	readonly onSelect: (item: T) => void
	readonly renderItem: (item: T, isActive: boolean) => React.ReactNode
}) {
	const itemPart = useUiSdkPart(handle, "item", {
		value: itemKey,
		label: itemKey
	})
	const {
		ref: itemPartRef,
		onClick: itemPartOnClick,
		...itemPartRest
	} = itemPart.props
	const mergedRef = useMergedUiSdkRef(
		itemPartRef,
		isActive ? activeOptionRef : undefined
	)

	const itemPartId =
		typeof itemPart.props.id === "string" ? itemPart.props.id : undefined

	return (
		<div
			{...mergeUiSdkPartProps(itemPartRest, {
				...extraAttrs,
				id: optionIdPrefix ? `${optionIdPrefix}-${itemKey}` : itemPartId,
				tabIndex: -1,
				"aria-selected": isActive,
				"data-slot": itemDataSlot,
				"data-highlighted": isActive ? "" : undefined,
				onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => {
					event.preventDefault()
					selectedOnMouseDownRef.current = true
					onSelect(item)
				},
				onClick: (event: React.MouseEvent<HTMLDivElement>) => {
					if (selectedOnMouseDownRef.current) {
						selectedOnMouseDownRef.current = false
						return
					}
					selectedInClickRef.current = false
					itemPartOnClick?.(event)
					if (selectedInClickRef.current) {
						selectedInClickRef.current = false
						return
					}
					onSelect(item)
				},
				onMouseEnter: () => onActiveIndexChange(index),
				className: cn(
					"flex w-full cursor-pointer select-none items-center justify-between gap-2.5 rounded-sm px-2.5 py-2 text-left text-xs transition-colors",
					isActive
						? "bg-accent text-accent-foreground"
						: "text-popover-foreground hover:bg-muted/70"
				)
			})}
			ref={mergedRef}
		>
			{renderItem(item, isActive)}
		</div>
	)
}

export interface UiEditorTriggerListboxProps<T> {
	readonly open: boolean
	readonly position?: EditorOverlayPosition | undefined
	readonly triggerRef?: React.RefObject<HTMLElement | null> | undefined
	readonly inline?: boolean | undefined
	readonly items: ReadonlyArray<T>
	readonly activeIndex: number
	readonly ariaLabel: string
	readonly id?: string | undefined
	readonly optionIdPrefix?: string | undefined
	readonly dataSlot?: string | undefined
	readonly itemDataSlot?: string | undefined
	readonly getItemKey: (item: T) => string
	readonly getItemAttributes?:
		| ((item: T) => Record<string, string | undefined>)
		| undefined
	readonly onActiveIndexChange: (index: number) => void
	readonly onSelect: (item: T) => void
	readonly renderItem: (item: T, isActive: boolean) => React.ReactNode
	readonly header?: React.ReactNode | undefined
	readonly footer?: React.ReactNode | undefined
	readonly widthPx?: number | undefined
	readonly className?: string | undefined
	readonly dataTestId?: string | undefined
}

function buildListboxOverlayStyle(
	inline: boolean,
	position: EditorOverlayPosition | undefined,
	widthPx: number
): React.CSSProperties | undefined {
	if (inline || position === undefined) {
		return undefined
	}
	const clamped = clampOverlayPosition(position, widthPx, 240)
	return {
		position: "fixed",
		top: clamped.top,
		left: clamped.left,
		width: widthPx,
		zIndex: 130
	}
}

function buildItemsByKeyMap<T>(
	items: ReadonlyArray<T>,
	getItemKey: (item: T) => string
): Map<string, T> {
	const nextMap = new Map<string, T>()
	for (const item of items) {
		nextMap.set(getItemKey(item), item)
	}
	return nextMap
}

function resolveListboxRootId(rootProps: Record<string, unknown>): string | undefined {
	return typeof rootProps.id === "string" ? rootProps.id : undefined
}

function UiEditorTriggerListboxBody<T>({
	handle,
	rootProps,
	items,
	activeIndex,
	ariaLabel,
	id,
	optionIdPrefix,
	dataSlot,
	itemDataSlot,
	getItemKey,
	getItemAttributes,
	activeOptionRef,
	selectedOnMouseDownRef,
	selectedInClickRef,
	onActiveIndexChange,
	onSelect,
	renderItem,
	header,
	footer,
	overlayStyle,
	className,
	dataTestId
}: {
	readonly handle: SingleListboxHandle
	readonly rootProps: Record<string, unknown>
	readonly items: ReadonlyArray<T>
	readonly activeIndex: number
	readonly ariaLabel: string
	readonly id?: string | undefined
	readonly optionIdPrefix?: string | undefined
	readonly dataSlot: string
	readonly itemDataSlot: string
	readonly getItemKey: (item: T) => string
	readonly getItemAttributes?:
		| ((item: T) => Record<string, string | undefined>)
		| undefined
	readonly activeOptionRef: React.RefObject<HTMLDivElement | null>
	readonly selectedOnMouseDownRef: React.RefObject<boolean>
	readonly selectedInClickRef: React.RefObject<boolean>
	readonly onActiveIndexChange: (index: number) => void
	readonly onSelect: (item: T) => void
	readonly renderItem: (item: T, isActive: boolean) => React.ReactNode
	readonly header?: React.ReactNode | undefined
	readonly footer?: React.ReactNode | undefined
	readonly overlayStyle: React.CSSProperties | undefined
	readonly className?: string | undefined
	readonly dataTestId?: string | undefined
}) {
	const isDirectListbox = header === undefined && footer === undefined
	const rootPartId = resolveListboxRootId(rootProps)
	const outerSurfaceProps = {
		"data-slot": dataSlot,
		"data-open": "true",
		"data-testid": dataTestId,
		style: overlayStyle,
		className: cn(
			"overflow-hidden rounded border-2 border-border bg-popover text-popover-foreground elevate",
			isDirectListbox && "max-h-72 overflow-y-auto p-1",
			className
		),
		onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => {
			event.preventDefault()
		}
	}

	const listRows = items.map((item, index) => {
		const itemKey = getItemKey(item)
		return (
			<UiTriggerListboxOptionRow
				key={itemKey}
				handle={handle}
				item={item}
				itemKey={itemKey}
				index={index}
				isActive={index === activeIndex}
				optionIdPrefix={optionIdPrefix}
				itemDataSlot={itemDataSlot}
				extraAttrs={getItemAttributes?.(item)}
				activeOptionRef={activeOptionRef}
				selectedOnMouseDownRef={selectedOnMouseDownRef}
				selectedInClickRef={selectedInClickRef}
				onActiveIndexChange={onActiveIndexChange}
				onSelect={onSelect}
				renderItem={renderItem}
			/>
		)
	})

	return (
		<div
			{...(isDirectListbox
				? mergeUiSdkPartProps(rootProps, {
						...outerSurfaceProps,
						id: id ?? rootPartId,
						"aria-label": ariaLabel
					})
				: outerSurfaceProps)}
		>
			{header ? (
				<div className="border-b border-border bg-muted/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
					{header}
				</div>
			) : null}
			<div
				{...(isDirectListbox
					? { className: "space-y-0.5" }
					: mergeUiSdkPartProps(rootProps, {
							id: id ?? rootPartId,
							"aria-label": ariaLabel,
							className: "max-h-56 overflow-y-auto p-1"
						}))}
			>
				{listRows}
			</div>
			{footer ? (
				<div className="border-t border-border bg-muted/30 px-2.5 py-1 text-[10px] text-muted-foreground">
					{footer}
				</div>
			) : null}
		</div>
	)
}

function UiEditorTriggerListboxSurface<T>({
	position,
	inline = false,
	items,
	activeIndex,
	ariaLabel,
	id,
	optionIdPrefix,
	dataSlot = "editor-trigger-listbox",
	itemDataSlot = "editor-trigger-option",
	getItemKey,
	getItemAttributes,
	onActiveIndexChange,
	onSelect,
	renderItem,
	header,
	footer,
	widthPx = 312,
	className,
	dataTestId
}: Omit<UiEditorTriggerListboxProps<T>, "open">) {
	const portalContainer = usePortalContainer()
	const activeOptionRef = React.useRef<HTMLDivElement | null>(null)
	const selectedOnMouseDownRef = React.useRef(false)
	const selectedInClickRef = React.useRef(false)
	const itemsByKeyRef = React.useRef<Map<string, T>>(new Map())
	const onSelectRef = React.useRef(onSelect)
	useIsomorphicLayoutEffect(() => {
		onSelectRef.current = onSelect
		itemsByKeyRef.current = buildItemsByKeyMap(items, getItemKey)
	})

	const activeItem = items[activeIndex]
	const activeKey = activeItem !== undefined ? getItemKey(activeItem) : null
	const [triggeredSelection, setTriggeredSelection] = React.useState<{
		readonly activeKey: string | null
		readonly selectedKey: string | null
	}>({ activeKey, selectedKey: activeKey })
	const effectiveValue =
		triggeredSelection.activeKey === activeKey
			? triggeredSelection.selectedKey
			: activeKey

	const listboxOptions: SingleListboxOptions = {
		multiple: false,
		activation: "manual",
		virtualFocus: true,
		keepInView: false,
		value: effectiveValue,
		onValueChange: (nextVal, details) => {
			if (nextVal === null) {
				return
			}
			setTriggeredSelection({ activeKey, selectedKey: nextVal })
			if (selectedOnMouseDownRef.current && details.reason === "item-press") {
				return
			}
			const matched = itemsByKeyRef.current.get(nextVal)
			if (matched !== undefined) {
				selectedInClickRef.current = true
				onSelectRef.current(matched)
			}
		}
	}

	const handle = useUiSdkPrimitive(listbox, listboxOptions)
	const rootPart = useUiSdkPart(handle, "root")

	React.useEffect(() => {
		activeOptionRef.current?.scrollIntoView?.({ block: "nearest" })
	}, [activeIndex, items.length])

	const surface = (
		<UiEditorTriggerListboxBody
			handle={handle}
			rootProps={rootPart.props}
			items={items}
			activeIndex={activeIndex}
			ariaLabel={ariaLabel}
			id={id}
			optionIdPrefix={optionIdPrefix}
			dataSlot={dataSlot}
			itemDataSlot={itemDataSlot}
			getItemKey={getItemKey}
			getItemAttributes={getItemAttributes}
			activeOptionRef={activeOptionRef}
			selectedOnMouseDownRef={selectedOnMouseDownRef}
			selectedInClickRef={selectedInClickRef}
			onActiveIndexChange={onActiveIndexChange}
			onSelect={onSelect}
			renderItem={renderItem}
			header={header}
			footer={footer}
			overlayStyle={buildListboxOverlayStyle(inline, position, widthPx)}
			className={className}
			dataTestId={dataTestId}
		/>
	)

	if (inline || typeof document === "undefined") {
		return surface
	}
	return createPortal(surface, resolvePortalContainer(portalContainer))
}

export function UiEditorTriggerListbox<T>(
	props: UiEditorTriggerListboxProps<T>
) {
	if (!props.open || props.items.length === 0) {
		return null
	}
	return <UiEditorTriggerListboxSurface {...props} />
}

export interface UiMathPaletteCategory {
	readonly id: string
	readonly label: string
	readonly accentClassName?: string | undefined
}

export interface UiMathPaletteItem {
	readonly id: string
	readonly category: string
	readonly label: string
	readonly badge: string
	readonly description?: string | undefined
	readonly keywords?: ReadonlyArray<string> | undefined
	readonly shortcut?: string | undefined
}

export interface UiMathPaletteProps {
	readonly categories: ReadonlyArray<UiMathPaletteCategory>
	readonly items: ReadonlyArray<UiMathPaletteItem>
	readonly recentIds?: ReadonlyArray<string> | undefined
	readonly activeCategory: string
	readonly onCategoryChange: (categoryId: string) => void
	readonly onSelect: (item: UiMathPaletteItem) => void
	readonly onClose?: (() => void) | undefined
	readonly searchPlaceholder: string
	readonly searchAriaLabel: string
	readonly clearSearchAriaLabel?: string | undefined
	readonly categoryAriaLabel: string
	readonly recentLabel: string
	readonly emptyLabel: string
	readonly columns?: number | undefined
	readonly autoFocusSearch?: boolean | undefined
	readonly searchDataSlot?: string | undefined
	readonly itemDataSlot?: string | undefined
	readonly categoryControlId?: string | undefined
	readonly getCategoryDataItemId?: ((categoryId: string) => string) | undefined
	readonly getItemDataSlot?: ((item: UiMathPaletteItem) => string) | undefined
	readonly renderItemContent?:
		| ((item: UiMathPaletteItem, isHighlighted: boolean) => React.ReactNode)
		| undefined
	readonly pinnedHeader?: React.ReactNode | undefined
	readonly className?: string | undefined
}

function UiMathPaletteTile({
	handle,
	item,
	index,
	isHighlighted,
	itemDataSlot,
	getItemDataSlot,
	renderItemContent,
	onTileRef,
	onFocusIndex,
	onGridKeyDown,
	onSelect
}: {
	readonly handle: SingleListboxHandle
	readonly item: UiMathPaletteItem
	readonly index: number
	readonly isHighlighted: boolean
	readonly itemDataSlot: string
	readonly getItemDataSlot?: ((item: UiMathPaletteItem) => string) | undefined
	readonly renderItemContent?:
		| ((item: UiMathPaletteItem, isHighlighted: boolean) => React.ReactNode)
		| undefined
	readonly onTileRef: (index: number, element: HTMLButtonElement | null) => void
	readonly onFocusIndex: (index: number) => void
	readonly onGridKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void
	readonly onSelect: (item: UiMathPaletteItem) => void
}) {
	const itemPart = useUiSdkPart(handle, "item", {
		value: item.id,
		label: item.label
	})
	const {
		ref: itemPartRef,
		onClick: _ignoredItemPartOnClick,
		...itemPartRest
	} = itemPart.props
	const tileRef = React.useCallback(
		(node: HTMLButtonElement | null) => {
			onTileRef(index, node)
		},
		[index, onTileRef]
	)
	const mergedRef = useMergedUiSdkRef(itemPartRef, tileRef)

	return (
		<button
			{...mergeUiSdkPartProps(itemPartRest, {
				type: "button" as const,
				"aria-selected": isHighlighted,
				"data-slot": getItemDataSlot?.(item) ?? itemDataSlot,
				"data-highlighted": isHighlighted ? "" : undefined,
				onMouseDown: (event: React.MouseEvent<HTMLButtonElement>) =>
					event.preventDefault(),
				onFocus: () => onFocusIndex(index),
				onKeyDown: onGridKeyDown,
				onClick: () => onSelect(item),
				className: cn(
					"flex min-w-0 items-start rounded-sm border px-2.5 py-2 text-left transition-[color,background-color,border-color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					renderItemContent ? "items-center gap-2" : "flex-col gap-1",
					isHighlighted
						? "border-primary-border/80 bg-primary/10 text-foreground"
						: "border-border/60 bg-muted/25 text-foreground hover:border-border hover:bg-muted/65"
				)
			})}
			ref={mergedRef}
		>
			{renderItemContent ? (
				renderItemContent(item, isHighlighted)
			) : (
				<>
					<div className="flex w-full items-center justify-between gap-1">
						<span className="truncate font-serif text-[15px] leading-none font-semibold text-foreground">
							{item.badge}
						</span>
						{item.shortcut ? (
							<Kbd className="text-[10px]">{item.shortcut}</Kbd>
						) : null}
					</div>
					<span className="line-clamp-1 text-xs leading-tight font-medium text-muted-foreground">
						{item.label}
					</span>
				</>
			)}
		</button>
	)
}

const EMPTY_RECENT_IDS: ReadonlyArray<string> = []

function resolveRecentMathPaletteItems(
	items: ReadonlyArray<UiMathPaletteItem>,
	recentIds: ReadonlyArray<string>,
	query: string
): ReadonlyArray<UiMathPaletteItem> {
	if (recentIds.length === 0 || query.trim().length > 0) {
		return []
	}
	const byId = new Map(items.map((item) => [item.id, item]))
	const resolved: UiMathPaletteItem[] = []
	for (const id of recentIds) {
		const found = byId.get(id)
		if (found) {
			resolved.push(found)
		}
	}
	return resolved
}

function filterMathPaletteItems(
	items: ReadonlyArray<UiMathPaletteItem>,
	activeCategory: string,
	query: string
): ReadonlyArray<UiMathPaletteItem> {
	const trimmed = query.trim()
	if (trimmed.length === 0) {
		return items.filter((item) => item.category === activeCategory)
	}
	const scored: Array<{ item: UiMathPaletteItem; score: number }> = []
	for (const item of items) {
		const score = scoreEditorSearchCandidate(
			{
				label: item.label,
				keywords: [
					item.badge,
					...(item.description ? [item.description] : []),
					...(item.keywords ?? [])
				]
			},
			trimmed
		)
		if (score > 0) {
			scored.push({ item, score })
		}
	}
	scored.sort((a, b) => b.score - a.score)
	return scored.map((entry) => entry.item)
}

type MathPaletteNavAction =
	| { readonly type: "focus-search" }
	| { readonly type: "move"; readonly index: number }
	| { readonly type: "select-active" }

function resolveMathPaletteNavigation(
	key: string,
	fromSearchInput: boolean,
	activeIndex: number,
	columns: number,
	count: number
): MathPaletteNavAction | null {
	if (count === 0) {
		return null
	}
	if (key === "ArrowDown") {
		return { type: "move", index: fromSearchInput ? 0 : activeIndex + columns }
	}
	if (key === "ArrowUp" && !fromSearchInput) {
		return activeIndex < columns
			? { type: "focus-search" }
			: { type: "move", index: activeIndex - columns }
	}
	if (key === "Enter" && fromSearchInput) {
		return { type: "select-active" }
	}
	if (fromSearchInput) {
		return null
	}
	if (key === "ArrowRight") {
		return { type: "move", index: activeIndex + 1 }
	}
	if (key === "ArrowLeft") {
		return { type: "move", index: activeIndex - 1 }
	}
	if (key === "Home") {
		return { type: "move", index: 0 }
	}
	if (key === "End") {
		return { type: "move", index: count - 1 }
	}
	return null
}

function UiMathPaletteSearchBar({
	searchInputRef,
	searchDataSlot,
	query,
	searchPlaceholder,
	searchAriaLabel,
	clearSearchAriaLabel,
	onQueryChange,
	onKeyDown
}: {
	readonly searchInputRef: React.RefObject<HTMLInputElement | null>
	readonly searchDataSlot?: string | undefined
	readonly query: string
	readonly searchPlaceholder: string
	readonly searchAriaLabel: string
	readonly clearSearchAriaLabel: string
	readonly onQueryChange: (nextQuery: string) => void
	readonly onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void
}) {
	const inputOptions: InputOptions = {
		value: query,
		onValueChange: (nextValue) => {
			onQueryChange(nextValue)
		}
	}
	const groupHandle = useUiSdkPrimitive(inputGroup, {})
	const inputHandle = useUiSdkPrimitive(input, inputOptions)
	const groupPart = useUiSdkPart(groupHandle, "group")
	const clearPart = useUiSdkPart(groupHandle, "clear")
	const inputPart = useUiSdkPart(inputHandle, "root")

	const { ref: groupPartRef, ...groupRestProps } = groupPart.props
	const { ref: clearPartRef, ...clearRestProps } = clearPart.props
	const {
		ref: inputPartRef,
		onInput: inputPartOnInput,
		onChange: inputPartOnChange,
		...inputRestProps
	} = inputPart.props
	const mergedInputRef = useMergedUiSdkRef(inputPartRef, searchInputRef)

	return (
		<div
			{...mergeUiSdkPartProps(groupRestProps, {
				className:
					"flex h-9 sm:h-8 w-full items-center gap-2 rounded-sm border border-border/90 bg-background px-2.5 transition-[border-color,box-shadow] duration-150 ease-out focus-within:border-primary-border focus-within:ring-2 focus-within:ring-ring/25"
			})}
			ref={groupPartRef}
		>
			<Search
				aria-hidden="true"
				className="size-3.5 shrink-0 text-muted-foreground"
			/>
			<input
				{...mergeUiSdkPartProps(inputRestProps, {
					type: "search",
					role: "searchbox",
					...(searchDataSlot !== undefined
						? { "data-slot": searchDataSlot }
						: {}),
					value: query,
					onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
						onQueryChange(event.target.value)
						inputPartOnChange?.(event)
						inputPartOnInput?.(event)
					},
					onKeyDown,
					placeholder: searchPlaceholder,
					"aria-label": searchAriaLabel,
					className:
						"h-full min-w-0 flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
				})}
				ref={mergedInputRef}
			/>
			{query.length > 0 ? (
				<button
					{...mergeUiSdkPartProps(clearRestProps, {
						type: "button" as const,
						"aria-label": clearSearchAriaLabel,
						onMouseDown: (event: React.MouseEvent<HTMLButtonElement>) =>
							event.preventDefault(),
						className:
							"inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					})}
					ref={clearPartRef}
				>
					<X className="size-3" aria-hidden="true" />
				</button>
			) : null}
		</div>
	)
}

function UiMathPaletteRecentRow({
	recentLabel,
	recentItems,
	onSelect
}: {
	readonly recentLabel: string
	readonly recentItems: ReadonlyArray<UiMathPaletteItem>
	readonly onSelect: (item: UiMathPaletteItem) => void
}) {
	if (recentItems.length === 0) {
		return null
	}
	return (
		<div className="space-y-1">
			<div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
				{recentLabel}
			</div>
			<div className="flex flex-wrap gap-1">
				{recentItems.map((item) => (
					<button
						key={`recent-${item.id}`}
						type="button"
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => onSelect(item)}
						title={item.label}
						className="inline-flex h-7 items-center gap-1.5 rounded-sm border border-border/70 bg-muted/50 px-2 py-0 text-xs font-medium text-foreground transition-colors hover:border-primary-border/60 hover:bg-primary/10"
					>
						<span className="font-serif font-semibold">{item.badge}</span>
						<span className="max-w-[96px] truncate">{item.label}</span>
					</button>
				))}
			</div>
		</div>
	)
}

function UiMathPaletteCategoryTabs({
	categories,
	activeCategory,
	categoryAriaLabel,
	categoryControlId,
	getCategoryDataItemId,
	onCategoryChange
}: {
	readonly categories: ReadonlyArray<UiMathPaletteCategory>
	readonly activeCategory: string
	readonly categoryAriaLabel: string
	readonly categoryControlId?: string | undefined
	readonly getCategoryDataItemId?: ((categoryId: string) => string) | undefined
	readonly onCategoryChange: (categoryId: string) => void
}) {
	return (
		<UiSegmentedControl.Root
			variant="subtle"
			aria-label={categoryAriaLabel}
			dataControlId={categoryControlId}
			value={activeCategory}
			onValueChange={(next) => {
				if (next) {
					onCategoryChange(next)
				}
			}}
			className="flex w-full flex-wrap items-center gap-1 border-0 bg-transparent p-0"
		>
			{categories.map((category) => (
				<UiSegmentedControl.Item
					key={category.id}
					value={category.id}
					dataItemId={getCategoryDataItemId?.(category.id)}
					className="h-7 rounded-sm border border-transparent bg-muted/60 px-2.5 py-0 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground data-[checked]:border-primary-border/80 data-[checked]:bg-primary/12 data-[checked]:font-semibold data-[checked]:text-foreground data-[checked]:ring-0"
				>
					{category.accentClassName ? (
						<span
							aria-hidden="true"
							className={cn(
								"inline-block size-1.5 rounded-full",
								category.accentClassName
							)}
						/>
					) : null}
					{category.label}
				</UiSegmentedControl.Item>
			))}
		</UiSegmentedControl.Root>
	)
}

function UiMathPaletteGrid({
	listboxHandle,
	listboxRootProps,
	visibleItems,
	activeIndex,
	columns,
	searchAriaLabel,
	emptyLabel,
	itemDataSlot,
	getItemDataSlot,
	renderItemContent,
	onTileRef,
	onFocusIndex,
	onGridKeyDown,
	onSelect
}: {
	readonly listboxHandle: SingleListboxHandle
	readonly listboxRootProps: Record<string, unknown>
	readonly visibleItems: ReadonlyArray<UiMathPaletteItem>
	readonly activeIndex: number
	readonly columns: number
	readonly searchAriaLabel: string
	readonly emptyLabel: string
	readonly itemDataSlot: string
	readonly getItemDataSlot?: ((item: UiMathPaletteItem) => string) | undefined
	readonly renderItemContent?:
		| ((item: UiMathPaletteItem, isHighlighted: boolean) => React.ReactNode)
		| undefined
	readonly onTileRef: (index: number, element: HTMLButtonElement | null) => void
	readonly onFocusIndex: (index: number) => void
	readonly onGridKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void
	readonly onSelect: (item: UiMathPaletteItem) => void
}) {
	if (visibleItems.length === 0) {
		return (
			<div className="rounded-sm border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
				{emptyLabel}
			</div>
		)
	}
	return (
		<div
			{...mergeUiSdkPartProps(listboxRootProps, {
				"aria-label": searchAriaLabel,
				onKeyDown: onGridKeyDown,
				style: {
					gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`
				},
				className: "grid max-h-64 gap-1.5 overflow-y-auto pr-0.5"
			})}
		>
			{visibleItems.map((item, index) => (
				<UiMathPaletteTile
					key={item.id}
					handle={listboxHandle}
					item={item}
					index={index}
					isHighlighted={index === activeIndex}
					itemDataSlot={itemDataSlot}
					getItemDataSlot={getItemDataSlot}
					renderItemContent={renderItemContent}
					onTileRef={onTileRef}
					onFocusIndex={onFocusIndex}
					onGridKeyDown={(event) => {
						event.stopPropagation()
						onGridKeyDown(event)
					}}
					onSelect={onSelect}
				/>
			))}
		</div>
	)
}

export function UiMathPalette({
	categories,
	items,
	recentIds = EMPTY_RECENT_IDS,
	activeCategory,
	onCategoryChange,
	onSelect,
	onClose,
	searchPlaceholder,
	searchAriaLabel,
	clearSearchAriaLabel = "Clear search",
	categoryAriaLabel,
	recentLabel,
	emptyLabel,
	columns = 3,
	autoFocusSearch = true,
	searchDataSlot,
	itemDataSlot = "math-palette-item",
	categoryControlId,
	getCategoryDataItemId,
	getItemDataSlot,
	renderItemContent,
	pinnedHeader,
	className
}: UiMathPaletteProps) {
	const [query, setQuery] = React.useState("")
	const currentFilterKey = `${query}\u0000${activeCategory}`
	const [activeSelection, setActiveSelection] = React.useState<{
		readonly filterKey: string
		readonly index: number
	}>({ filterKey: currentFilterKey, index: 0 })
	const activeIndex =
		activeSelection.filterKey === currentFilterKey ? activeSelection.index : 0
	const setActiveIndex = React.useCallback(
		(index: number) => {
			setActiveSelection({ filterKey: currentFilterKey, index })
		},
		[currentFilterKey]
	)
	const searchInputRef = React.useRef<HTMLInputElement | null>(null)
	const tileRefs = React.useRef<Array<HTMLButtonElement | null>>([])
	const onSelectRef = React.useRef(onSelect)
	const visibleItemsByIdRef = React.useRef<Map<string, UiMathPaletteItem>>(
		new Map()
	)

	React.useEffect(() => {
		if (!autoFocusSearch) {
			return
		}
		const frameId = requestAnimationFrame(() => {
			searchInputRef.current?.focus()
		})
		return () => cancelAnimationFrame(frameId)
	}, [autoFocusSearch])

	const recentItems = React.useMemo(
		() => resolveRecentMathPaletteItems(items, recentIds, query),
		[items, recentIds, query]
	)

	const visibleItems = React.useMemo(
		() => filterMathPaletteItems(items, activeCategory, query),
		[items, activeCategory, query]
	)

	useIsomorphicLayoutEffect(() => {
		onSelectRef.current = onSelect
		tileRefs.current.length = visibleItems.length
		const nextVisibleMap = new Map<string, UiMathPaletteItem>()
		for (const item of visibleItems) {
			nextVisibleMap.set(item.id, item)
		}
		visibleItemsByIdRef.current = nextVisibleMap
	})

	const listboxOptions: SingleListboxOptions = {
		multiple: false,
		activation: "manual",
		keepInView: false,
		defaultValue: null,
		onValueChange: (nextVal) => {
			if (nextVal === null) {
				return
			}
			const matched = visibleItemsByIdRef.current.get(nextVal)
			if (matched !== undefined) {
				onSelectRef.current(matched)
			}
		}
	}

	const listboxHandle = useUiSdkPrimitive(listbox, listboxOptions)
	const listboxRootPart = useUiSdkPart(listboxHandle, "root")

	const handleTileRef = React.useCallback(
		(index: number, element: HTMLButtonElement | null) => {
			tileRefs.current[index] = element
		},
		[]
	)

	const moveHighlight = (nextIndex: number, focusTile: boolean) => {
		if (visibleItems.length === 0) {
			return
		}
		const bounded =
			((nextIndex % visibleItems.length) + visibleItems.length) %
			visibleItems.length
		setActiveIndex(bounded)
		if (focusTile) {
			tileRefs.current[bounded]?.focus()
		}
	}

	const handleGridKeyDown = (
		event: React.KeyboardEvent<HTMLElement>,
		fromSearchInput: boolean
	) => {
		if (event.key === "Escape") {
			event.preventDefault()
			if (query.trim().length > 0) {
				setQuery("")
				searchInputRef.current?.focus()
			} else {
				onClose?.()
			}
			return
		}
		const action = resolveMathPaletteNavigation(
			event.key,
			fromSearchInput,
			activeIndex,
			columns,
			visibleItems.length
		)
		if (action === null) {
			return
		}
		event.preventDefault()
		if (action.type === "focus-search") {
			searchInputRef.current?.focus()
		} else if (action.type === "move") {
			moveHighlight(action.index, true)
		} else {
			const target = visibleItems[activeIndex] ?? visibleItems[0]
			if (target) {
				onSelect(target)
			}
		}
	}

	const isQueryEmpty = query.trim().length === 0

	return (
		<div
			data-slot="math-palette"
			className={cn("flex w-full flex-col gap-2.5", className)}
		>
			<UiMathPaletteSearchBar
				searchInputRef={searchInputRef}
				searchDataSlot={searchDataSlot}
				query={query}
				searchPlaceholder={searchPlaceholder}
				searchAriaLabel={searchAriaLabel}
				clearSearchAriaLabel={clearSearchAriaLabel}
				onQueryChange={setQuery}
				onKeyDown={(event) => handleGridKeyDown(event, true)}
			/>

			<UiMathPaletteRecentRow
				recentLabel={recentLabel}
				recentItems={recentItems}
				onSelect={onSelect}
			/>

			{isQueryEmpty ? (
				<UiMathPaletteCategoryTabs
					categories={categories}
					activeCategory={activeCategory}
					categoryAriaLabel={categoryAriaLabel}
					categoryControlId={categoryControlId}
					getCategoryDataItemId={getCategoryDataItemId}
					onCategoryChange={onCategoryChange}
				/>
			) : null}

			{isQueryEmpty && pinnedHeader ? <div>{pinnedHeader}</div> : null}

			<div className="border-t border-border/60 pt-2">
				<UiMathPaletteGrid
					listboxHandle={listboxHandle}
					listboxRootProps={listboxRootPart.props}
					visibleItems={visibleItems}
					activeIndex={activeIndex}
					columns={columns}
					searchAriaLabel={searchAriaLabel}
					emptyLabel={emptyLabel}
					itemDataSlot={itemDataSlot}
					getItemDataSlot={getItemDataSlot}
					renderItemContent={renderItemContent}
					onTileRef={handleTileRef}
					onFocusIndex={setActiveIndex}
					onGridKeyDown={(event) => handleGridKeyDown(event, false)}
					onSelect={onSelect}
				/>
			</div>
		</div>
	)
}
