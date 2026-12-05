export function getSvgMeetScale(
	svgEl: SVGSVGElement,
	viewWidth: number,
	viewHeight: number
): number {
	if (typeof svgEl.getScreenCTM === "function") {
		const ctm = svgEl.getScreenCTM()
		if (ctm !== null) {
			const det = ctm.a * ctm.d - ctm.b * ctm.c
			if (Math.abs(det) > 1e-9) {
				const ctmScale = Math.hypot(ctm.a, ctm.b)
				if (Number.isFinite(ctmScale) && ctmScale > 1e-9) {
					return ctmScale
				}
			}
		}
	}

	const rect = svgEl.getBoundingClientRect()
	if (rect.width <= 0 || rect.height <= 0 || viewWidth <= 0 || viewHeight <= 0) {
		return 1
	}

	return Math.min(rect.width / viewWidth, rect.height / viewHeight)
}

export function clientToSvgPoint(
	svgEl: SVGSVGElement,
	clientX: number,
	clientY: number,
	viewWidth: number,
	viewHeight: number,
	viewMinX = 0,
	viewMinY = 0
): { readonly x: number; readonly y: number } {
	if (typeof svgEl.getScreenCTM === "function") {
		const ctm = svgEl.getScreenCTM()
		if (ctm !== null) {
			const det = ctm.a * ctm.d - ctm.b * ctm.c
			if (Math.abs(det) > 1e-9) {
				const dx = clientX - ctm.e
				const dy = clientY - ctm.f
				const rawX = (ctm.d * dx - ctm.c * dy) / det
				const rawY = (-ctm.b * dx + ctm.a * dy) / det
				return {
					x: Math.round(rawX * 10) / 10,
					y: Math.round(rawY * 10) / 10
				}
			}
		}
	}

	const rect = svgEl.getBoundingClientRect()
	if (rect.width <= 0 || rect.height <= 0 || viewWidth <= 0 || viewHeight <= 0) {
		return {
			x: Math.round(clientX * 10) / 10,
			y: Math.round(clientY * 10) / 10
		}
	}

	// Invert SVG preserveAspectRatio="xMidYMid meet" letterboxing so cursor matches SVG coords everywhere.
	const scale = Math.min(rect.width / viewWidth, rect.height / viewHeight)
	const offsetX = (rect.width - viewWidth * scale) / 2
	const offsetY = (rect.height - viewHeight * scale) / 2
	const rawX = viewMinX + (clientX - rect.left - offsetX) / scale
	const rawY = viewMinY + (clientY - rect.top - offsetY) / scale
	return {
		x: Math.round(rawX * 10) / 10,
		y: Math.round(rawY * 10) / 10
	}
}

export function clientDeltaToSvgDelta(
	svgEl: SVGSVGElement,
	dxClient: number,
	dyClient: number,
	viewWidth: number,
	viewHeight: number
): { readonly dx: number; readonly dy: number } {
	if (typeof svgEl.getScreenCTM === "function") {
		const ctm = svgEl.getScreenCTM()
		if (ctm !== null) {
			const det = ctm.a * ctm.d - ctm.b * ctm.c
			if (Math.abs(det) > 1e-9) {
				return {
					dx: (ctm.d * dxClient - ctm.c * dyClient) / det,
					dy: (-ctm.b * dxClient + ctm.a * dyClient) / det
				}
			}
		}
	}

	const rect = svgEl.getBoundingClientRect()
	if (rect.width <= 0 || rect.height <= 0 || viewWidth <= 0 || viewHeight <= 0) {
		return { dx: 0, dy: 0 }
	}

	const scale = Math.min(rect.width / viewWidth, rect.height / viewHeight)
	return {
		dx: dxClient / scale,
		dy: dyClient / scale
	}
}
