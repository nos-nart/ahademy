"use client"

import * as React from "react"
import { cn } from "../lib/utils"
import { useIsomorphicLayoutEffect } from "./ui-sdk-primitive"

export interface UiSwipeDeckCardProps {
	readonly children: React.ReactNode
	readonly className?: string | undefined
	readonly onFlip?: (() => void) | undefined
	readonly onSwipeLeft?: (() => void) | undefined
	readonly onSwipeRight?: (() => void) | undefined
	readonly onPrev?: (() => void) | undefined
	readonly onNext?: (() => void) | undefined
	readonly swipeThresholdPx?: number | undefined
	readonly enableGlobalShortcuts?: boolean | undefined
}

const INTERACTIVE_OVERLAY_OR_WIDGET_SELECTOR =
	'[role="dialog"], [role="alertdialog"], [role="slider"], [role="radiogroup"], [role="toolbar"]'

function isEditableOrCompositeTarget(target: EventTarget | null): boolean {
	if (!(target instanceof Element)) {
		return false
	}
	if (target instanceof HTMLElement) {
		const tag = target.tagName
		if (
			tag === "INPUT" ||
			tag === "TEXTAREA" ||
			tag === "SELECT" ||
			target.isContentEditable
		) {
			return true
		}
	}
	return target.closest(INTERACTIVE_OVERLAY_OR_WIDGET_SELECTOR) !== null
}

