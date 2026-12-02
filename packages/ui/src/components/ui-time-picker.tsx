"use client"

import {
	createTimeInputController,
	type TimeInputController,
	type TimeInputOptions,
	type TimeInputSegmentData,
	timeInput
} from "@ui-sdk/core/time-input"
import { Check, Clock } from "lucide-react"
import * as React from "react"
import { type PortalContainer, usePortalContainer } from "../lib/portal-provider"
import { cn } from "../lib/utils"
import { Popover } from "./popover"
import {
	mergeUiSdkPartProps,
	type UiSdkPrimitiveHandle,
	useIsomorphicLayoutEffect,
	useMergedUiSdkRef,
	useUiSdkPart,
	useUiSdkPrimitive
} from "./ui-sdk-primitive"

const MINUTES_PER_DAY = 24 * 60
const MAX_CLOCK_MINUTE = MINUTES_PER_DAY - 1
const TIME_VALUE_PATTERN = /^(\d{2}):(\d{2})(?::\d{2})?$/

type TimeInputHandle = UiSdkPrimitiveHandle<
	TimeInputOptions,
	ReturnType<typeof timeInput>["types"]["state"],
	ReturnType<typeof timeInput>["types"]["api"],
	ReturnType<typeof timeInput>["types"]["slots"]
>

export interface GenerateTimePickerOptionsInput {
	readonly step?: number | undefined
	readonly min?: string | undefined
	readonly max?: string | undefined
	readonly includeMax?: boolean | undefined
	readonly includeValue?: string | null | undefined
}

export function parseTimeStringToMinutes(
	value: string | null | undefined
): number | null {
	if (value === null || value === undefined) {
		return null
	}
	const match = TIME_VALUE_PATTERN.exec(value.trim())
	if (match === null) {
		return null
	}
	const hour = Number(match[1])
	const minute = Number(match[2])
	if (
		!Number.isInteger(hour) ||
		!Number.isInteger(minute) ||
		hour < 0 ||
		hour > 23 ||
		minute < 0 ||
		minute > 59
	) {
		return null
	}
	return hour * 60 + minute
}

export function formatMinutesToTimeString(minutes: number): string {
	const clamped = Math.max(0, Math.min(MAX_CLOCK_MINUTE, Math.floor(minutes)))
	const hour = Math.floor(clamped / 60)
	const minute = clamped % 60
	return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
}

function normalizeStepMinutes(step: number | undefined): number {
	if (step === undefined || !Number.isFinite(step) || step <= 0) {
		return 15
	}
	return Math.min(720, Math.max(1, Math.floor(step)))
}

export interface TimeBoundsInput {
	readonly min?: string | undefined
	readonly max?: string | undefined
	readonly includeMax?: boolean | undefined
}

function resolveClampedBounds(bounds?: TimeBoundsInput | undefined): {
	readonly lo: number
	readonly hi: number
} {
	const minMinutes = parseTimeStringToMinutes(bounds?.min) ?? 0
	const maxMinutes = parseTimeStringToMinutes(bounds?.max) ?? MAX_CLOCK_MINUTE
	return {
		lo: Math.max(0, Math.min(minMinutes, maxMinutes)),
		hi: Math.min(MAX_CLOCK_MINUTE, Math.max(minMinutes, maxMinutes))
	}
}

