"use client"

import type { StudentGradeTrack } from "@ahademy/domain"
import {
	deriveSchoolStageFromGradeTrack,
	doesVietnamSchoolMatchStage,
	inferVietnamProvinceFromSchoolName,
	searchVietnamSchools,
	VIETNAM_PROVINCES,
	VIETNAM_SCHOOL_CATALOG,
	type VietnamSchoolEntry,
	type VietnamSchoolStage
} from "@ahademy/domain/vietnam-schools"
import {
	type Rect,
	useVirtualizer,
	type Virtualizer
} from "@tanstack/react-virtual"
import * as React from "react"
import { createPortal } from "react-dom"
import {
	type PortalContainer,
	resolvePortalContainer,
	usePortalContainer
} from "../lib/portal-provider"
import { cn } from "../lib/utils"
import { Badge } from "./badge"
import { InputGroup } from "./input-group"
import { Select } from "./select"

export interface VirtualizedSchoolComboboxProps {
	readonly id?: string | undefined
	readonly value: string
	readonly onValueChange: (nextValue: string) => void
	readonly placeholder?: string | undefined
	readonly emptyText?: string | undefined
	readonly gradeOrTrack?: StudentGradeTrack | undefined
	readonly stageFilter?: VietnamSchoolStage | undefined
	readonly defaultProvince?: string | undefined
	readonly locale?: "vi" | "en" | undefined
	readonly schools?: ReadonlyArray<VietnamSchoolEntry> | undefined
	readonly defaultOpen?: boolean | undefined
	readonly inputDataSlot?: string | undefined
	readonly className?: string | undefined
}

const ALL_PROVINCES_VALUE = "__all__"
const ROW_HEIGHT_PX = 40
const VIEWPORT_HEIGHT_PX = 240
const FLIP_THRESHOLD_PX = 220
const POPUP_OFFSET_PX = 6

const useIsomorphicLayoutEffect =
	globalThis.document !== undefined ? React.useLayoutEffect : React.useEffect

interface SchoolSearchFilterOptions {
	province?: string
	stage?: VietnamSchoolStage
}

interface ComboboxPopupPosition {
	readonly top?: number | undefined
	readonly bottom?: number | undefined
	readonly left: number
	readonly width: number
	readonly placement: "bottom" | "top"
}

function computeComboboxPopupPosition(
	container: HTMLElement | null
): ComboboxPopupPosition | null {
	if (container === null || globalThis.window === undefined) {
		return null
	}
	const rect = container.getBoundingClientRect()
	const viewportHeight = globalThis.window.innerHeight
	const spaceBelow = viewportHeight - rect.bottom
	const spaceAbove = rect.top
	if (spaceBelow < FLIP_THRESHOLD_PX && spaceAbove > spaceBelow) {
		return {
			bottom: Math.max(8, viewportHeight - rect.top + POPUP_OFFSET_PX),
			left: rect.left,
			width: rect.width,
			placement: "top"
		}
	}
	return {
		top: rect.bottom + POPUP_OFFSET_PX,
		left: rect.left,
		width: rect.width,
		placement: "bottom"
	}
}

// Fall back to viewport height when a newly portaled scroll host has not been laid out yet.
function observeComboboxScrollRect(
	instance: Virtualizer<HTMLDivElement, Element>,
	cb: (rect: Rect) => void
): (() => void) | undefined {
	const element = instance.scrollElement
	if (element === null) {
		cb({ width: 320, height: VIEWPORT_HEIGHT_PX })
		return undefined
	}
	const reportRect = () => {
		const rect = element.getBoundingClientRect()
		cb({
			width: rect.width > 0 ? rect.width : 320,
			height: rect.height > 0 ? rect.height : VIEWPORT_HEIGHT_PX
		})
	}
	reportRect()
	if (globalThis.ResizeObserver === undefined) {
		return undefined
	}
	const observer = new globalThis.ResizeObserver(reportRect)
	observer.observe(element)
	return () => {
		observer.disconnect()
	}
}

