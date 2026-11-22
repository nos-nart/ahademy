import { afterEach } from "vite-plus/test"

declare global {
	var __UI_SDK_STRICT__: boolean | undefined
}

globalThis.__UI_SDK_STRICT__ = true

if (typeof window !== "undefined" && typeof document !== "undefined") {
	HTMLElement.prototype.showPopover = () => {}
	HTMLElement.prototype.hidePopover = () => {}
	Element.prototype.getAnimations = () => []
	Element.prototype.scrollIntoView = () => {}
	Element.prototype.checkVisibility = () => true
	const emptyRects: DOMRect[] = []
	const emptyRectList: DOMRectList = Object.assign(emptyRects, {
		item: (_index: number): DOMRect | null => null
	})
	Element.prototype.getClientRects = () => emptyRectList
	if (
		typeof Range !== "undefined" &&
		typeof Range.prototype.getClientRects !== "function"
	) {
		Range.prototype.getClientRects = () => emptyRectList
	}
	document.elementFromPoint = () => null
	document.elementsFromPoint = () => []
	if (typeof window.requestAnimationFrame !== "function") {
		let rafId = 0
		window.requestAnimationFrame = (callback: FrameRequestCallback): number => {
			rafId += 1
			callback(Date.now())
			return rafId
		}
		window.cancelAnimationFrame = () => {}
	}
	if (typeof globalThis.ResizeObserver === "undefined") {
		globalThis.ResizeObserver = class {
			observe() {}
			unobserve() {}
			disconnect() {}
		}
	}
	const popoverStyle = document.createElement("style")
	popoverStyle.textContent = "[popover] { display: block !important }"
	document.head.append(popoverStyle)

	afterEach(async () => {
		const { cleanup } = await import("@testing-library/react")
		cleanup()
		// Flush @ui-sdk/core post-drag swallowNextClick macrotasks before the next test.
		await new Promise((resolve) => setTimeout(resolve, 0))
	})
}
