"use client"

import {
	createStickToBottom,
	type StickToBottom,
	type StickToBottomState
} from "@ui-sdk/core"
import * as React from "react"
import { cn } from "../lib/utils"

export interface UiChatScrollAreaProps {
	readonly children: React.ReactNode
	readonly className?: string | undefined
	readonly jumpToLatestLabel?: string | undefined
	readonly dataSlot?: string | undefined
}

const INITIAL_STICK_STATE: StickToBottomState = {
	following: true,
	atBottom: true,
	unseen: false
}

export function UiChatScrollArea({
	children,
	className,
	jumpToLatestLabel = "Jump to latest",
	dataSlot = "chat-scroll-area"
}: UiChatScrollAreaProps) {
	const scrollerRef = React.useRef<HTMLDivElement | null>(null)
	const stickRef = React.useRef<StickToBottom | null>(null)
	const [stickState, setStickState] =
		React.useState<StickToBottomState>(INITIAL_STICK_STATE)

	React.useEffect(() => {
		const el = scrollerRef.current
		if (el === null) {
			return
		}
		const controller = createStickToBottom({
			threshold: 28,
			initial: true,
			onChange: (next) => {
				setStickState(next)
			}
		})
		stickRef.current = controller
		const disconnect = controller.connect(el)
		return () => {
			disconnect()
			stickRef.current = null
		}
	}, [])

	return (
		<div className="relative flex min-h-0 flex-1 flex-col">
			<div
				ref={scrollerRef}
				data-slot={dataSlot}
				className={cn("min-h-0 flex-1 overflow-y-auto", className)}
			>
				{children}
			</div>
			{!stickState.following && stickState.unseen ? (
				<div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
					<button
						type="button"
						data-slot="chat-jump-to-latest-btn"
						onClick={() =>
							stickRef.current?.scrollToBottom({ behavior: "smooth" })
						}
						className="pointer-events-auto inline-flex min-h-8 items-center gap-1 rounded-full border border-primary-border bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground elevate transition-[transform,opacity] duration-[180ms] ease-[var(--ease-out)] active:scale-[0.97] starting:translate-y-2 starting:scale-95 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:active:scale-100 motion-reduce:starting:translate-y-0 motion-reduce:starting:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						{jumpToLatestLabel} ↓
					</button>
				</div>
			) : null}
		</div>
	)
}