interface SchoolComboboxCopy {
	readonly allProvincesLabel: string
	readonly provinceAriaLabel: string
	readonly emptyText: string
	readonly multiLevelBadge: string
	readonly allStagesBadge: string
	readonly stageFilterLabels: Readonly<Record<VietnamSchoolStage, string>>
	readonly matchingCountFormat: (count: number) => string
}

const SCHOOL_COMBOBOX_COPY = {
	vi: {
		allProvincesLabel: "Tất cả 63 tỉnh / thành",
		provinceAriaLabel: "Chọn tỉnh hoặc thành phố",
		emptyText: "Không tìm thấy trường phù hợp",
		multiLevelBadge: "Liên cấp",
		allStagesBadge: "Mọi cấp học",
		stageFilterLabels: {
			primary: "Tiểu học + Liên cấp",
			middle: "THCS + Liên cấp",
			high_school: "THPT + Liên cấp"
		},
		matchingCountFormat: (count: number) => `${count} trường`
	},
	en: {
		allProvincesLabel: "All 63 provinces / cities",
		provinceAriaLabel: "Select province or city",
		emptyText: "No matching schools found",
		multiLevelBadge: "K-12 / Multi-level",
		allStagesBadge: "All stages",
		stageFilterLabels: {
			primary: "Primary + Multi-level",
			middle: "Middle + Multi-level",
			high_school: "High School + Multi-level"
		},
		matchingCountFormat: (count: number) => `${count} schools`
	}
} as const satisfies Record<"vi" | "en", SchoolComboboxCopy>

function resolveInitialProvince(
	defaultProvince: string | undefined,
	value: string
): string {
	if (defaultProvince !== undefined && defaultProvince.trim().length > 0) {
		return defaultProvince.trim()
	}
	return inferVietnamProvinceFromSchoolName(value) ?? ALL_PROVINCES_VALUE
}

function deriveSchoolStageFilter(
	stageFilter: VietnamSchoolStage | undefined,
	gradeOrTrack: StudentGradeTrack | undefined
): VietnamSchoolStage | undefined {
	if (stageFilter !== undefined) {
		return stageFilter
	}
	return gradeOrTrack !== undefined
		? deriveSchoolStageFromGradeTrack(gradeOrTrack)
		: undefined
}

function isExactCatalogSchoolName(
	schools: ReadonlyArray<VietnamSchoolEntry> | undefined,
	value: string
): boolean {
	const trimmed = value.trim()
	if (trimmed.length === 0) {
		return false
	}
	const sourceCatalog = schools ?? VIETNAM_SCHOOL_CATALOG
	return sourceCatalog.some((entry) => entry.name === trimmed)
}

function filterVietnamSchoolsList(
	schools: ReadonlyArray<VietnamSchoolEntry> | undefined,
	effectiveSearchQuery: string,
	activeProvinceFilter: string | undefined,
	activeStageFilter: VietnamSchoolStage | undefined
): ReadonlyArray<VietnamSchoolEntry> {
	if (schools !== undefined) {
		const q = effectiveSearchQuery.trim().toLowerCase()
		return schools.filter((item) => {
			if (
				activeProvinceFilter !== undefined &&
				item.province !== activeProvinceFilter
			) {
				return false
			}
			if (
				activeStageFilter !== undefined &&
				!doesVietnamSchoolMatchStage(item, activeStageFilter)
			) {
				return false
			}
			if (q.length === 0) {
				return true
			}
			return (
				item.name.toLowerCase().includes(q) ||
				item.province.toLowerCase().includes(q) ||
				item.searchKey.includes(q)
			)
		})
	}
	const searchOptions: SchoolSearchFilterOptions = {}
	if (activeProvinceFilter !== undefined) {
		searchOptions.province = activeProvinceFilter
	}
	if (activeStageFilter !== undefined) {
		searchOptions.stage = activeStageFilter
	}
	return searchVietnamSchools(effectiveSearchQuery, searchOptions)
}

