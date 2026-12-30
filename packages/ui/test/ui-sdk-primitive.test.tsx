// @vitest-environment jsdom
import { isRedactRuntimeActive } from "@ahademy/config/redact"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import {
	createChange,
	createRovingFocus,
	css,
	definePrimitive,
	live
} from "@ui-sdk/core"
import { checkDirection, checkPattern, mount } from "@ui-sdk/core/testing"
import * as React from "react"
import { describe, expect, it, vi } from "vite-plus/test"
import { ErrorBoundary } from "../src/components/error-boundary"
import {
	mergeUiSdkPartProps,
	mergeUiSdkRefs,
	useUiSdkPart,
	useUiSdkPrimitive
} from "../src/components/ui-sdk-primitive"
import { useMediaQuery } from "../src/lib/use-media-query"
import { toSvgSafeId } from "../src/lib/utils"

interface DemoToggleOptions {
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (
		open: boolean,
		details: { reason: string; event?: Event }
	) => void
	disabled?: boolean
	onDestroySpy?: () => void
	onWheelSpy?: (defaultPrevented: boolean) => void
	onLivePing?: (count: number) => void
}

const demoTogglePrimitive = definePrimitive({
	name: "demo-toggle",
	options: {
		open: "boolean",
		defaultOpen: "boolean",
		onOpenChange: "callback",
		disabled: "boolean",
		onDestroySpy: "callback",
		onWheelSpy: "callback",
		onLivePing: "callback"
	},
	live: ["liveCount"],
	state: (options: DemoToggleOptions) => ({
		open: options.open ?? options.defaultOpen ?? false,
		liveCount: 0
	}),
	sync: (options) => (options.open === undefined ? {} : { open: options.open }),
	api: (context) => {
		const change = createChange(context)
		context.onDestroy(() => {
			context.options().onDestroySpy?.()
		})
		return {
			toggle: (event?: Event) => {
				if (context.options().disabled) {
					return
				}
				change("open", !context.store.get().open, {
					reason: "trigger-press",
					...(event !== undefined ? { event } : {})
				})
			},
			bumpLive: () => {
				const nextCount = context.store.get().liveCount + 1
				context.store.set({ liveCount: nextCount })
				context.options().onLivePing?.(nextCount)
			},
			notifyWheel: (defaultPrevented: boolean) => {
				context.options().onWheelSpy?.(defaultPrevented)
			}
		}
	},
	slots: (slot) => ({
		root: slot({
			attrs: (state) => ({
				class: "root-box",
				style: css({
					"--demo-open": state.open ? "1" : "0",
					backgroundColor: state.open ? "rgb(1, 2, 3)" : "rgb(4, 5, 6)"
				})
			}),
			live: live((state) => ({
				"data-live-count": String(state.liveCount)
			})),
			on: {
				wheel: (event, ctx) => {
					event.preventDefault()
					ctx.api.bumpLive()
				}
			},
			bind: (el, part) => {
				const onWheel = (event: WheelEvent) => {
					part.api.notifyWheel(event.defaultPrevented)
				}
				el.addEventListener("wheel", onWheel)
				return () => {
					el.removeEventListener("wheel", onWheel)
				}
			}
		}),
		trigger: slot({
			role: "button",
			focus: "native",
			attrs: (state) => ({
				type: "button",
				"aria-expanded": String(state.open),
				tabindex: "0",
				for: "demo-input"
			}),
			press: ({ api }, event) => {
				api.toggle(event)
			}
		}),
		panel: slot({
			present: (state) => state.open,
			attrs: () => ({
				"data-short": ""
			})
		}),
		disabledBtn: slot({
			attrs: () => ({
				type: "button",
				disabled: ""
			})
		})
	})
})

