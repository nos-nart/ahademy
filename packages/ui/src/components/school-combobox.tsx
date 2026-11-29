"use client"

import {
	deriveSchoolStageFromGradeTrack,
	doesVietnamSchoolMatchStage,
	inferVietnamProvinceFromSchoolName,
	searchVietnamSchools,
	VIETNAM_PROVINCES,
	VIETNAM_SCHOOL_CATALOG,
	type StudentGradeTrack,
	type VietnamSchoolEntry,
	type VietnamSchoolStage
} from "@ahademy/domain"
import {
	type Rect,
	useVirtualizer,
	type Virtualizer
} from "@tanstack/react-virtual"
import * as React from "react"
import { createPortal } from "react-dom"
import { type PortalContainer, usePortalContainer } from "../lib/portal-provider"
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

function resolvePortalHost(portalContainer: PortalContainer): HTMLElement {
	if (portalContainer === undefined || portalContainer === null) {
		return document.body
	}
	if ("current" in portalContainer) {
		return portalContainer.current ?? document.body
	}
	return portalContainer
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
	const [selectedProvince, setSelectedProvince] = React.useState<string>(() => {
		if (defaultProvince !== undefined && defaultProvince.trim().length > 0) {
			return defaultProvince.trim()
		}
		return inferVietnamProvinceFromSchoolName(value) ?? ALL_PROVINCES_VALUE
	})
	const [showAllStagesOverride, setShowAllStagesOverride] =
		React.useState(false)
	const [popupPosition, setPopupPosition] =
		React.useState<ComboboxPopupPosition | null>(null)

	const portalContainer = usePortalContainer()
	const containerRef = React.useRef<HTMLDivElement>(null)
	const popupRef = React.useRef<HTMLDivElement>(null)
	const scrollParentRef = React.useRef<HTMLDivElement>(null)
	const listboxId = React.useId()

	const derivedStage: VietnamSchoolStage | undefined =
		stageFilter ??
		(gradeOrTrack !== undefined
			? deriveSchoolStageFromGradeTrack(gradeOrTrack)
			: undefined)

	const activeStageFilter: VietnamSchoolStage | undefined =
		showAllStagesOverride ? undefined : derivedStage

	const activeProvinceFilter: string | undefined =
		selectedProvince === ALL_PROVINCES_VALUE ? undefined : selectedProvince

	const isExactCatalogSchool = React.useMemo(() => {
		const trimmed = value.trim()
		if (trimmed.length === 0) {
			return false
		}
		const sourceCatalog = schools ?? VIETNAM_SCHOOL_CATALOG
		return sourceCatalog.some((entry) => entry.name === trimmed)
	}, [schools, value])

	const effectiveSearchQuery =
		isExactCatalogSchool && !isTypingQuery ? "" : value

	const filteredSchools = React.useMemo(() => {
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
	}, [schools, effectiveSearchQuery, activeProvinceFilter, activeStageFilter])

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
			const insideContainer =
				containerRef.current !== null && containerRef.current.contains(target)
			const insidePopup =
				popupRef.current !== null && popupRef.current.contains(target)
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

	const virtualItems = rowVirtualizer.getVirtualItems()
	const canPortal = globalThis.document !== undefined
	const activePopupPosition = canPortal
		? (popupPosition ?? computeComboboxPopupPosition(containerRef.current))
		: null

	let portalStyle: React.CSSProperties | undefined
	if (canPortal && activePopupPosition !== null) {
		portalStyle = {
			position: "fixed",
			left: `${activePopupPosition.left}px`,
			width: `${activePopupPosition.width}px`
		}
		if (activePopupPosition.top !== undefined) {
			portalStyle.top = `${activePopupPosition.top}px`
		}
		if (activePopupPosition.bottom !== undefined) {
			portalStyle.bottom = `${activePopupPosition.bottom}px`
		}
	}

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

	const popupNode = isOpen ? (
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
							onClick={() => {
								setShowAllStagesOverride((prev) => !prev)
								setHighlightedIndex(0)
							}}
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
					{copy.matchingCountFormat(filteredSchools.length)}
				</span>
			</div>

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
							height: `${rowVirtualizer.getTotalSize()}px`,
							width: "100%",
							position: "relative"
						}}
					>
						{virtualItems.map((virtualRow) => {
							const school = filteredSchools[virtualRow.index]
							if (school === undefined) {
								return null
							}
							const isSelected = school.name === value
							const clampedHighlight = Math.min(
								Math.max(0, highlightedIndex),
								Math.max(0, filteredSchools.length - 1)
							)
							const isHighlighted = virtualRow.index === clampedHighlight
							return (
								<button
									key={school.id}
									id={`${listboxId}-opt-${virtualRow.index}`}
									type="button"
									role="option"
									aria-selected={isSelected}
									data-slot="school-virtual-item"
									data-index={virtualRow.index}
									data-multi-level={school.isMultiLevel ? "true" : "false"}
									onMouseEnter={() => setHighlightedIndex(virtualRow.index)}
									onMouseDown={(e) => {
										e.preventDefault()
									}}
									onClick={() => {
										handleSelectSchool(school)
									}}
									style={{
										position: "absolute",
										top: 0,
										left: 0,
										width: "100%",
										height: `${virtualRow.size}px`,
										transform: `translateY(${virtualRow.start}px)`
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
												{copy.multiLevelBadge}
											</Badge>
										) : null}
										<Badge
											variant="outline"
											className="text-[10px] font-normal"
										>
											{school.province}
										</Badge>
									</div>
								</button>
							)
						})}
					</div>
				</div>
			)}
		</div>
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
				<Select.Root
					value={selectedProvince}
					onValueChange={(nextProv) => {
						if (nextProv !== null) {
							setSelectedProvince(nextProv)
							setHighlightedIndex(0)
							setIsTypingQuery(false)
							setIsOpen(true)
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

				<InputGroup className="w-full min-w-0">
					<InputGroup.Input
						id={id}
						type="text"
						role="combobox"
						aria-expanded={isOpen}
						aria-autocomplete="list"
						aria-controls={isOpen ? listboxId : undefined}
						aria-activedescendant={(() => {
							if (!isOpen || filteredSchools.length === 0) {
								return undefined
							}
							const safeIdx = Math.min(
								Math.max(0, highlightedIndex),
								filteredSchools.length - 1
							)
							return `${listboxId}-opt-${safeIdx}`
						})()}
						data-slot={inputDataSlot}
						value={value}
						placeholder={placeholder}
						onFocus={() => setIsOpen(true)}
						onChange={(e) => {
							const nextVal = e.currentTarget.value
							onValueChange(nextVal)
							setIsTypingQuery(true)
							setHighlightedIndex(0)
							setIsOpen(true)
						}}
						onKeyDown={(e) => {
							const safeHighlightedIndex =
								filteredSchools.length === 0
									? 0
									: Math.min(
											Math.max(0, highlightedIndex),
											filteredSchools.length - 1
										)
							if (e.key === "ArrowDown") {
								e.preventDefault()
								if (!isOpen) {
									setIsOpen(true)
									return
								}
								if (filteredSchools.length === 0) {
									return
								}
								const nextIdx = Math.min(
									filteredSchools.length - 1,
									safeHighlightedIndex + 1
								)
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
						}}
					/>
					<InputGroup.Button
						type="button"
						data-slot="school-combobox-trigger"
						aria-label="Toggle school list"
						onClick={() => {
							setHighlightedIndex(0)
							setIsOpen((prev) => !prev)
						}}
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
			</div>

			{popupNode !== null
				? canPortal
					? createPortal(popupNode, resolvePortalHost(portalContainer))
					: popupNode
				: null}
		</div>
	)
}