function computeComboboxPortalStyle(
	canPortal: boolean,
	activePopupPosition: ComboboxPopupPosition | null
): React.CSSProperties | undefined {
	if (!canPortal || activePopupPosition === null) {
		return undefined
	}
	const style: React.CSSProperties = {
		position: "fixed",
		left: `${activePopupPosition.left}px`,
		width: `${activePopupPosition.width}px`
	}
	if (activePopupPosition.top !== undefined) {
		style.top = `${activePopupPosition.top}px`
	}
	if (activePopupPosition.bottom !== undefined) {
		style.bottom = `${activePopupPosition.bottom}px`
	}
	return style
}

function clampHighlightedIndex(index: number, count: number): number {
	return count === 0 ? 0 : Math.min(Math.max(0, index), count - 1)
}

function SchoolProvinceSelect({
	selectedProvince,
	copy,
	portalContainer,
	onProvinceChange
}: {
	readonly selectedProvince: string
	readonly copy: SchoolComboboxCopy
	readonly portalContainer: PortalContainer
	readonly onProvinceChange: (nextProvince: string) => void
}) {
	const provinceSelectContent = (
		<Select.Positioner>
			<Select.Popup className="max-h-64 overflow-y-auto">
				<Select.List>
					<Select.Item value={ALL_PROVINCES_VALUE}>
						<Select.ItemText>{copy.allProvincesLabel}</Select.ItemText>
						<Select.ItemIndicator>✓</Select.ItemIndicator>
					</Select.Item>
					{VIETNAM_PROVINCES.map((prov) => (
						<Select.Item key={prov} value={prov}>
							<Select.ItemText>{prov}</Select.ItemText>
							<Select.ItemIndicator>✓</Select.ItemIndicator>
						</Select.Item>
					))}
				</Select.List>
			</Select.Popup>
		</Select.Positioner>
	)

	return (
		<Select.Root
			value={selectedProvince}
			onValueChange={(nextProv) => {
				if (nextProv !== null) {
					onProvinceChange(nextProv)
				}
			}}
		>
			<Select.Trigger
				data-slot="school-province-select"
				aria-label={copy.provinceAriaLabel}
				className="w-full min-w-0 truncate"
			>
				<Select.Value>
					{selectedProvince === ALL_PROVINCES_VALUE
						? copy.allProvincesLabel
						: selectedProvince}
				</Select.Value>
				<Select.Icon />
			</Select.Trigger>
			{portalContainer !== undefined ? (
				<Select.Portal container={portalContainer}>
					{provinceSelectContent}
				</Select.Portal>
			) : (
				<Select.Portal>{provinceSelectContent}</Select.Portal>
			)}
		</Select.Root>
	)
}

function SchoolComboboxOptionRow({
	listboxId,
	school,
	index,
	size,
	start,
	isSelected,
	isHighlighted,
	multiLevelBadge,
	onHighlight,
	onSelect
}: {
	readonly listboxId: string
	readonly school: VietnamSchoolEntry
	readonly index: number
	readonly size: number
	readonly start: number
	readonly isSelected: boolean
	readonly isHighlighted: boolean
	readonly multiLevelBadge: string
	readonly onHighlight: (index: number) => void
	readonly onSelect: (school: VietnamSchoolEntry) => void
}) {
	return (
		<button
			id={`${listboxId}-opt-${index}`}
			type="button"
			role="option"
			aria-selected={isSelected}
			data-slot="school-virtual-item"
			data-index={index}
			data-multi-level={school.isMultiLevel ? "true" : "false"}
			onMouseEnter={() => onHighlight(index)}
			onMouseDown={(e) => {
				e.preventDefault()
			}}
			onClick={() => onSelect(school)}
			style={{
				position: "absolute",
				top: 0,
				left: 0,
				width: "100%",
				height: `${size}px`,
				transform: `translateY(${start}px)`
			}}
			className={cn(
				"flex items-center justify-between gap-2 rounded-sm px-2.5 text-left text-xs transition-colors",
				isHighlighted || isSelected
					? "bg-accent font-semibold text-accent-foreground"
					: "text-foreground hover:bg-accent/60"
			)}
		>
			<span className="truncate">{school.name}</span>
			<div className="flex shrink-0 items-center gap-1">
				{school.isMultiLevel ? (
					<Badge
						variant="secondary"
						data-slot="school-multilevel-badge"
						className="text-[10px] font-normal"
					>
						{multiLevelBadge}
					</Badge>
				) : null}
				<Badge variant="outline" className="text-[10px] font-normal">
					{school.province}
				</Badge>
			</div>
		</button>
	)
}