export function UiSwipeDeckCard({
	children,
	className,
	onFlip,
	onSwipeLeft,
	onSwipeRight,
	onPrev,
	onNext,
	swipeThresholdPx = 72,
	enableGlobalShortcuts = true
}: UiSwipeDeckCardProps) {
	const dragStartRef = React.useRef<{
		readonly pointerId: number
		readonly x: number
		readonly y: number
		readonly timeStamp: number
	} | null>(null)
	const cardRef = React.useRef<HTMLDivElement | null>(null)
	const suppressNextClickRef = React.useRef(false)
	const dragOffsetXRef = React.useRef(0)
	const isHorizontalDragRef = React.useRef(false)
	const [dragOffsetX, setDragOffsetX] = React.useState(0)

	const handlersRef = React.useRef({
		onFlip,
		onSwipeLeft,
		onSwipeRight,
		onPrev,
		onNext
	})
	useIsomorphicLayoutEffect(() => {
		handlersRef.current = {
			onFlip,
			onSwipeLeft,
			onSwipeRight,
			onPrev,
			onNext
		}
	})

	React.useEffect(() => {
		if (!enableGlobalShortcuts || typeof window === "undefined") {
			return
		}
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.metaKey || event.ctrlKey || event.altKey) {
				return
			}
			if (isEditableOrCompositeTarget(event.target)) {
				return
			}
			const {
				onFlip: flip,
				onSwipeLeft: markMissed,
				onSwipeRight: markKnew,
				onPrev: goPrev,
				onNext: goNext
			} = handlersRef.current

			if (event.code === "Space" || event.key === " ") {
				if (
					event.target instanceof HTMLButtonElement &&
					event.target.getAttribute("data-slot") !== "flashcard-flip-surface"
				) {
					return
				}
				event.preventDefault()
				flip?.()
			} else if (event.key === "1") {
				event.preventDefault()
				markMissed?.()
			} else if (event.key === "2") {
				event.preventDefault()
				markKnew?.()
			} else if (event.key === "ArrowLeft") {
				event.preventDefault()
				goPrev?.()
			} else if (event.key === "ArrowRight") {
				event.preventDefault()
				goNext?.()
			}
		}
		window.addEventListener("keydown", handleKeyDown)
		return () => window.removeEventListener("keydown", handleKeyDown)
	}, [enableGlobalShortcuts])

	React.useEffect(() => {
		const cardElement = cardRef.current
		if (!cardElement) {
			return
		}
		const handleClickCapture = (event: MouseEvent) => {
			if (suppressNextClickRef.current) {
				suppressNextClickRef.current = false
				event.stopPropagation()
				event.preventDefault()
			}
		}
		cardElement.addEventListener("click", handleClickCapture, { capture: true })
		return () => {
			cardElement.removeEventListener("click", handleClickCapture, {
				capture: true
			})
		}
	}, [])

	return (
		<div
			ref={cardRef}
			data-slot="ui-swipe-deck-card"
			data-swiping={dragOffsetX !== 0 ? "true" : undefined}
			onPointerDown={(event) => {
				if (event.pointerType === "mouse" && event.button !== 0) {
					return
				}
				if (dragStartRef.current !== null) {
					return
				}
				suppressNextClickRef.current = false
				dragOffsetXRef.current = 0
				isHorizontalDragRef.current = false
				dragStartRef.current = {
					pointerId: event.pointerId,
					x: event.clientX,
					y: event.clientY,
					timeStamp: event.timeStamp
				}
				if (typeof event.currentTarget.setPointerCapture === "function") {
					try {
						event.currentTarget.setPointerCapture(event.pointerId)
					} catch {
						// Ignore synthetic test pointers
					}
				}
			}}
			onPointerMove={(event) => {
				const start = dragStartRef.current
				if (start === null || start.pointerId !== event.pointerId) {
					return
				}
				const dx = event.clientX - start.x
				const dy = event.clientY - start.y
				if (!isHorizontalDragRef.current) {
					if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) {
						isHorizontalDragRef.current = true
						suppressNextClickRef.current = true
					} else {
						return
					}
				}
				const absDx = Math.abs(dx)
				if (absDx <= 12) {
					dragOffsetXRef.current = 0
					setDragOffsetX(0)
					return
				}
				const damped =
					absDx > swipeThresholdPx
						? Math.sign(dx) *
							(swipeThresholdPx + (absDx - swipeThresholdPx) * 0.28)
						: dx
				const clamped = Math.max(-160, Math.min(160, damped))
				dragOffsetXRef.current = clamped
				setDragOffsetX(clamped)
			}}
			onPointerUp={(event) => {
				const start = dragStartRef.current
				if (start === null || start.pointerId !== event.pointerId) {
					return
				}
				if (
					typeof event.currentTarget.hasPointerCapture === "function" &&
					typeof event.currentTarget.releasePointerCapture === "function"
				) {
					try {
						if (event.currentTarget.hasPointerCapture(event.pointerId)) {
							event.currentTarget.releasePointerCapture(event.pointerId)
						}
					} catch {
						// Ignore already released pointer capture
					}
				}
				const offset = dragOffsetXRef.current
				dragStartRef.current = null
				dragOffsetXRef.current = 0
				isHorizontalDragRef.current = false
				setDragOffsetX(0)
				const elapsedMs = Math.max(1, event.timeStamp - start.timeStamp)
				const velocity = Math.abs(offset) / elapsedMs
				const isFlickRight = offset > 28 && velocity > 0.14
				const isFlickLeft = offset < -28 && velocity > 0.14
				if (offset >= swipeThresholdPx || isFlickRight) {
					suppressNextClickRef.current = true
					onSwipeRight?.()
				} else if (offset <= -swipeThresholdPx || isFlickLeft) {
					suppressNextClickRef.current = true
					onSwipeLeft?.()
				}
				if (suppressNextClickRef.current) {
					setTimeout(() => {
						suppressNextClickRef.current = false
					}, 0)
				}
			}}
			onPointerCancel={(event) => {
				if (
					dragStartRef.current !== null &&
					dragStartRef.current.pointerId === event.pointerId
				) {
					dragStartRef.current = null
					dragOffsetXRef.current = 0
					isHorizontalDragRef.current = false
					suppressNextClickRef.current = false
					setDragOffsetX(0)
				}
			}}
			onLostPointerCapture={(event) => {
				if (
					dragStartRef.current !== null &&
					(event.pointerId === undefined ||
						dragStartRef.current.pointerId === event.pointerId)
				) {
					dragStartRef.current = null
					dragOffsetXRef.current = 0
					isHorizontalDragRef.current = false
					suppressNextClickRef.current = false
					setDragOffsetX(0)
				}
			}}
			style={
				dragOffsetX !== 0
					? {
							transform: `translateX(${dragOffsetX}px) rotate(${(dragOffsetX / 24).toFixed(2)}deg)`
						}
					: undefined
			}
			className={cn(
				"w-full touch-pan-y transition-transform duration-[220ms] ease-[var(--ease-out)] data-[swiping=true]:transition-none motion-reduce:transition-none",
				className
			)}
		>
			{children}
		</div>
	)
}