export function snapTimeStringToStep(
	value: string,
	step: number,
	bounds?: TimeBoundsInput | undefined
): string {
	const parsed = parseTimeStringToMinutes(value)
	if (parsed === null) {
		return value
	}
	const safeStep = normalizeStepMinutes(step)
	const { lo, hi } = resolveClampedBounds(bounds)
	if (
		(hi === MAX_CLOCK_MINUTE && parsed >= MAX_CLOCK_MINUTE) ||
		(bounds?.includeMax === true && parsed >= hi)
	) {
		return formatMinutesToTimeString(hi)
	}
	const firstSteppedMinute = Math.ceil(lo / safeStep) * safeStep
	const lastSteppedMinute = Math.floor(hi / safeStep) * safeStep
	const snapped = Math.round(parsed / safeStep) * safeStep
	if (
		bounds?.includeMax === true &&
		hi > lastSteppedMinute &&
		parsed >= lastSteppedMinute
	) {
		const target =
			firstSteppedMinute <= lastSteppedMinute &&
			parsed - lastSteppedMinute < hi - parsed
				? lastSteppedMinute
				: hi
		return formatMinutesToTimeString(target)
	}
	const clamped =
		firstSteppedMinute <= lastSteppedMinute
			? Math.max(firstSteppedMinute, Math.min(lastSteppedMinute, snapped))
			: Math.max(lo, Math.min(hi, parsed))
	return formatMinutesToTimeString(clamped)
}

export function generateTimePickerOptions(
	input: GenerateTimePickerOptionsInput = {}
): ReadonlyArray<string> {
	const safeStep = normalizeStepMinutes(input.step)
	const minMinutes = parseTimeStringToMinutes(input.min) ?? 0
	const maxMinutes = parseTimeStringToMinutes(input.max) ?? MAX_CLOCK_MINUTE
	if (minMinutes > maxMinutes) {
		return []
	}

	const options: Array<string> = []
	const firstMinute = Math.ceil(minMinutes / safeStep) * safeStep
	for (let minute = firstMinute; minute <= maxMinutes; minute += safeStep) {
		options.push(formatMinutesToTimeString(minute))
	}

	if (input.includeMax === true) {
		const maxFormatted = formatMinutesToTimeString(maxMinutes)
		if (!options.includes(maxFormatted)) {
			options.push(maxFormatted)
		}
	}

	const includeMinutes = parseTimeStringToMinutes(input.includeValue)
	if (
		includeMinutes !== null &&
		includeMinutes >= minMinutes &&
		includeMinutes <= maxMinutes
	) {
		const normalized = formatMinutesToTimeString(includeMinutes)
		if (!options.includes(normalized)) {
			const insertIndex = options.findIndex((item) => item > normalized)
			if (insertIndex === -1) {
				options.push(normalized)
			} else {
				options.splice(insertIndex, 0, normalized)
			}
		}
	}

	return options
}

export function stepTimeByMinutes(
	currentValue: string | null,
	direction: 1 | -1,
	step: number,
	bounds?: TimeBoundsInput | undefined
): string {
	const safeStep = normalizeStepMinutes(step)
	const { lo, hi } = resolveClampedBounds(bounds)
	const parsed = parseTimeStringToMinutes(currentValue)
	const baseTotal = parsed !== null ? parsed : lo

	const firstGrid = Math.ceil(lo / safeStep) * safeStep
	const lastGrid = Math.floor(hi / safeStep) * safeStep
	const effectiveMaxGrid = bounds?.includeMax === true ? hi : lastGrid

	const remainder = ((baseTotal % safeStep) + safeStep) % safeStep
	const nextTotal =
		direction === 1
			? remainder === 0
				? baseTotal + safeStep
				: baseTotal + (safeStep - remainder)
			: remainder === 0
				? baseTotal - safeStep
				: baseTotal - remainder

	const clamped =
		firstGrid <= effectiveMaxGrid
			? Math.max(firstGrid, Math.min(effectiveMaxGrid, nextTotal))
			: Math.max(lo, Math.min(hi, nextTotal))

	return formatMinutesToTimeString(clamped)
}

function noopChange(): void {}

interface TimeInputSegmentItemProps {
	readonly handle: TimeInputHandle
	readonly segment: TimeInputSegmentData
	readonly step: number
	readonly snapToStep: boolean
	readonly min?: string | undefined
	readonly max?: string | undefined
	readonly includeMax?: boolean | undefined
	readonly onOpenQuickPick: () => void
}