function SchoolComboboxFilterBar({
	activeProvinceFilter,
	derivedStage,
	activeStageFilter,
	matchCount,
	copy,
	onToggleAllStages
}: {
	readonly activeProvinceFilter: string | undefined
	readonly derivedStage: VietnamSchoolStage | undefined
	readonly activeStageFilter: VietnamSchoolStage | undefined
	readonly matchCount: number
	readonly copy: SchoolComboboxCopy
	readonly onToggleAllStages: () => void
}) {
	return (
		<div
			data-slot="school-combobox-filter-bar"
			className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-2.5 py-1.5 text-[11px]"
		>
			<div className="flex flex-wrap items-center gap-1.5">
				{activeProvinceFilter !== undefined ? (
					<Badge variant="secondary" className="text-[10px]">
						{activeProvinceFilter}
					</Badge>
				) : null}
				{derivedStage !== undefined ? (
					<button
						type="button"
						data-slot="school-stage-filter-badge"
						onMouseDown={(e) => {
							e.preventDefault()
						}}
						onClick={onToggleAllStages}
						className="inline-flex items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-foreground hover:bg-accent"
					>
						<span>
							{activeStageFilter !== undefined
								? copy.stageFilterLabels[activeStageFilter]
								: copy.allStagesBadge}
						</span>
					</button>
				) : null}
			</div>
			<span
				data-slot="school-combobox-count"
				className="text-[10px] font-medium text-muted-foreground"
			>
				{copy.matchingCountFormat(matchCount)}
			</span>
		</div>
	)
}

function SchoolComboboxPopup({
	popupRef,
	scrollParentRef,
	listboxId,
	canPortal,
	activePopupPosition,
	portalStyle,
	activeProvinceFilter,
	derivedStage,
	activeStageFilter,
	filteredSchools,
	virtualItems,
	totalSize,
	value,
	safeHighlightedIndex,
	emptyText,
	copy,
	onToggleAllStages,
	onHighlight,
	onSelectSchool
}: {
	readonly popupRef: React.RefObject<HTMLDivElement | null>
	readonly scrollParentRef: React.RefObject<HTMLDivElement | null>
	readonly listboxId: string
	readonly canPortal: boolean
	readonly activePopupPosition: ComboboxPopupPosition | null
	readonly portalStyle: React.CSSProperties | undefined
	readonly activeProvinceFilter: string | undefined
	readonly derivedStage: VietnamSchoolStage | undefined
	readonly activeStageFilter: VietnamSchoolStage | undefined
	readonly filteredSchools: ReadonlyArray<VietnamSchoolEntry>
	readonly virtualItems: ReturnType<
		Virtualizer<HTMLDivElement, Element>["getVirtualItems"]
	>
	readonly totalSize: number
	readonly value: string
	readonly safeHighlightedIndex: number
	readonly emptyText?: string | undefined
	readonly copy: SchoolComboboxCopy
	readonly onToggleAllStages: () => void
	readonly onHighlight: (index: number) => void
	readonly onSelectSchool: (school: VietnamSchoolEntry) => void
}) {
	return (
		<div
			ref={popupRef}
			data-slot="school-combobox-popup"
			data-placement={activePopupPosition?.placement ?? "bottom"}
			style={portalStyle}
			className={cn(
				canPortal
					? "pointer-events-auto fixed z-[120]"
					: "absolute top-full left-0 z-[100] mt-1.5 w-full",
				activePopupPosition?.placement === "top" ? "origin-bottom" : "origin-top",
				"overflow-hidden rounded border-2 border-border bg-popover text-popover-foreground elevate transition-[transform,opacity] duration-150 ease-[var(--ease-out)] starting:-translate-y-0.5 starting:scale-[0.96] starting:opacity-0 motion-reduce:starting:translate-y-0 motion-reduce:starting:scale-100"
			)}
		>
			<SchoolComboboxFilterBar
				activeProvinceFilter={activeProvinceFilter}
				derivedStage={derivedStage}
				activeStageFilter={activeStageFilter}
				matchCount={filteredSchools.length}
				copy={copy}
				onToggleAllStages={onToggleAllStages}
			/>

			{filteredSchools.length === 0 ? (
				<div
					data-slot="school-combobox-empty"
					className="px-3 py-4 text-center text-xs text-muted-foreground"
				>
					{emptyText ?? copy.emptyText}
				</div>
			) : (
				<div
					id={listboxId}
					ref={scrollParentRef}
					role="listbox"
					data-slot="school-virtual-scroll"
					style={{
						maxHeight: `${VIEWPORT_HEIGHT_PX}px`,
						overflowY: "auto"
					}}
					className="w-full p-1"
				>
					<div
						data-slot="school-virtual-list"
						style={{
							height: `${totalSize}px`,
							width: "100%",
							position: "relative"
						}}
					>
						{virtualItems.map((virtualRow) => {
							const school = filteredSchools[virtualRow.index]
							if (school === undefined) {
								return null
							}
							return (
								<SchoolComboboxOptionRow
									key={school.id}
									listboxId={listboxId}
									school={school}
									index={virtualRow.index}
									size={virtualRow.size}
									start={virtualRow.start}
									isSelected={school.name === value}
									isHighlighted={virtualRow.index === safeHighlightedIndex}
									multiLevelBadge={copy.multiLevelBadge}
									onHighlight={onHighlight}
									onSelect={onSelectSchool}
								/>
							)
						})}
					</div>
				</div>
			)}
		</div>
	)
}