function DemoToggleView(
	props: DemoToggleOptions & {
		onRender?: () => void
		onChildClick?: (event: React.MouseEvent<HTMLButtonElement>) => void
		extraRootRef?: React.Ref<HTMLDivElement>
	}
) {
	props.onRender?.()
	const handle = useUiSdkPrimitive(demoTogglePrimitive, props)

	const rootPart = useUiSdkPart(handle, "root", {})
	const triggerPart = useUiSdkPart(handle, "trigger", {})
	const panelPart = useUiSdkPart(handle, "panel", {})
	const disabledBtnPart = useUiSdkPart(handle, "disabledBtn", {})

	const mergedRootRef = React.useMemo(
		() => mergeUiSdkRefs(rootPart.props.ref, props.extraRootRef),
		[rootPart.props.ref, props.extraRootRef]
	)

	return (
		<div {...rootPart.props} ref={mergedRootRef} data-testid="demo-root">
			<button {...triggerPart.props}>Toggle</button>
			<button
				type="button"
				onClick={(event) => {
					event.stopPropagation()
					props.onChildClick?.(event)
				}}
			>
				Inner
			</button>
			<button {...disabledBtnPart.props}>Disabled</button>
			{panelPart.present ? (
				<div {...panelPart.props} data-testid="demo-panel">
					Panel Body
				</div>
			) : null}
			<button
				type="button"
				onClick={() => {
					handle.api.bumpLive()
				}}
			>
				LivePing
			</button>
		</div>
	)
}

const sampleTabList = definePrimitive({
	name: "sample-tabs",
	options: {
		defaultValue: "string"
	},
	state: (options: {
		defaultValue?: string
	}): { value: string; focused: string | null } => ({
		value: options.defaultValue ?? "a",
		focused: null
	}),
	api: (context) => {
		const roving = createRovingFocus(context, {
			slot: "tab",
			key: "focused",
			orientation: () => "horizontal",
			loop: () => true,
			remember: false,
			preferred: (item) => item.key === context.store.get().value,
			claims: (state, item) =>
				state.value === null || item.key === state.value
		})
		return {
			roving,
			select: (value: string) => {
				context.store.set({ value })
				roving.check()
			}
		}
	},
	slots: (slot) => ({
		root: slot({}),
		list: slot({
			role: "tablist",
			keys: { none: "each tab handles ArrowLeft and ArrowRight" },
			attrs: () => ({
				"aria-label": "Sample tabs"
			})
		}),
		tab: slot<{ value: string }>({
			props: { value: "string" },
			role: "tab",
			focus: "roving",
			keys: ["ArrowLeft", "ArrowRight", "Home", "End"],
			attrs: (state, ctx) => ({
				"aria-selected": String(state.value === ctx.props.value),
				"aria-controls": `${ctx.id}-panel-${ctx.props.value}`,
				id: `${ctx.id}-tab-${ctx.props.value}`,
				tabindex: ctx.api.roving.tabIndex(state, ctx)
			}),
			press: ({ api, props }) => api.select(props.value),
			on: {
				keydown: (event, ctx) => {
					if (ctx.el) {
						const moved = ctx.api.roving.keydown(event, ctx.el)
						if (moved) {
							ctx.api.select(moved.key)
						}
					}
				}
			},
			bind: (el, part) => part.api.roving.bind(el, part)
		}),
		panel: slot<{ value: string }>({
			props: { value: "string" },
			role: "tabpanel",
			attrs: (state, ctx) => ({
				id: `${ctx.id}-panel-${ctx.props.value}`,
				"aria-labelledby": `${ctx.id}-tab-${ctx.props.value}`,
				...(state.value !== ctx.props.value ? { hidden: "" } : {})
			})
		})
	})
})