function TimeInputSegmentItem({
	handle,
	segment,
	step,
	snapToStep,
	min,
	max,
	includeMax,
	onOpenQuickPick
}: TimeInputSegmentItemProps) {
	// Key each segment part by segment.key so hour, literal, and minute do not collide in @ui-sdk/core's part map.
	const segmentPart = useUiSdkPart(handle, "segment", {
		id: segment.key,
		segment
	})

	if (!segmentPart.state.editable) {
		return (
			<span
				{...mergeUiSdkPartProps(segmentPart.props, {
					className:
						"select-none font-mono text-sm font-medium text-muted-foreground"
				})}
			>
				{segmentPart.state.text}
			</span>
		)
	}

	const { onChange: _ignoredOnChange, ...restSegmentProps } = segmentPart.props

	const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
		if (
			event.altKey &&
			event.key === "ArrowDown" &&
			!segmentPart.state.disabled &&
			!segmentPart.state.readOnly
		) {
			event.preventDefault()
			onOpenQuickPick()
			return
		}
		if (
			segmentPart.state.type === "minute" &&
			!event.altKey &&
			!event.ctrlKey &&
			!event.metaKey &&
			!segmentPart.state.disabled &&
			!segmentPart.state.readOnly &&
			(event.key === "ArrowUp" || event.key === "ArrowDown")
		) {
			event.preventDefault()
			const direction = event.key === "ArrowUp" ? 1 : -1
			const effectiveStep = snapToStep ? step : 1
			const nextTime = stepTimeByMinutes(
				handle.api.getValue(),
				direction,
				effectiveStep,
				{ min, max, includeMax }
			)
			handle.api.setValue(nextTime, {
				reason: "step-key",
				event: event.nativeEvent
			})
		}
	}

	return (
		<input
			{...mergeUiSdkPartProps(restSegmentProps, {
				onKeyDown: handleKeyDown,
				onChange: noopChange,
				className: cn(
					"h-6 rounded-sm border-0 bg-transparent p-0 text-center font-mono text-sm font-medium tabular-nums text-foreground caret-transparent outline-none",
					"placeholder:text-muted-foreground selection:bg-transparent",
					"focus:bg-primary focus:text-primary-foreground",
					segmentPart.state.type === "dayPeriod" ? "w-[3.2ch]" : "w-[2.2ch]"
				)
			})}
		/>
	)
}

interface TimeInputHiddenSlotProps {
	readonly handle: TimeInputHandle
}

function TimeInputHiddenSlot({ handle }: TimeInputHiddenSlotProps) {
	const hiddenPart = useUiSdkPart(handle, "hidden-input")
	const { onChange: _ignoredOnChange, ...restHiddenProps } = hiddenPart.props
	return <input {...mergeUiSdkPartProps(restHiddenProps, { readOnly: true })} />
}

interface TimePickerRootAriaProps {
	"aria-label"?: string | undefined
	"aria-labelledby"?: string | undefined
	"aria-invalid"?: "true" | undefined
}

export interface TimePickerProps {
	readonly value?: string | null | undefined
	readonly defaultValue?: string | null | undefined
	readonly onValueChange?: ((value: string | null) => void) | undefined
	readonly min?: string | undefined
	readonly max?: string | undefined
	readonly includeMax?: boolean | undefined
	readonly step?: number | undefined
	readonly snapToStep?: boolean | undefined
	readonly hourCycle?: 12 | 24 | undefined
	readonly locale?: string | undefined
	readonly disabled?: boolean | undefined
	readonly readOnly?: boolean | undefined
	readonly required?: boolean | undefined
	readonly hasError?: boolean | undefined
	readonly name?: string | undefined
	readonly form?: string | undefined
	readonly id?: string | undefined
	readonly ariaLabel?: string | undefined
	readonly ariaLabelledBy?: string | undefined
	readonly quickPickLabel?: string | undefined
	readonly quickPickEmptyLabel?: string | undefined
	readonly showQuickPick?: boolean | undefined
	readonly formatOptionMeta?: ((time: string) => string | undefined) | undefined
	readonly controller?: TimeInputController | undefined
	readonly dataSlot?: string | undefined
	readonly className?: string | undefined
}