function SchoolComboboxInputGroup({
	id,
	listboxId,
	isOpen,
	filteredCount,
	safeHighlightedIndex,
	inputDataSlot,
	value,
	placeholder,
	onFocus,
	onInputChange,
	onKeyDown,
	onToggleOpen
}: {
	readonly id?: string | undefined
	readonly listboxId: string
	readonly isOpen: boolean
	readonly filteredCount: number
	readonly safeHighlightedIndex: number
	readonly inputDataSlot: string
	readonly value: string
	readonly placeholder?: string | undefined
	readonly onFocus: () => void
	readonly onInputChange: (nextValue: string) => void
	readonly onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
	readonly onToggleOpen: () => void
}) {
	const hasActiveOptions = isOpen && filteredCount > 0
	return (
		<InputGroup className="w-full min-w-0">
			<InputGroup.Input
				id={id}
				type="text"
				role="combobox"
				aria-expanded={isOpen}
				aria-autocomplete="list"
				aria-controls={hasActiveOptions ? listboxId : undefined}
				aria-activedescendant={
					hasActiveOptions ? `${listboxId}-opt-${safeHighlightedIndex}` : undefined
				}
				data-slot={inputDataSlot}
				value={value}
				placeholder={placeholder}
				onFocus={onFocus}
				onChange={(e) => onInputChange(e.currentTarget.value)}
				onKeyDown={onKeyDown}
			/>
			<InputGroup.Button
				type="button"
				data-slot="school-combobox-trigger"
				aria-label="Toggle school list"
				onClick={onToggleOpen}
				className="px-2.5 text-muted-foreground hover:text-foreground"
			>
				<svg
					viewBox="0 0 256 256"
					fill="currentColor"
					className={cn(
						"size-3.5 shrink-0 transition-transform duration-150 ease-out",
						isOpen && "rotate-180"
					)}
					aria-hidden="true"
				>
					<path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z" />
				</svg>
			</InputGroup.Button>
		</InputGroup>
	)
}