describe("ui-sdk-primitive React adapter in jsdom", () => {
	it("runs with @tanstack/redact active and __UI_SDK_STRICT__ enabled", () => {
		expect(isRedactRuntimeActive(React)).toBe(true)
		expect(globalThis.__UI_SDK_STRICT__).toBe(true)
	})

	it("mounts, converts attrs/styles/booleans, handles click & controlled setOptions, and cleans up on unmount", async () => {
		const user = userEvent.setup()
		const onDestroySpy = vi.fn()
		const onOpenChange = vi.fn()
		const extraRef = React.createRef<HTMLDivElement>()

		const { rerender, unmount } = render(
			<DemoToggleView
				defaultOpen={false}
				onOpenChange={onOpenChange}
				onDestroySpy={onDestroySpy}
				extraRootRef={extraRef}
			/>
		)

		const rootEl = screen.getByTestId("demo-root")
		expect(extraRef.current).toBe(rootEl)
		expect(rootEl.getAttribute("data-slot")).toBe("demo-toggle")
		expect(rootEl.className).toContain("root-box")
		expect(rootEl.style.backgroundColor).toBe("rgb(4, 5, 6)")
		expect(rootEl.style.getPropertyValue("--demo-open")).toBe("0")

		const triggerBtn = screen.getByRole("button", { name: "Toggle" })
		expect(triggerBtn.getAttribute("aria-expanded")).toBe("false")
		expect(triggerBtn.getAttribute("for")).toBe("demo-input")
		expect(triggerBtn.tabIndex).toBe(0)

		const disabledBtn = screen.getByRole("button", { name: "Disabled" })
		expect(disabledBtn.hasAttribute("disabled")).toBe(true)

		expect(screen.queryByTestId("demo-panel")).toBeNull()

		await user.click(triggerBtn)
		expect(onOpenChange).toHaveBeenCalledTimes(1)
		expect(screen.getByTestId("demo-panel").getAttribute("data-short")).toBe("")
		expect(rootEl.style.backgroundColor).toBe("rgb(1, 2, 3)")

		rerender(
			<DemoToggleView
				open={false}
				onOpenChange={onOpenChange}
				onDestroySpy={onDestroySpy}
			/>
		)
		expect(screen.queryByTestId("demo-panel")).toBeNull()

		unmount()
		expect(onDestroySpy).toHaveBeenCalledTimes(1)
	})

	it("skips React re-renders on live store updates while updating DOM live attributes and keeps wheel unbound for native preventDefault", async () => {
		const user = userEvent.setup()
		const onRender = vi.fn()
		const onWheelSpy = vi.fn()

		render(<DemoToggleView onRender={onRender} onWheelSpy={onWheelSpy} />)
		const initialRenders = onRender.mock.calls.length

		const rootEl = screen.getByTestId("demo-root")
		expect(rootEl.getAttribute("data-live-count")).toBe("0")

		await user.click(screen.getByRole("button", { name: "LivePing" }))
		expect(rootEl.getAttribute("data-live-count")).toBe("1")
		expect(onRender).toHaveBeenCalledTimes(initialRenders)

		const wheelEvent = new WheelEvent("wheel", {
			bubbles: true,
			cancelable: true,
			deltaY: 120
		})
		rootEl.dispatchEvent(wheelEvent)
		expect(wheelEvent.defaultPrevented).toBe(true)
		expect(onWheelSpy).toHaveBeenCalledWith(true)
		expect(rootEl.getAttribute("data-live-count")).toBe("2")
		expect(onRender).toHaveBeenCalledTimes(initialRenders)
	})

	it("preserves React StrictMode lifecycle, re-creation on primitive swap, and stopPropagation isolation", async () => {
		const user = userEvent.setup()
		const onDestroyFirst = vi.fn()
		const onDestroySecond = vi.fn()
		const onChildClick = vi.fn()

		const makeStrictRoot = (name: string) =>
			definePrimitive({
				name,
				options: { onDestroySpy: "callback" },
				state: (_options: { onDestroySpy?: () => void }) => ({ clicks: 0 }),
				api: (context) => {
					context.onDestroy(() => {
						context.options().onDestroySpy?.()
					})
					return {
						inc: () =>
							context.store.set({ clicks: context.store.get().clicks + 1 })
					}
				},
				slots: (slot) => ({
					root: slot({
						on: {
							click: (_event, ctx) => {
								ctx.api.inc()
							}
						}
					})
				})
			})

		const strictRootA = makeStrictRoot("strict-box-a")
		const strictRootB = makeStrictRoot("strict-box-b")

		function StrictBox(props: {
			primitive: typeof strictRootA
			onDestroySpy: () => void
		}) {
			const handle = useUiSdkPrimitive(props.primitive, {
				onDestroySpy: props.onDestroySpy
			})
			const rootPart = useUiSdkPart(handle, "root", {})
			return (
				<div
					{...rootPart.props}
					data-testid="strict-root"
					data-clicks={handle.state.clicks}
				>
					<button
						type="button"
						onClick={(event) => {
							event.stopPropagation()
							onChildClick()
						}}
					>
						IsolatedChild
					</button>
				</div>
			)
		}

		const { rerender, unmount } = render(
			<React.StrictMode>
				<StrictBox primitive={strictRootA} onDestroySpy={onDestroyFirst} />
			</React.StrictMode>
		)

		await user.click(screen.getByRole("button", { name: "IsolatedChild" }))
		expect(onChildClick).toHaveBeenCalledTimes(1)
		expect(screen.getByTestId("strict-root").getAttribute("data-clicks")).toBe(
			"0"
		)

		await user.click(screen.getByTestId("strict-root"))
		expect(screen.getByTestId("strict-root").getAttribute("data-clicks")).toBe(
			"1"
		)

		rerender(
			<React.StrictMode>
				<StrictBox primitive={strictRootB} onDestroySpy={onDestroySecond} />
			</React.StrictMode>
		)
		expect(onDestroyFirst).toHaveBeenCalled()
		expect(screen.getByTestId("strict-root").getAttribute("data-slot")).toBe(
			"strict-box-b"
		)
		expect(screen.getByTestId("strict-root").getAttribute("data-clicks")).toBe(
			"0"
		)

		await user.click(screen.getByTestId("strict-root"))
		expect(screen.getByTestId("strict-root").getAttribute("data-clicks")).toBe(
			"1"
		)

		unmount()
		expect(onDestroySecond).toHaveBeenCalled()
	})

	it("supports @ui-sdk/core/testing mount, checkPattern, and checkDirection in jsdom", async () => {
		const view = mount(
			sampleTabList,
			{ defaultValue: "a" },
			`<root><list><tab value="a">Tab A</tab><tab value="b">Tab B</tab></list><panel value="a">Panel A</panel><panel value="b">Panel B</panel></root>`
		)
		try {
			await view.keys("Tab", "ArrowRight")
			expect(view.state.value).toBe("b")
			const rootEl = view.part("root")
			expect(rootEl).toBeDefined()
			if (rootEl) {
				await checkPattern(rootEl, "tabs")
			}
		} finally {
			view.unmount()
		}

		await checkDirection(
			sampleTabList,
			{ defaultValue: "a" },
			`<root><list><tab value="a">Tab A</tab><tab value="b">Tab B</tab></list><panel value="a">Panel A</panel><panel value="b">Panel B</panel></root>`
		)
	})

	it("merges user props first in mergeUiSdkPartProps and sanitizes prefixes in toSvgSafeId", () => {
		const callOrder: Array<string> = []
		const partClick = vi.fn(() => callOrder.push("part"))
		const userClick = vi.fn((event: { readonly isDefaultPrevented: () => boolean }) => {
			void event
			callOrder.push("user")
		})
		const merged = mergeUiSdkPartProps(
			{
				className: "part-cls",
				style: { color: "red", width: "10px" },
				role: "button",
				onClick: partClick
			},
			{
				className: "user-cls",
				style: { width: "20px" },
				role: "tab",
				onClick: userClick
			}
		)
		expect(merged.className).toContain("part-cls")
		expect(merged.className).toContain("user-cls")
		expect(merged.style).toEqual({ color: "red", width: "20px" })
		expect(merged.role).toBe("tab")

		merged.onClick?.({ isDefaultPrevented: () => false })
		expect(callOrder).toEqual(["user", "part"])

		callOrder.length = 0
		merged.onClick?.({ isDefaultPrevented: () => true })
		expect(callOrder).toEqual(["user"])
		expect(partClick).toHaveBeenCalledTimes(1)

		expect(toSvgSafeId("bad prefix/:", "a#b")).toBe("badprefix-ab")
		expect(toSvgSafeId("!!!", "id-1")).toBe("svg-id-1")
	})

	it("detaches void callback refs and clears object refs when merged with a React 19 cleanup ref", () => {
		let boundNode: HTMLDivElement | null = null
		let partUnbinds = 0
		const partRef: React.RefCallback<HTMLDivElement> = (node) => {
			if (node === null) {
				partUnbinds += 1
			}
			boundNode = node
		}
		const objRef = React.createRef<HTMLDivElement>()
		let userCleanups = 0
		const cleanupRef: React.RefCallback<HTMLDivElement> = () => () => {
			userCleanups += 1
		}

		function MergedRefHost() {
			const merged = React.useMemo(
				() => mergeUiSdkRefs(partRef, objRef, cleanupRef),
				[]
			)
			return <div ref={merged} data-testid="merged-ref-host" />
		}

		const { unmount } = render(<MergedRefHost />)
		expect(boundNode).not.toBeNull()
		expect(objRef.current).toBe(boundNode)

		unmount()
		expect(userCleanups).toBe(1)
		expect(partUnbinds).toBe(1)
		expect(boundNode).toBeNull()
		expect(objRef.current).toBeNull()
	})

	it("caches merged ref identity in mergeUiSdkPartProps across re-renders", () => {
		let bindCount = 0
		let unbindCount = 0
		const partRef: React.RefCallback<HTMLButtonElement> = (node) => {
			if (node !== null) {
				bindCount += 1
			} else {
				unbindCount += 1
			}
		}
		const userRef = React.createRef<HTMLButtonElement>()

		const first = mergeUiSdkPartProps({ ref: partRef }, { ref: userRef })
		const second = mergeUiSdkPartProps({ ref: partRef }, { ref: userRef })
		expect(first.ref).toBe(second.ref)

		function StableMergedButton({ label }: { readonly label: string }) {
			const props = mergeUiSdkPartProps(
				{ ref: partRef, type: "button" as const },
				{ ref: userRef }
			)
			return <button {...props}>{label}</button>
		}

		const { rerender, unmount } = render(<StableMergedButton label="v1" />)
		rerender(<StableMergedButton label="v2" />)
		rerender(<StableMergedButton label="v3" />)
		expect(bindCount).toBe(1)
		expect(unbindCount).toBe(0)
		unmount()
		expect(unbindCount).toBe(1)
	})

	it("never calls setOptions or subscribe on a destroyed instance during primitive swap", () => {
		const destroyedOps: Array<string> = []
		interface TrackedOptions {
			readonly count: number
		}
		const makeTrackedPrimitive = (label: string) => {
			let counter = 0
			const base = definePrimitive({
				name: `tracked-${label}`,
				options: { count: "number" },
				state: (_options: TrackedOptions) => ({ id: `${label}#0` }),
				api: () => ({}),
				slots: (slot) => ({
					root: slot({ attrs: () => ({}) })
				})
			})
			const factory = (options: TrackedOptions & { id: string }) => {
				counter += 1
				const instId = `${label}#${counter}`
				const inner = base(options)
				let destroyed = false
				const state = { id: instId }
				return {
					...inner,
					get: () => state,
					subscribe: (listener: Parameters<typeof inner.subscribe>[0]) => {
						if (destroyed) {
							destroyedOps.push(`subscribe(${instId})`)
						}
						return inner.subscribe(listener)
					},
					preview: () => undefined,
					setOptions: (next: TrackedOptions & { id: string }) => {
						if (destroyed) {
							destroyedOps.push(`setOptions(${instId})`)
						}
						inner.setOptions(next)
					},
					destroy: () => {
						destroyed = true
						inner.destroy()
					}
				}
			}
			return Object.assign(factory, {
				options: base.options,
				slots: base.slots
			})
		}

		const primA = makeTrackedPrimitive("A")
		const primB = makeTrackedPrimitive("B")

		function SwapHarness({
			prim,
			count
		}: {
			readonly prim: typeof primA
			readonly count: number
		}) {
			const handle = useUiSdkPrimitive(prim, { count })
			return <div data-testid="swap-id">{handle.state.id}</div>
		}

		const { rerender, unmount } = render(<SwapHarness prim={primA} count={1} />)
		rerender(<SwapHarness prim={primB} count={2} />)
		expect(screen.getByTestId("swap-id").textContent).toBe("B#1")
		expect(destroyedOps).toEqual([])
		unmount()
	})

	it("keeps matchMedia listener stable in useMediaQuery across unrelated re-renders", () => {
		let addCalls = 0
		let removeCalls = 0
		const originalMatchMedia = window.matchMedia
		Object.defineProperty(window, "matchMedia", {
			configurable: true,
			writable: true,
			value: (query: string) => ({
				matches: true,
				media: query,
				onchange: null,
				addEventListener: () => {
					addCalls += 1
				},
				removeEventListener: () => {
					removeCalls += 1
				},
				addListener: () => {
					addCalls += 1
				},
				removeListener: () => {
					removeCalls += 1
				},
				dispatchEvent: () => false
			})
		})

		try {
			function MediaHost({ tick }: { readonly tick: number }) {
				const matches = useMediaQuery("(min-width: 768px)")
				return (
					<div data-testid="media-host">
						{tick}:{String(matches)}
					</div>
				)
			}

			const { rerender, unmount } = render(<MediaHost tick={1} />)
			rerender(<MediaHost tick={2} />)
			rerender(<MediaHost tick={3} />)
			expect(addCalls).toBe(1)
			expect(removeCalls).toBe(0)
			unmount()
			expect(removeCalls).toBe(1)
		} finally {
			Object.defineProperty(window, "matchMedia", {
				configurable: true,
				writable: true,
				value: originalMatchMedia
			})
		}
	})

	it("catches render errors in ErrorBoundary and resets via retry or resetKey change", async () => {
		const user = userEvent.setup()
		const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined)
		let shouldThrow = true

		function FlakyChild() {
			if (shouldThrow) {
				throw new Error("chunk load failed")
			}
			return <div data-testid="recovered-child">ok</div>
		}

		try {
			const { rerender } = render(
				<ErrorBoundary
					resetKey="route-a"
					fallback={({ error, reset }) => (
						<div>
							<span data-testid="boundary-msg">{error.message}</span>
							<button type="button" onClick={reset}>
								Retry
							</button>
						</div>
					)}
				>
					<FlakyChild />
				</ErrorBoundary>
			)

			expect(screen.getByTestId("boundary-msg").textContent).toBe("chunk load failed")

			shouldThrow = false
			await user.click(screen.getByRole("button", { name: "Retry" }))
			expect(screen.getByTestId("recovered-child").textContent).toBe("ok")

			shouldThrow = true
			rerender(
				<ErrorBoundary
					resetKey="route-a"
					fallback={({ error }) => <span data-testid="boundary-msg">{error.message}</span>}
				>
					<FlakyChild />
				</ErrorBoundary>
			)
			expect(screen.getByTestId("boundary-msg").textContent).toBe("chunk load failed")

			shouldThrow = false
			rerender(
				<ErrorBoundary
					resetKey="route-b"
					fallback={({ error }) => <span data-testid="boundary-msg">{error.message}</span>}
				>
					<FlakyChild />
				</ErrorBoundary>
			)
			expect(screen.getByTestId("recovered-child").textContent).toBe("ok")
		} finally {
			consoleErrorSpy.mockRestore()
		}
	})
})