function buildTimeInputOptions(
	props: TimePickerProps,
	onValueChange: (nextValue: string | null) => void
): TimeInputOptions & { id?: string | undefined } {
	const options: TimeInputOptions & { id?: string | undefined } = {
		granularity: "minute",
		hourCycle: props.hourCycle ?? 24,
		disabled: props.disabled ?? false,
		readOnly: props.readOnly ?? false,
		required: props.required ?? false,
		onValueChange
	}
	if (props.value !== undefined) {
		options.value = props.value
	}
	if (props.defaultValue !== undefined) {
		options.defaultValue = props.defaultValue
	}
	if (props.min !== undefined) {
		options.min = props.min
	}
	if (props.max !== undefined) {
		options.max = props.max
	}
	if (props.locale !== undefined) {
		options.locale = props.locale
	}
	if (props.name !== undefined) {
		options.name = props.name
	}
	if (props.form !== undefined) {
		options.form = props.form
	}
	if (props.controller !== undefined) {
		options.controller = props.controller
	}
	if (props.id !== undefined) {
		options.id = props.id
	}
	return options
}

function findScrollTargetTimeOption(
	quickPickOptions: ReadonlyArray<string>,
	currentValue: string | null
): string | undefined {
	if (quickPickOptions.length === 0) {
		return undefined
	}
	if (currentValue !== null && quickPickOptions.includes(currentValue)) {
		return currentValue
	}
	const currentMinutes = parseTimeStringToMinutes(currentValue)
	if (currentMinutes === null) {
		return quickPickOptions[0]
	}
	let closest = quickPickOptions[0]
	let bestDistance = Number.POSITIVE_INFINITY
	for (const option of quickPickOptions) {
		const optionMinutes = parseTimeStringToMinutes(option)
		if (optionMinutes === null) {
			continue
		}
		const distance = Math.abs(optionMinutes - currentMinutes)
		if (distance < bestDistance) {
			bestDistance = distance
			closest = option
		}
	}
	return closest
}

function resolveQuickPickNavigationIndex(
	key: string,
	index: number,
	total: number
): number | null {
	if (total === 0) {
		return null
	}
	if (key === "ArrowDown") {
		return (index + 1) % total
	}
	if (key === "ArrowUp") {
		return (index - 1 + total) % total
	}
	if (key === "Home") {
		return 0
	}
	if (key === "End") {
		return total - 1
	}
	return null
}

function buildTimePickerRootAriaProps(
	ariaLabel: string | undefined,
	ariaLabelledBy: string | undefined,
	isInvalid: boolean
): TimePickerRootAriaProps {
	const rootAriaProps: TimePickerRootAriaProps = {}
	if (ariaLabel !== undefined) {
		rootAriaProps["aria-label"] = ariaLabel
	}
	if (ariaLabelledBy !== undefined) {
		rootAriaProps["aria-labelledby"] = ariaLabelledBy
	}
	if (isInvalid) {
		rootAriaProps["aria-invalid"] = "true"
	}
	return rootAriaProps
}

function buildTimePickerPortalProps(
	portalContainer: PortalContainer
): React.ComponentProps<typeof Popover.Portal> {
	return portalContainer !== undefined ? { container: portalContainer } : {}
}

function TimePickerTriggerButton({
	isInteractive,
	rootSlot,
	label
}: {
	readonly isInteractive: boolean
	readonly rootSlot: string
	readonly label: string
}) {
	return (
		<Popover.Trigger
			render={
				<button
					type="button"
					disabled={!isInteractive}
					data-slot={`${rootSlot}-trigger`}
					aria-label={label}
					className={cn(
						"inline-flex h-full shrink-0 cursor-pointer items-center justify-center rounded-r px-2.5 text-muted-foreground transition-colors",
						"hover:text-foreground focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						"disabled:pointer-events-none disabled:opacity-50",
						"data-open:text-foreground"
					)}
				/>
			}
		>
			<Clock className="size-4" aria-hidden="true" />
		</Popover.Trigger>
	)
}