export function VirtualizedSchoolCombobox({
	id,
	value,
	onValueChange,
	placeholder,
	emptyText,
	gradeOrTrack,
	stageFilter,
	defaultProvince,
	locale = "vi",
	schools,
	defaultOpen = false,
	inputDataSlot = "profile-school-input",
	className
}: VirtualizedSchoolComboboxProps) {
	const copy = SCHOOL_COMBOBOX_COPY[locale]
	const [isOpen, setIsOpen] = React.useState(defaultOpen)
	const [highlightedIndex, setHighlightedIndex] = React.useState(0)
	const [isTypingQuery, setIsTypingQuery] = React.useState(false)
	const [selectedProvince, setSelectedProvince] = React.useState<string>(() =>
		resolveInitialProvince(defaultProvince, value)
	)
	const [showAllStagesOverride, setShowAllStagesOverride] =
		React.useState(false)
	const [popupPosition, setPopupPosition] =
		React.useState<ComboboxPopupPosition | null>(null)

	const portalContainer = usePortalContainer()
	const containerRef = React.useRef<HTMLDivElement>(null)
	const popupRef = React.useRef<HTMLDivElement>(null)
	const scrollParentRef = React.useRef<HTMLDivElement>(null)
	const listboxId = React.useId()

	const derivedStage = deriveSchoolStageFilter(stageFilter, gradeOrTrack)
	const activeStageFilter = showAllStagesOverride ? undefined : derivedStage
	const activeProvinceFilter =
		selectedProvince === ALL_PROVINCES_VALUE ? undefined : selectedProvince

	const isExactCatalogSchool = React.useMemo(
		() => isExactCatalogSchoolName(schools, value),
		[schools, value]
	)
	const effectiveSearchQuery =
		isExactCatalogSchool && !isTypingQuery ? "" : value

	const filteredSchools = React.useMemo(
		() =>
			filterVietnamSchoolsList(
				schools,
				effectiveSearchQuery,
				activeProvinceFilter,
				activeStageFilter
			),
		[schools, effectiveSearchQuery, activeProvinceFilter, activeStageFilter]
	)

	const rowVirtualizer = useVirtualizer({
		count: filteredSchools.length,
		getScrollElement: () => scrollParentRef.current,
		estimateSize: () => ROW_HEIGHT_PX,
		overscan: 5,
		initialRect: { width: 320, height: VIEWPORT_HEIGHT_PX },
		observeElementRect: observeComboboxScrollRect
	})

	const updatePopupPosition = React.useCallback(() => {
		setPopupPosition(computeComboboxPopupPosition(containerRef.current))
	}, [])

	useIsomorphicLayoutEffect(() => {
		if (!isOpen || globalThis.window === undefined) {
			return
		}
		updatePopupPosition()
		globalThis.window.addEventListener("resize", updatePopupPosition)
		globalThis.window.addEventListener("scroll", updatePopupPosition, true)
		return () => {
			globalThis.window.removeEventListener("resize", updatePopupPosition)
			globalThis.window.removeEventListener("scroll", updatePopupPosition, true)
		}
	}, [isOpen, updatePopupPosition])

	React.useEffect(() => {
		if (!isOpen || globalThis.document === undefined) {
			return
		}
		const handlePointerDownOutside = (event: MouseEvent) => {
			const target = event.target
			if (!(target instanceof Node)) {
				return
			}
			const insideContainer = containerRef.current?.contains(target) ?? false
			const insidePopup = popupRef.current?.contains(target) ?? false
			if (!insideContainer && !insidePopup) {
				setIsOpen(false)
				setIsTypingQuery(false)
			}
		}
		globalThis.document.addEventListener("mousedown", handlePointerDownOutside)
		return () => {
			globalThis.document.removeEventListener(
				"mousedown",
				handlePointerDownOutside
			)
		}
	}, [isOpen])

	const handleSelectSchool = (school: VietnamSchoolEntry) => {
		onValueChange(school.name)
		setSelectedProvince(school.province)
		setIsTypingQuery(false)
		setIsOpen(false)
	}

	const safeHighlightedIndex = clampHighlightedIndex(
		highlightedIndex,
		filteredSchools.length
	)

	const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "ArrowDown") {
			e.preventDefault()
			if (!isOpen) {
				setIsOpen(true)
				return
			}
			if (filteredSchools.length === 0) {
				return
			}
			const nextIdx = Math.min(filteredSchools.length - 1, safeHighlightedIndex + 1)
			setHighlightedIndex(nextIdx)
			rowVirtualizer.scrollToIndex(nextIdx, { align: "auto" })
		} else if (e.key === "ArrowUp") {
			e.preventDefault()
			if (filteredSchools.length === 0) {
				return
			}
			const prevIdx = Math.max(0, safeHighlightedIndex - 1)
			setHighlightedIndex(prevIdx)
			rowVirtualizer.scrollToIndex(prevIdx, { align: "auto" })
		} else if (e.key === "Enter" && isOpen) {
			const candidate = filteredSchools[safeHighlightedIndex]
			if (candidate !== undefined) {
				e.preventDefault()
				handleSelectSchool(candidate)
			}
		} else if (e.key === "Escape" && isOpen) {
			e.preventDefault()
			e.stopPropagation()
			setIsOpen(false)
			setIsTypingQuery(false)
		}
	}

	const canPortal = globalThis.document !== undefined
	const activePopupPosition = canPortal
		? (popupPosition ?? computeComboboxPopupPosition(containerRef.current))
		: null
	const portalStyle = computeComboboxPortalStyle(canPortal, activePopupPosition)

	const popupNode = isOpen ? (
		<SchoolComboboxPopup
			popupRef={popupRef}
			scrollParentRef={scrollParentRef}
			listboxId={listboxId}
			canPortal={canPortal}
			activePopupPosition={activePopupPosition}
			portalStyle={portalStyle}
			activeProvinceFilter={activeProvinceFilter}
			derivedStage={derivedStage}
			activeStageFilter={activeStageFilter}
			filteredSchools={filteredSchools}
			virtualItems={rowVirtualizer.getVirtualItems()}
			totalSize={rowVirtualizer.getTotalSize()}
			value={value}
			safeHighlightedIndex={safeHighlightedIndex}
			emptyText={emptyText}
			copy={copy}
			onToggleAllStages={() => {
				setShowAllStagesOverride((prev) => !prev)
				setHighlightedIndex(0)
			}}
			onHighlight={setHighlightedIndex}
			onSelectSchool={handleSelectSchool}
		/>
	) : null

	return (
		<div
			ref={containerRef}
			data-slot="school-combobox"
			data-open={isOpen ? "true" : "false"}
			data-province-filter={activeProvinceFilter ?? "all"}
			data-stage-filter={activeStageFilter ?? "all"}
			data-total-schools={filteredSchools.length}
			className={cn("relative w-full", className)}
		>
			<div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
				<SchoolProvinceSelect
					selectedProvince={selectedProvince}
					copy={copy}
					portalContainer={portalContainer}
					onProvinceChange={(nextProv) => {
						setSelectedProvince(nextProv)
						setHighlightedIndex(0)
						setIsTypingQuery(false)
						setIsOpen(true)
					}}
				/>

				<SchoolComboboxInputGroup
					id={id}
					listboxId={listboxId}
					isOpen={isOpen}
					filteredCount={filteredSchools.length}
					safeHighlightedIndex={safeHighlightedIndex}
					inputDataSlot={inputDataSlot}
					value={value}
					placeholder={placeholder}
					onFocus={() => setIsOpen(true)}
					onInputChange={(nextVal) => {
						onValueChange(nextVal)
						setIsTypingQuery(true)
						setHighlightedIndex(0)
						setIsOpen(true)
					}}
					onKeyDown={handleInputKeyDown}
					onToggleOpen={() => {
						setHighlightedIndex(0)
						setIsOpen((prev) => !prev)
					}}
				/>
			</div>

			{popupNode !== null
				? canPortal
					? createPortal(popupNode, resolvePortalContainer(portalContainer))
					: popupNode
				: null}
		</div>
	)
}