function TimePickerQuickPickOption({
	option,
	index,
	isSelected,
	meta,
	rootSlot,
	onRegisterRef,
	onSelect,
	onKeyDown
}: {
	readonly option: string
	readonly index: number
	readonly isSelected: boolean
	readonly meta: string | undefined
	readonly rootSlot: string
	readonly onRegisterRef: (option: string, node: HTMLButtonElement | null) => void
	readonly onSelect: (option: string, event: React.MouseEvent<HTMLButtonElement>) => void
	readonly onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => void
}) {
	const buttonRef = React.useCallback(
		(node: HTMLButtonElement | null) => {
			onRegisterRef(option, node)
		},
		[option, onRegisterRef]
	)

	return (
		<button
			ref={buttonRef}
			type="button"
			role="option"
			aria-selected={isSelected}
			data-slot={`${rootSlot}-option`}
			data-value={option}
			onClick={(event) => onSelect(option, event)}
			onKeyDown={(event) => onKeyDown(event, index)}
			className={cn(
				"flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm transition-colors",
				"hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none",
				isSelected
					? "bg-primary/15 font-semibold text-foreground"
					: "font-medium text-foreground"
			)}
		>
			<span className="flex items-center gap-2 font-mono tabular-nums">
				<Check
					className={cn(
						"size-3.5 shrink-0 text-primary",
						isSelected ? "opacity-100" : "opacity-0"
					)}
					aria-hidden="true"
				/>
				<span>{option}</span>
			</span>
			{meta !== undefined ? (
				<span className="text-xs font-normal tabular-nums text-muted-foreground">
					{meta}
				</span>
			) : null}
		</button>
	)
}

function TimePickerQuickPickPopover({
	portalProps,
	anchorRef,
	rootSlot,
	quickPickOptions,
	quickPickEmptyLabel,
	resolvedQuickPickLabel,
	currentValue,
	formatOptionMeta,
	onRegisterOptionRef,
	onSelectOption,
	onOptionKeyDown
}: {
	readonly portalProps: React.ComponentProps<typeof Popover.Portal>
	readonly anchorRef: React.RefObject<HTMLDivElement | null>
	readonly rootSlot: string
	readonly quickPickOptions: ReadonlyArray<string>
	readonly quickPickEmptyLabel: string
	readonly resolvedQuickPickLabel: string
	readonly currentValue: string | null
	readonly formatOptionMeta?: ((time: string) => string | undefined) | undefined
	readonly onRegisterOptionRef: (option: string, node: HTMLButtonElement | null) => void
	readonly onSelectOption: (
		option: string,
		event: React.MouseEvent<HTMLButtonElement>
	) => void
	readonly onOptionKeyDown: (
		event: React.KeyboardEvent<HTMLButtonElement>,
		index: number
	) => void
}) {
	return (
		<Popover.Portal {...portalProps}>
			<Popover.Positioner
				anchor={anchorRef}
				align="start"
				sideOffset={6}
				collisionPadding={12}
				className="z-[60]"
			>
				<Popover.Popup
					data-slot={`${rootSlot}-popover`}
					className="w-[var(--anchor-width)] min-w-44 max-h-60 overflow-y-auto rounded border-2 border-border bg-popover p-1 text-popover-foreground elevate"
				>
					{quickPickOptions.length === 0 ? (
						<p className="px-2.5 py-2 text-xs text-muted-foreground">
							{quickPickEmptyLabel}
						</p>
					) : (
						<div
							role="listbox"
							aria-label={resolvedQuickPickLabel}
							className="flex flex-col gap-0.5"
						>
							{quickPickOptions.map((option, index) => (
								<TimePickerQuickPickOption
									key={option}
									option={option}
									index={index}
									isSelected={currentValue === option}
									meta={formatOptionMeta?.(option)}
									rootSlot={rootSlot}
									onRegisterRef={onRegisterOptionRef}
									onSelect={onSelectOption}
									onKeyDown={onOptionKeyDown}
								/>
							))}
						</div>
					)}
				</Popover.Popup>
			</Popover.Positioner>
		</Popover.Portal>
	)
}

export const TimePicker = React.forwardRef<HTMLDivElement, TimePickerProps>(
	function TimePicker(props, externalRef) {
		const {
			onValueChange,
			min,
			max,
			includeMax = false,
			step = 15,
			snapToStep = false,
			hasError = false,
			name,
			ariaLabel,
			ariaLabelledBy,
			quickPickLabel,
			quickPickEmptyLabel = "No times available",
			showQuickPick = true,
			formatOptionMeta,
			dataSlot,
			className
		} = props

		const safeStep = normalizeStepMinutes(step)
		const [open, setOpen] = React.useState(false)
		const portalContainer = usePortalContainer()
		const containerRef = React.useRef<HTMLDivElement>(null)
		const optionButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
			new Map()
		)
		const onValueChangeRef = React.useRef(onValueChange)
		const handleRef = React.useRef<TimeInputHandle | null>(null)
		useIsomorphicLayoutEffect(() => {
			onValueChangeRef.current = onValueChange
		})

		const handleCoreValueChange = React.useCallback(
			(nextValue: string | null) => {
				if (nextValue !== null && snapToStep) {
					const snapped = snapTimeStringToStep(nextValue, safeStep, {
						min,
						max,
						includeMax
					})
					if (snapped !== nextValue) {
						handleRef.current?.api.setValue(snapped, { reason: "imperative" })
						return
					}
				}
				onValueChangeRef.current?.(nextValue)
			},
			[snapToStep, safeStep, min, max, includeMax]
		)

		const options = buildTimeInputOptions(props, handleCoreValueChange)
		const handle = useUiSdkPrimitive(timeInput, options)
		useIsomorphicLayoutEffect(() => {
			handleRef.current = handle
		})

		const rootPart = useUiSdkPart(handle, "root")
		const { ref: rootPartRef, ...rootRestProps } = rootPart.props
		const mergedRootRef = useMergedUiSdkRef(rootPartRef, externalRef)

		const currentValue = rootPart.state.value
		const isInvalid = hasError || rootPart.state.invalid
		const isInteractive = !rootPart.state.disabled && !rootPart.state.readOnly

		const quickPickOptions = React.useMemo(
			() =>
				generateTimePickerOptions({
					step: safeStep,
					min,
					max,
					includeMax,
					includeValue: currentValue
				}),
			[safeStep, min, max, includeMax, currentValue]
		)

		const scrollTargetOption = React.useMemo(
			() => findScrollTargetTimeOption(quickPickOptions, currentValue),
			[quickPickOptions, currentValue]
		)

		React.useEffect(() => {
			if (!open || scrollTargetOption === undefined) {
				return
			}
			// Scroll the active or nearest time slot into view after the popover mounts.
			const frame = window.requestAnimationFrame(() => {
				const button = optionButtonRefs.current.get(scrollTargetOption)
				button?.scrollIntoView({ block: "center" })
			})
			return () => {
				window.cancelAnimationFrame(frame)
			}
		}, [open, scrollTargetOption])

		const registerOptionRef = React.useCallback(
			(option: string, node: HTMLButtonElement | null) => {
				if (node !== null) {
					optionButtonRefs.current.set(option, node)
				} else {
					optionButtonRefs.current.delete(option)
				}
			},
			[]
		)

		const handleSelectQuickPick = (
			option: string,
			event: React.MouseEvent<HTMLButtonElement>
		) => {
			handle.api.setValue(option, {
				reason: "input-change",
				event: event.nativeEvent
			})
			setOpen(false)
		}

		const handleOptionKeyDown = (
			event: React.KeyboardEvent<HTMLButtonElement>,
			index: number
		) => {
			const nextIndex = resolveQuickPickNavigationIndex(
				event.key,
				index,
				quickPickOptions.length
			)
			if (nextIndex === null) {
				return
			}
			event.preventDefault()
			const targetOption = quickPickOptions[nextIndex]
			if (targetOption !== undefined) {
				optionButtonRefs.current.get(targetOption)?.focus()
			}
		}

		const handleOpenChange = (nextOpen: boolean) => {
			if (isInteractive || !nextOpen) {
				setOpen(nextOpen)
			}
		}

		const handleOpenQuickPick = () => {
			if (showQuickPick && isInteractive) {
				setOpen(true)
			}
		}

		const resolvedQuickPickLabel =
			quickPickLabel ??
			(ariaLabel !== undefined ? `${ariaLabel} presets` : "Choose time")
		const rootAriaProps = buildTimePickerRootAriaProps(
			ariaLabel,
			ariaLabelledBy,
			isInvalid
		)
		const portalProps = buildTimePickerPortalProps(portalContainer)
		const rootSlot = dataSlot ?? "time-picker"

		return (
			<Popover open={open} onOpenChange={handleOpenChange}>
				<div
					ref={containerRef}
					data-slot={`${rootSlot}-container`}
					data-invalid={isInvalid ? "" : undefined}
					data-disabled={rootPart.state.disabled ? "" : undefined}
					className={cn(
						"relative flex h-9 w-full min-w-0 items-center rounded border-2 border-border bg-background",
						"elevate transition-[color,background-color,border-color,box-shadow] duration-150 ease-out",
						"focus-within:border-primary-border focus-within:ring-2 focus-within:ring-ring focus-within:elevate-primary",
						isInvalid &&
							"border-destructive elevate-destructive focus-within:border-destructive focus-within:ring-destructive",
						rootPart.state.disabled && "pointer-events-none opacity-50",
						className
					)}
				>
					<div
						{...mergeUiSdkPartProps(rootRestProps, {
							...rootAriaProps,
							"data-slot": rootSlot,
							className: "flex h-full min-w-0 flex-1 items-center gap-0 pl-3 pr-1"
						})}
						ref={mergedRootRef}
					>
						{rootPart.state.segments.map((segment) => (
							<TimeInputSegmentItem
								key={segment.key}
								handle={handle}
								segment={segment}
								step={safeStep}
								snapToStep={snapToStep}
								min={min}
								max={max}
								includeMax={includeMax}
								onOpenQuickPick={handleOpenQuickPick}
							/>
						))}
					</div>

					{name !== undefined ? <TimeInputHiddenSlot handle={handle} /> : null}

					{showQuickPick ? (
						<TimePickerTriggerButton
							isInteractive={isInteractive}
							rootSlot={rootSlot}
							label={resolvedQuickPickLabel}
						/>
					) : null}
				</div>

				{showQuickPick ? (
					<TimePickerQuickPickPopover
						portalProps={portalProps}
						anchorRef={containerRef}
						rootSlot={rootSlot}
						quickPickOptions={quickPickOptions}
						quickPickEmptyLabel={quickPickEmptyLabel}
						resolvedQuickPickLabel={resolvedQuickPickLabel}
						currentValue={currentValue}
						formatOptionMeta={formatOptionMeta}
						onRegisterOptionRef={registerOptionRef}
						onSelectOption={handleSelectQuickPick}
						onOptionKeyDown={handleOptionKeyDown}
					/>
				) : null}
			</Popover>
		)
	}
)

export {
	createTimeInputController,
	TimePicker as UiTimePicker,
	type TimeInputController
}
