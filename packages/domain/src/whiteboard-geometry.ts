import type {
	WhiteboardArrowBinding,
	WhiteboardArrowhead,
	WhiteboardArrowKind,
	WhiteboardElement,
	WhiteboardView
} from "./study-studio"

export const WHITEBOARD_ZOOM_MIN = 0.25
export const WHITEBOARD_ZOOM_MAX = 4

export interface WhiteboardPoint {
	readonly x: number
	readonly y: number
}

export interface WhiteboardBox {
	readonly x: number
	readonly y: number
	readonly width: number
	readonly height: number
}

export type WhiteboardArrowElementType = Extract<
	WhiteboardElement,
	{ readonly type: "arrow" }
>

export type WhiteboardBoxSide = "top" | "right" | "bottom" | "left"

export interface ResolvedWhiteboardArrowGeometry {
	readonly kind: WhiteboardArrowKind
	readonly pathD: string
	readonly points: ReadonlyArray<WhiteboardPoint>
	readonly startPoint: WhiteboardPoint
	readonly endPoint: WhiteboardPoint
	readonly startAngle: number
	readonly endAngle: number
	readonly labelPoint: WhiteboardPoint
	readonly shaftLength: number
	readonly controlPoint?: WhiteboardPoint | undefined
}

const EPSILON = 1e-6
const ELBOW_CLEARANCE = 24
const ARC_SAMPLE_SEGMENTS = 16
const ARROW_BEND_THRESHOLD = 4

const normalizeZero = (value: number): number =>
	Object.is(value, -0) ? 0 : value

const round2 = (value: number): number =>
	normalizeZero(Math.round(value * 100) / 100)

const fmt = (value: number): string => String(round2(value))

export function createWhiteboardElementsMap(
	elements: ReadonlyArray<WhiteboardElement>
): ReadonlyMap<string, WhiteboardElement> {
	const map = new Map<string, WhiteboardElement>()
	for (const el of elements) {
		map.set(el.id, el)
	}
	return map
}

function rotatePoint(
	px: number,
	py: number,
	cx: number,
	cy: number,
	angleDeg: number
): WhiteboardPoint {
	if (angleDeg === 0 || !Number.isFinite(angleDeg)) {
		return { x: px, y: py }
	}
	const rad = (angleDeg * Math.PI) / 180
	const cos = Math.cos(rad)
	const sin = Math.sin(rad)
	const dx = px - cx
	const dy = py - cy
	return {
		x: cx + dx * cos - dy * sin,
		y: cy + dx * sin + dy * cos
	}
}

function getTargetShapeBox(target: WhiteboardElement): WhiteboardBox {
	if (
		target.type === "rectangle" ||
		target.type === "diamond" ||
		target.type === "ellipse" ||
		target.type === "text"
	) {
		return {
			x: target.x,
			y: target.y,
			width: Math.max(1, target.width),
			height: Math.max(1, target.height)
		}
	}
	if (target.points.length === 0) {
		return {
			x: target.x,
			y: target.y,
			width: Math.max(1, target.width),
			height: Math.max(1, target.height)
		}
	}
	let minX = Number.POSITIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY
	for (const pt of target.points) {
		const px = target.x + pt[0]
		const py = target.y + pt[1]
		if (px < minX) minX = px
		if (py < minY) minY = py
		if (px > maxX) maxX = px
		if (py > maxY) maxY = py
	}
	return {
		x: minX,
		y: minY,
		width: Math.max(1, maxX - minX),
		height: Math.max(1, maxY - minY)
	}
}

function resolveBoundAnchorPoint(
	target: WhiteboardElement,
	binding: WhiteboardArrowBinding
): WhiteboardPoint {
	const box = getTargetShapeBox(target)
	const anchorX =
		binding.isPrecise === true && Number.isFinite(binding.normalizedAnchor.x)
			? binding.normalizedAnchor.x
			: 0.5
	const anchorY =
		binding.isPrecise === true && Number.isFinite(binding.normalizedAnchor.y)
			? binding.normalizedAnchor.y
			: 0.5
	const localX = box.x + anchorX * box.width
	const localY = box.y + anchorY * box.height
	if (target.angle === 0) {
		return { x: localX, y: localY }
	}
	return rotatePoint(
		localX,
		localY,
		box.x + box.width / 2,
		box.y + box.height / 2,
		target.angle
	)
}

export function intersectRayWithShapeOutline(
	target: WhiteboardElement,
	origin: WhiteboardPoint,
	toward: WhiteboardPoint
): { readonly point: WhiteboardPoint; readonly distance: number } | null {
	const box = getTargetShapeBox(target)
	const hx = box.width / 2
	const hy = box.height / 2
	const cx = box.x + hx
	const cy = box.y + hy

	const localOrigin = rotatePoint(origin.x, origin.y, cx, cy, -target.angle)
	const localToward = rotatePoint(toward.x, toward.y, cx, cy, -target.angle)

	const dx = localToward.x - localOrigin.x
	const dy = localToward.y - localOrigin.y
	const dist = Math.hypot(dx, dy)
	if (!Number.isFinite(dist) || dist <= EPSILON) {
		return null
	}
	const ux = dx / dist
	const uy = dy / dist
	const ox = localOrigin.x - cx
	const oy = localOrigin.y - cy

	let hitDistance: number | null = null

	if (target.type === "ellipse") {
		const invRxSq = 1 / (hx * hx)
		const invRySq = 1 / (hy * hy)
		const a = ux * ux * invRxSq + uy * uy * invRySq
		const b = 2 * (ox * ux * invRxSq + oy * uy * invRySq)
		const c = ox * ox * invRxSq + oy * oy * invRySq - 1
		const disc = b * b - 4 * a * c
		if (disc >= 0 && a > EPSILON) {
			const s2 = (-b + Math.sqrt(disc)) / (2 * a)
			if (s2 >= -EPSILON) {
				hitDistance = Math.max(0, s2)
			}
		}
	} else if (target.type === "diamond") {
		const planes: ReadonlyArray<readonly [number, number]> = [
			[1 / hx, 1 / hy],
			[1 / hx, -1 / hy],
			[-1 / hx, 1 / hy],
			[-1 / hx, -1 / hy]
		]
		let tEnter = Number.NEGATIVE_INFINITY
		let tExit = Number.POSITIVE_INFINITY
		let valid = true
		for (const [nx, ny] of planes) {
			const num = 1 - (nx * ox + ny * oy)
			const den = nx * ux + ny * uy
			if (Math.abs(den) <= EPSILON) {
				if (num < -EPSILON) {
					valid = false
					break
				}
			} else if (den > 0) {
				const t = num / den
				if (t < tExit) tExit = t
			} else {
				const t = num / den
				if (t > tEnter) tEnter = t
			}
		}
		if (valid && tExit >= -EPSILON && tEnter <= tExit + EPSILON) {
			hitDistance = Math.max(0, tExit)
		}
	} else {
		let tMinX = Number.NEGATIVE_INFINITY
		let tMaxX = Number.POSITIVE_INFINITY
		if (Math.abs(ux) > EPSILON) {
			const t1 = (-hx - ox) / ux
			const t2 = (hx - ox) / ux
			tMinX = Math.min(t1, t2)
			tMaxX = Math.max(t1, t2)
		} else if (Math.abs(ox) > hx + EPSILON) {
			return null
		}

		let tMinY = Number.NEGATIVE_INFINITY
		let tMaxY = Number.POSITIVE_INFINITY
		if (Math.abs(uy) > EPSILON) {
			const t1 = (-hy - oy) / uy
			const t2 = (hy - oy) / uy
			tMinY = Math.min(t1, t2)
			tMaxY = Math.max(t1, t2)
		} else if (Math.abs(oy) > hy + EPSILON) {
			return null
		}

		const tEnter = Math.max(tMinX, tMinY)
		const tExit = Math.min(tMaxX, tMaxY)
		if (tExit >= -EPSILON && tEnter <= tExit + EPSILON) {
			hitDistance = Math.max(0, tExit)
		}
	}

	if (hitDistance === null || !Number.isFinite(hitDistance)) {
		return null
	}

	const localHitX = localOrigin.x + ux * hitDistance
	const localHitY = localOrigin.y + uy * hitDistance
	const worldHit = rotatePoint(localHitX, localHitY, cx, cy, target.angle)
	return {
		point: worldHit,
		distance: hitDistance
	}
}

function sideNormal(side: WhiteboardBoxSide): WhiteboardPoint {
	switch (side) {
		case "right":
			return { x: 1, y: 0 }
		case "left":
			return { x: -1, y: 0 }
		case "bottom":
			return { x: 0, y: 1 }
		case "top":
			return { x: 0, y: -1 }
	}
}

function isHorizontalSide(side: WhiteboardBoxSide): boolean {
	return side === "left" || side === "right"
}

function pickPreciseAnchorSide(
	binding: WhiteboardArrowBinding | null | undefined
): WhiteboardBoxSide | null {
	if (binding == null || binding.isPrecise !== true) {
		return null
	}
	const dx = binding.normalizedAnchor.x - 0.5
	const dy = binding.normalizedAnchor.y - 0.5
	if (Math.max(Math.abs(dx), Math.abs(dy)) <= 0.1) {
		return null
	}
	if (Math.abs(dx) >= Math.abs(dy)) {
		return dx >= 0 ? "right" : "left"
	}
	return dy >= 0 ? "bottom" : "top"
}

function pickDefaultSides(
	startPoint: WhiteboardPoint,
	endPoint: WhiteboardPoint,
	startBox: WhiteboardBox | null,
	endBox: WhiteboardBox | null
): readonly [WhiteboardBoxSide, WhiteboardBoxSide] {
	const dx = endPoint.x - startPoint.x
	const dy = endPoint.y - startPoint.y

	if (startBox !== null && endBox !== null) {
		const sepHoriz =
			endBox.x >= startBox.x + startBox.width ||
			startBox.x >= endBox.x + endBox.width
		const sepVert =
			endBox.y >= startBox.y + startBox.height ||
			startBox.y >= endBox.y + endBox.height
		if (sepHoriz && !sepVert) {
			return dx >= 0 ? ["right", "left"] : ["left", "right"]
		}
		if (sepVert && !sepHoriz) {
			return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"]
		}
	}

	if (Math.abs(dx) >= Math.abs(dy)) {
		return dx >= 0 ? ["right", "left"] : ["left", "right"]
	}
	return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"]
}

function simplifyOrthogonalPoints(
	rawPoints: ReadonlyArray<WhiteboardPoint>
): ReadonlyArray<WhiteboardPoint> {
	const deduped: Array<WhiteboardPoint> = []
	for (const pt of rawPoints) {
		const prev = deduped[deduped.length - 1]
		if (
			prev === undefined ||
			Math.hypot(pt.x - prev.x, pt.y - prev.y) > 1e-3
		) {
			deduped.push(pt)
		}
	}
	if (deduped.length <= 2) {
		return deduped
	}
	const first = deduped[0]
	if (first === undefined) {
		return []
	}
	const simplified: Array<WhiteboardPoint> = [first]
	for (let i = 1; i < deduped.length - 1; i++) {
		const a = simplified[simplified.length - 1]
		const b = deduped[i]
		const c = deduped[i + 1]
		if (a === undefined || b === undefined || c === undefined) {
			continue
		}
		const sameX = Math.abs(a.x - b.x) < 1e-3 && Math.abs(b.x - c.x) < 1e-3
		const sameY = Math.abs(a.y - b.y) < 1e-3 && Math.abs(b.y - c.y) < 1e-3
		if (!sameX && !sameY) {
			simplified.push(b)
		}
	}
	const last = deduped[deduped.length - 1]
	if (last !== undefined) {
		simplified.push(last)
	}
	return simplified
}

function computePolylineLength(
	points: ReadonlyArray<WhiteboardPoint>
): number {
	let total = 0
	for (let i = 1; i < points.length; i++) {
		const prev = points[i - 1]
		const curr = points[i]
		if (prev !== undefined && curr !== undefined) {
			total += Math.hypot(curr.x - prev.x, curr.y - prev.y)
		}
	}
	return total
}

function findLongestSegmentMidpoint(
	points: ReadonlyArray<WhiteboardPoint>
): WhiteboardPoint {
	const first = points[0] ?? { x: 0, y: 0 }
	if (points.length < 2) {
		return first
	}
	let bestLen = -1
	let bestMid: WhiteboardPoint = first
	for (let i = 1; i < points.length; i++) {
		const a = points[i - 1]
		const b = points[i]
		if (a === undefined || b === undefined) continue
		const segLen = Math.hypot(b.x - a.x, b.y - a.y)
		if (segLen > bestLen) {
			bestLen = segLen
			bestMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
		}
	}
	return bestMid
}

function resolveElbowArrowGeometry(
	arrow: WhiteboardArrowElementType,
	rawStart: WhiteboardPoint,
	rawEnd: WhiteboardPoint,
	startTarget: WhiteboardElement | undefined,
	endTarget: WhiteboardElement | undefined,
	gap: number
): ResolvedWhiteboardArrowGeometry {
	const startBox =
		startTarget !== undefined ? getTargetShapeBox(startTarget) : null
	const endBox = endTarget !== undefined ? getTargetShapeBox(endTarget) : null

	const [defaultStartSide, defaultEndSide] = pickDefaultSides(
		rawStart,
		rawEnd,
		startBox,
		endBox
	)
	const startSide =
		pickPreciseAnchorSide(arrow.startBinding) ?? defaultStartSide
	const endSide = pickPreciseAnchorSide(arrow.endBinding) ?? defaultEndSide

	const sDir = sideNormal(startSide)
	const eDir = sideNormal(endSide)

	const startHit =
		startTarget !== undefined &&
		arrow.startBinding != null &&
		arrow.startBinding.isExact !== true
			? intersectRayWithShapeOutline(startTarget, rawStart, {
					x: rawStart.x + sDir.x * 1000,
					y: rawStart.y + sDir.y * 1000
				})
			: null
	const endHit =
		endTarget !== undefined &&
		arrow.endBinding != null &&
		arrow.endBinding.isExact !== true
			? intersectRayWithShapeOutline(endTarget, rawEnd, {
					x: rawEnd.x + eDir.x * 1000,
					y: rawEnd.y + eDir.y * 1000
				})
			: null

	const startOutline = startHit !== null ? startHit.point : rawStart
	const endOutline = endHit !== null ? endHit.point : rawEnd

	let startGap = startHit !== null ? gap : 0
	let endGap = endHit !== null ? gap : 0

	const oppositeSides = sDir.x === -eDir.x && sDir.y === -eDir.y
	if (oppositeSides && startGap + endGap > 0) {
		const facingDist =
			(endOutline.x - startOutline.x) * sDir.x +
			(endOutline.y - startOutline.y) * sDir.y
		if (facingDist > 0 && startGap + endGap > facingDist - 2) {
			const scale = Math.max(0, (facingDist - 2) / (startGap + endGap))
			startGap *= scale
			endGap *= scale
		}
	}

	const s: WhiteboardPoint = {
		x: startOutline.x + sDir.x * startGap,
		y: startOutline.y + sDir.y * startGap
	}
	const e: WhiteboardPoint = {
		x: endOutline.x + eDir.x * endGap,
		y: endOutline.y + eDir.y * endGap
	}

	const sHoriz = isHorizontalSide(startSide)
	const eHoriz = isHorizontalSide(endSide)
	const rawRoute: Array<WhiteboardPoint> = []

	if (oppositeSides) {
		const forwardDist = (e.x - s.x) * sDir.x + (e.y - s.y) * sDir.y
		if (forwardDist > 0) {
			if (sHoriz) {
				const midX = (s.x + e.x) / 2
				rawRoute.push(s, { x: midX, y: s.y }, { x: midX, y: e.y }, e)
			} else {
				const midY = (s.y + e.y) / 2
				rawRoute.push(s, { x: s.x, y: midY }, { x: e.x, y: midY }, e)
			}
		} else if (sHoriz) {
			const sStub = { x: s.x + sDir.x * ELBOW_CLEARANCE, y: s.y }
			const eStub = { x: e.x + eDir.x * ELBOW_CLEARANCE, y: e.y }
			const sTop = startBox !== null ? startBox.y : s.y
			const sBottom = startBox !== null ? startBox.y + startBox.height : s.y
			const eTop = endBox !== null ? endBox.y : e.y
			const eBottom = endBox !== null ? endBox.y + endBox.height : e.y
			let routeY: number
			if (eTop > sBottom + 4) {
				routeY = (sBottom + eTop) / 2
			} else if (sTop > eBottom + 4) {
				routeY = (eBottom + sTop) / 2
			} else {
				const above = Math.min(sTop, eTop) - ELBOW_CLEARANCE
				const below = Math.max(sBottom, eBottom) + ELBOW_CLEARANCE
				const midRef = (s.y + e.y) / 2
				routeY =
					Math.abs(midRef - above) <= Math.abs(below - midRef) ? above : below
			}
			rawRoute.push(
				s,
				sStub,
				{ x: sStub.x, y: routeY },
				{ x: eStub.x, y: routeY },
				eStub,
				e
			)
		} else {
			const sStub = { x: s.x, y: s.y + sDir.y * ELBOW_CLEARANCE }
			const eStub = { x: e.x, y: e.y + eDir.y * ELBOW_CLEARANCE }
			const sLeft = startBox !== null ? startBox.x : s.x
			const sRight = startBox !== null ? startBox.x + startBox.width : s.x
			const eLeft = endBox !== null ? endBox.x : e.x
			const eRight = endBox !== null ? endBox.x + endBox.width : e.x
			let routeX: number
			if (eLeft > sRight + 4) {
				routeX = (sRight + eLeft) / 2
			} else if (sLeft > eRight + 4) {
				routeX = (eRight + sLeft) / 2
			} else {
				const left = Math.min(sLeft, eLeft) - ELBOW_CLEARANCE
				const right = Math.max(sRight, eRight) + ELBOW_CLEARANCE
				const midRef = (s.x + e.x) / 2
				routeX =
					Math.abs(midRef - left) <= Math.abs(right - midRef) ? left : right
			}
			rawRoute.push(
				s,
				sStub,
				{ x: routeX, y: sStub.y },
				{ x: routeX, y: eStub.y },
				eStub,
				e
			)
		}
	} else if (startSide === endSide) {
		if (sHoriz) {
			const outerX =
				sDir.x > 0
					? Math.max(s.x, e.x) + ELBOW_CLEARANCE
					: Math.min(s.x, e.x) - ELBOW_CLEARANCE
			rawRoute.push(s, { x: outerX, y: s.y }, { x: outerX, y: e.y }, e)
		} else {
			const outerY =
				sDir.y > 0
					? Math.max(s.y, e.y) + ELBOW_CLEARANCE
					: Math.min(s.y, e.y) - ELBOW_CLEARANCE
			rawRoute.push(s, { x: s.x, y: outerY }, { x: e.x, y: outerY }, e)
		}
	} else if (sHoriz && !eHoriz) {
		const canDirectL =
			(e.x - s.x) * sDir.x > 0 && (s.y - e.y) * eDir.y > 0
		if (canDirectL) {
			rawRoute.push(s, { x: e.x, y: s.y }, e)
		} else {
			const sStub = { x: s.x + sDir.x * ELBOW_CLEARANCE, y: s.y }
			const eStub = { x: e.x, y: e.y + eDir.y * ELBOW_CLEARANCE }
			rawRoute.push(s, sStub, { x: sStub.x, y: eStub.y }, eStub, e)
		}
	} else {
		const canDirectL =
			(e.y - s.y) * sDir.y > 0 && (s.x - e.x) * eDir.x > 0
		if (canDirectL) {
			rawRoute.push(s, { x: s.x, y: e.y }, e)
		} else {
			const sStub = { x: s.x, y: s.y + sDir.y * ELBOW_CLEARANCE }
			const eStub = { x: e.x + eDir.x * ELBOW_CLEARANCE, y: e.y }
			rawRoute.push(s, sStub, { x: eStub.x, y: sStub.y }, eStub, e)
		}
	}

	const simplified = simplifyOrthogonalPoints(rawRoute)
	const points = simplified.length >= 2 ? simplified : [s, e]
	const p0 = points[0] ?? s
	const p1 = points[1] ?? e
	const pPrev = points[points.length - 2] ?? s
	const pLast = points[points.length - 1] ?? e

	const startAngle =
		Math.hypot(p0.x - p1.x, p0.y - p1.y) > EPSILON
			? Math.atan2(p0.y - p1.y, p0.x - p1.x)
			: Math.atan2(-sDir.y, -sDir.x)
	const endAngle =
		Math.hypot(pLast.x - pPrev.x, pLast.y - pPrev.y) > EPSILON
			? Math.atan2(pLast.y - pPrev.y, pLast.x - pPrev.x)
			: Math.atan2(-eDir.y, -eDir.x)

	const pathD = points
		.map((pt, idx) => `${idx === 0 ? "M" : "L"} ${fmt(pt.x)} ${fmt(pt.y)}`)
		.join(" ")

	return {
		kind: "elbow",
		pathD,
		points,
		startPoint: p0,
		endPoint: pLast,
		startAngle,
		endAngle,
		labelPoint: findLongestSegmentMidpoint(points),
		shaftLength: computePolylineLength(points)
	}
}

export function resolveWhiteboardArrowGeometry(
	arrow: WhiteboardArrowElementType,
	elementsById?: ReadonlyMap<string, WhiteboardElement>
): ResolvedWhiteboardArrowGeometry {
	const firstPt = arrow.points[0] ?? [0, 0]
	const lastPt = arrow.points[arrow.points.length - 1] ?? [
		arrow.width,
		arrow.height
	]

	const startTarget =
		arrow.startBinding != null
			? elementsById?.get(arrow.startBinding.targetId)
			: undefined
	const endTarget =
		arrow.endBinding != null
			? elementsById?.get(arrow.endBinding.targetId)
			: undefined

	const rawStart: WhiteboardPoint =
		startTarget !== undefined && arrow.startBinding != null
			? resolveBoundAnchorPoint(startTarget, arrow.startBinding)
			: {
					x: Number.isFinite(arrow.x + firstPt[0]) ? arrow.x + firstPt[0] : 0,
					y: Number.isFinite(arrow.y + firstPt[1]) ? arrow.y + firstPt[1] : 0
				}

	const rawEnd: WhiteboardPoint =
		endTarget !== undefined && arrow.endBinding != null
			? resolveBoundAnchorPoint(endTarget, arrow.endBinding)
			: {
					x: Number.isFinite(arrow.x + lastPt[0]) ? arrow.x + lastPt[0] : 0,
					y: Number.isFinite(arrow.y + lastPt[1]) ? arrow.y + lastPt[1] : 0
				}

	const safeStrokeWidth = Number.isFinite(arrow.strokeWidth)
		? Math.max(0, arrow.strokeWidth)
		: 2
	const gap = 6 + safeStrokeWidth / 2
	const explicitKind = arrow.kind ?? "straight"

	if (explicitKind === "elbow") {
		return resolveElbowArrowGeometry(
			arrow,
			rawStart,
			rawEnd,
			startTarget,
			endTarget,
			gap
		)
	}

	const rawDx = rawEnd.x - rawStart.x
	const rawDy = rawEnd.y - rawStart.y
	const rawLen = Math.hypot(rawDx, rawDy)

	const rawBend =
		arrow.bend !== undefined && Number.isFinite(arrow.bend)
			? arrow.bend
			: explicitKind === "arc"
				? Math.min(
						48,
						Math.max(16, (Number.isFinite(rawLen) ? rawLen : 0) * 0.18)
					)
				: 0

	const useArc =
		(explicitKind === "arc" && Math.abs(rawBend) >= 1) ||
		Math.abs(rawBend) >= ARROW_BEND_THRESHOLD

	if (useArc && Number.isFinite(rawLen) && rawLen > EPSILON) {
		// Left-of-travel unit normal in screen coords (+y down): +bend curves toward (dy, -dx).
		const normalX = rawDy / rawLen
		const normalY = -rawDx / rawLen
		const midX = (rawStart.x + rawEnd.x) / 2
		const midY = (rawStart.y + rawEnd.y) / 2
		const ctrl: WhiteboardPoint = {
			x: midX + normalX * (rawBend * 2),
			y: midY + normalY * (rawBend * 2)
		}

		let clippedStart = rawStart
		if (
			startTarget !== undefined &&
			arrow.startBinding != null &&
			arrow.startBinding.isExact !== true
		) {
			const hit = intersectRayWithShapeOutline(startTarget, rawStart, ctrl)
			const dCtrl = Math.hypot(ctrl.x - rawStart.x, ctrl.y - rawStart.y)
			if (hit !== null && Number.isFinite(dCtrl) && dCtrl > EPSILON) {
				const ux = (ctrl.x - rawStart.x) / dCtrl
				const uy = (ctrl.y - rawStart.y) / dCtrl
				const maxExtra = Math.max(0, dCtrl - hit.distance - 2)
				const effGap = Math.min(gap, maxExtra)
				clippedStart = {
					x: hit.point.x + ux * effGap,
					y: hit.point.y + uy * effGap
				}
			}
		}

		let clippedEnd = rawEnd
		if (
			endTarget !== undefined &&
			arrow.endBinding != null &&
			arrow.endBinding.isExact !== true
		) {
			const hit = intersectRayWithShapeOutline(endTarget, rawEnd, ctrl)
			const dCtrl = Math.hypot(ctrl.x - rawEnd.x, ctrl.y - rawEnd.y)
			if (hit !== null && Number.isFinite(dCtrl) && dCtrl > EPSILON) {
				const ux = (ctrl.x - rawEnd.x) / dCtrl
				const uy = (ctrl.y - rawEnd.y) / dCtrl
				const maxExtra = Math.max(0, dCtrl - hit.distance - 2)
				const effGap = Math.min(gap, maxExtra)
				clippedEnd = {
					x: hit.point.x + ux * effGap,
					y: hit.point.y + uy * effGap
				}
			}
		}

		const sampled: Array<WhiteboardPoint> = []
		for (let i = 0; i <= ARC_SAMPLE_SEGMENTS; i++) {
			const t = i / ARC_SAMPLE_SEGMENTS
			const inv = 1 - t
			sampled.push({
				x:
					inv * inv * clippedStart.x +
					2 * inv * t * ctrl.x +
					t * t * clippedEnd.x,
				y:
					inv * inv * clippedStart.y +
					2 * inv * t * ctrl.y +
					t * t * clippedEnd.y
			})
		}

		const startAngle = Math.atan2(
			clippedStart.y - ctrl.y,
			clippedStart.x - ctrl.x
		)
		const endAngle = Math.atan2(clippedEnd.y - ctrl.y, clippedEnd.x - ctrl.x)
		const labelPoint: WhiteboardPoint = {
			x: 0.25 * clippedStart.x + 0.5 * ctrl.x + 0.25 * clippedEnd.x,
			y: 0.25 * clippedStart.y + 0.5 * ctrl.y + 0.25 * clippedEnd.y
		}

		return {
			kind: "arc",
			pathD: `M ${fmt(clippedStart.x)} ${fmt(clippedStart.y)} Q ${fmt(ctrl.x)} ${fmt(ctrl.y)} ${fmt(clippedEnd.x)} ${fmt(clippedEnd.y)}`,
			points: sampled,
			startPoint: clippedStart,
			endPoint: clippedEnd,
			startAngle,
			endAngle,
			labelPoint,
			shaftLength: computePolylineLength(sampled),
			controlPoint: ctrl
		}
	}

	let clippedStart = rawStart
	let clippedEnd = rawEnd

	if (Number.isFinite(rawLen) && rawLen > EPSILON) {
		const ux = rawDx / rawLen
		const uy = rawDy / rawLen

		const startHit =
			startTarget !== undefined &&
			arrow.startBinding != null &&
			arrow.startBinding.isExact !== true
				? intersectRayWithShapeOutline(startTarget, rawStart, rawEnd)
				: null
		const endHit =
			endTarget !== undefined &&
			arrow.endBinding != null &&
			arrow.endBinding.isExact !== true
				? intersectRayWithShapeOutline(endTarget, rawEnd, rawStart)
				: null

		const startHitDist = startHit !== null ? startHit.distance : 0
		const endHitDist = endHit !== null ? endHit.distance : 0
		const remaining = rawLen - startHitDist - endHitDist

		if (remaining > 2) {
			const reqStartGap = startHit !== null ? gap : 0
			const reqEndGap = endHit !== null ? gap : 0
			const totalReqGap = reqStartGap + reqEndGap
			const gapScale =
				totalReqGap > remaining - 2 && totalReqGap > 0
					? Math.max(0, (remaining - 2) / totalReqGap)
					: 1
			const startOrigin = startHit !== null ? startHit.point : rawStart
			const endOrigin = endHit !== null ? endHit.point : rawEnd
			clippedStart = {
				x: startOrigin.x + ux * reqStartGap * gapScale,
				y: startOrigin.y + uy * reqStartGap * gapScale
			}
			clippedEnd = {
				x: endOrigin.x - ux * reqEndGap * gapScale,
				y: endOrigin.y - uy * reqEndGap * gapScale
			}
		} else if (remaining > 0) {
			clippedStart = startHit !== null ? startHit.point : rawStart
			clippedEnd = endHit !== null ? endHit.point : rawEnd
		}
	}

	const segDx = clippedEnd.x - clippedStart.x
	const segDy = clippedEnd.y - clippedStart.y
	const shaftLength = Math.hypot(segDx, segDy)
	const endAngle =
		shaftLength > EPSILON
			? Math.atan2(segDy, segDx)
			: Math.atan2(rawDy, rawDx)
	const startAngle =
		shaftLength > EPSILON
			? Math.atan2(-segDy, -segDx)
			: Math.atan2(-rawDy, -rawDx)

	return {
		kind: "straight",
		pathD: `M ${fmt(clippedStart.x)} ${fmt(clippedStart.y)} L ${fmt(clippedEnd.x)} ${fmt(clippedEnd.y)}`,
		points: [clippedStart, clippedEnd],
		startPoint: clippedStart,
		endPoint: clippedEnd,
		startAngle,
		endAngle,
		labelPoint: {
			x: (clippedStart.x + clippedEnd.x) / 2,
			y: (clippedStart.y + clippedEnd.y) / 2
		},
		shaftLength
	}
}

export function isWhiteboardArrowheadFilled(
	kind: WhiteboardArrowhead
): boolean {
	return kind === "triangle" || kind === "dot"
}

export function buildWhiteboardArrowheadPath(
	tipX: number,
	tipY: number,
	angleRad: number,
	kind: WhiteboardArrowhead,
	strokeWidth: number
): string {
	if (
		!Number.isFinite(tipX) ||
		!Number.isFinite(tipY) ||
		!Number.isFinite(angleRad)
	) {
		return ""
	}
	const safeStroke = Number.isFinite(strokeWidth) ? Math.max(1, strokeWidth) : 2
	switch (kind) {
		case "arrow": {
			const size = Math.max(10, safeStroke * 4.5)
			const spread = Math.PI / 6.5
			const leftX = tipX - size * Math.cos(angleRad + spread)
			const leftY = tipY - size * Math.sin(angleRad + spread)
			const rightX = tipX - size * Math.cos(angleRad - spread)
			const rightY = tipY - size * Math.sin(angleRad - spread)
			return `M ${fmt(leftX)} ${fmt(leftY)} L ${fmt(tipX)} ${fmt(tipY)} L ${fmt(rightX)} ${fmt(rightY)}`
		}
		case "triangle": {
			const size = Math.max(10, safeStroke * 4.5)
			const spread = Math.PI / 6.5
			const leftX = tipX - size * Math.cos(angleRad + spread)
			const leftY = tipY - size * Math.sin(angleRad + spread)
			const rightX = tipX - size * Math.cos(angleRad - spread)
			const rightY = tipY - size * Math.sin(angleRad - spread)
			return `M ${fmt(tipX)} ${fmt(tipY)} L ${fmt(leftX)} ${fmt(leftY)} L ${fmt(rightX)} ${fmt(rightY)} Z`
		}
		case "bar": {
			const half = Math.max(6, safeStroke * 3)
			const perpX = -Math.sin(angleRad) * half
			const perpY = Math.cos(angleRad) * half
			return `M ${fmt(tipX - perpX)} ${fmt(tipY - perpY)} L ${fmt(tipX + perpX)} ${fmt(tipY + perpY)}`
		}
		case "dot": {
			const r = Math.max(3.5, safeStroke * 1.8)
			const twoR = round2(r * 2)
			return `M ${fmt(tipX - r)} ${fmt(tipY)} a ${fmt(r)} ${fmt(r)} 0 1 0 ${twoR} 0 a ${fmt(r)} ${fmt(r)} 0 1 0 ${-twoR} 0 Z`
		}
	}
}

export function getWhiteboardElementBounds(
	element: WhiteboardElement,
	elementsById?: ReadonlyMap<string, WhiteboardElement>
): WhiteboardBox {
	const rotateBox = (box: WhiteboardBox, angleDeg: number): WhiteboardBox => {
		if (angleDeg === 0 || !Number.isFinite(angleDeg)) {
			return box
		}
		const cx = box.x + box.width / 2
		const cy = box.y + box.height / 2
		const corners = [
			rotatePoint(box.x, box.y, cx, cy, angleDeg),
			rotatePoint(box.x + box.width, box.y, cx, cy, angleDeg),
			rotatePoint(box.x + box.width, box.y + box.height, cx, cy, angleDeg),
			rotatePoint(box.x, box.y + box.height, cx, cy, angleDeg)
		]
		let rMinX = Number.POSITIVE_INFINITY
		let rMinY = Number.POSITIVE_INFINITY
		let rMaxX = Number.NEGATIVE_INFINITY
		let rMaxY = Number.NEGATIVE_INFINITY
		for (const c of corners) {
			if (c.x < rMinX) rMinX = c.x
			if (c.y < rMinY) rMinY = c.y
			if (c.x > rMaxX) rMaxX = c.x
			if (c.y > rMaxY) rMaxY = c.y
		}
		return {
			x: rMinX,
			y: rMinY,
			width: Math.max(1, rMaxX - rMinX),
			height: Math.max(1, rMaxY - rMinY)
		}
	}
	switch (element.type) {
		case "freedraw":
		case "line": {
			if (element.points.length === 0) {
				return rotateBox(
					{
						x: element.x,
						y: element.y,
						width: Math.max(1, element.width),
						height: Math.max(1, element.height)
					},
					element.angle
				)
			}
			let minX = Number.POSITIVE_INFINITY
			let minY = Number.POSITIVE_INFINITY
			let maxX = Number.NEGATIVE_INFINITY
			let maxY = Number.NEGATIVE_INFINITY
			for (const pt of element.points) {
				const px = element.x + pt[0]
				const py = element.y + pt[1]
				if (px < minX) minX = px
				if (py < minY) minY = py
				if (px > maxX) maxX = px
				if (py > maxY) maxY = py
			}
			return rotateBox(
				{
					x: minX,
					y: minY,
					width: Math.max(1, maxX - minX),
					height: Math.max(1, maxY - minY)
				},
				element.angle
			)
		}
		case "arrow": {
			const geo = resolveWhiteboardArrowGeometry(element, elementsById)
			if (geo.points.length === 0) {
				return {
					x: element.x,
					y: element.y,
					width: Math.max(1, element.width),
					height: Math.max(1, element.height)
				}
			}
			let minX = Number.POSITIVE_INFINITY
			let minY = Number.POSITIVE_INFINITY
			let maxX = Number.NEGATIVE_INFINITY
			let maxY = Number.NEGATIVE_INFINITY
			for (const pt of geo.points) {
				if (pt.x < minX) minX = pt.x
				if (pt.y < minY) minY = pt.y
				if (pt.x > maxX) maxX = pt.x
				if (pt.y > maxY) maxY = pt.y
			}
			return {
				x: minX,
				y: minY,
				width: Math.max(1, maxX - minX),
				height: Math.max(1, maxY - minY)
			}
		}
		case "rectangle":
		case "diamond":
		case "ellipse":
		case "text":
			return rotateBox(
				{
					x: element.x,
					y: element.y,
					width: Math.max(1, element.width),
					height: Math.max(1, element.height)
				},
				element.angle
			)
	}
}

function distPointToSegment(
	px: number,
	py: number,
	ax: number,
	ay: number,
	bx: number,
	by: number
): number {
	const abx = bx - ax
	const aby = by - ay
	const lenSq = abx * abx + aby * aby
	if (lenSq <= EPSILON * EPSILON) {
		return Math.hypot(px - ax, py - ay)
	}
	const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq))
	return Math.hypot(px - (ax + t * abx), py - (ay + t * aby))
}

function cross2D(
	ox: number,
	oy: number,
	px: number,
	py: number,
	qx: number,
	qy: number
): number {
	return (px - ox) * (qy - oy) - (py - oy) * (qx - ox)
}

function segmentsProperlyIntersect(
	ax: number,
	ay: number,
	bx: number,
	by: number,
	cx: number,
	cy: number,
	dx: number,
	dy: number
): boolean {
	const d1 = cross2D(ax, ay, bx, by, cx, cy)
	const d2 = cross2D(ax, ay, bx, by, dx, dy)
	const d3 = cross2D(cx, cy, dx, dy, ax, ay)
	const d4 = cross2D(cx, cy, dx, dy, bx, by)
	return (
		((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
		((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
	)
}

function segmentToSegmentDistance(
	ax: number,
	ay: number,
	bx: number,
	by: number,
	cx: number,
	cy: number,
	dx: number,
	dy: number
): number {
	if (segmentsProperlyIntersect(ax, ay, bx, by, cx, cy, dx, dy)) {
		return 0
	}
	return Math.min(
		distPointToSegment(ax, ay, cx, cy, dx, dy),
		distPointToSegment(bx, by, cx, cy, dx, dy),
		distPointToSegment(cx, cy, ax, ay, bx, by),
		distPointToSegment(dx, dy, ax, ay, bx, by)
	)
}

function getElementPolylinePagePoints(
	element: Extract<
		WhiteboardElement,
		{ readonly type: "freedraw" | "line" | "arrow" }
	>,
	elementsById?: ReadonlyMap<string, WhiteboardElement>
): ReadonlyArray<WhiteboardPoint> {
	if (element.type === "arrow") {
		return resolveWhiteboardArrowGeometry(element, elementsById).points
	}
	const raw = element.points.map((pt): WhiteboardPoint => ({
		x: element.x + pt[0],
		y: element.y + pt[1]
	}))
	if (element.angle === 0 || raw.length === 0) {
		return raw
	}
	const box = getWhiteboardElementBounds(element, elementsById)
	const cx = box.x + box.width / 2
	const cy = box.y + box.height / 2
	return raw.map((pt) => rotatePoint(pt.x, pt.y, cx, cy, element.angle))
}

export function hitTestWhiteboardElement(
	element: WhiteboardElement,
	px: number,
	py: number,
	margin: number,
	elementsById?: ReadonlyMap<string, WhiteboardElement>
): boolean {
	if (!Number.isFinite(px) || !Number.isFinite(py)) {
		return false
	}
	const safeMargin = Number.isFinite(margin) ? Math.max(0, margin) : 0

	if (
		element.type === "freedraw" ||
		element.type === "line" ||
		element.type === "arrow"
	) {
		const pts = getElementPolylinePagePoints(element, elementsById)
		if (pts.length === 0) {
			return false
		}
		const tol = safeMargin + element.strokeWidth / 2
		const first = pts[0]
		if (pts.length === 1 && first !== undefined) {
			return Math.hypot(px - first.x, py - first.y) <= tol
		}
		for (let i = 1; i < pts.length; i++) {
			const a = pts[i - 1]
			const b = pts[i]
			if (
				a !== undefined &&
				b !== undefined &&
				distPointToSegment(px, py, a.x, a.y, b.x, b.y) <= tol
			) {
				return true
			}
		}
		return false
	}

	const w = Math.max(1, element.width)
	const h = Math.max(1, element.height)
	const cx = element.x + w / 2
	const cy = element.y + h / 2
	const testPt = rotatePoint(px, py, cx, cy, -element.angle)

	if (element.type === "rectangle" || element.type === "text") {
		return (
			testPt.x >= element.x - safeMargin &&
			testPt.x <= element.x + w + safeMargin &&
			testPt.y >= element.y - safeMargin &&
			testPt.y <= element.y + h + safeMargin
		)
	}

	const rx = w / 2 + safeMargin
	const ry = h / 2 + safeMargin
	const dx = testPt.x - cx
	const dy = testPt.y - cy

	if (element.type === "ellipse") {
		return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1
	}

	return Math.abs(dx) / rx + Math.abs(dy) / ry <= 1
}

function segmentIntersectsBox(
	ax: number,
	ay: number,
	bx: number,
	by: number,
	minX: number,
	minY: number,
	maxX: number,
	maxY: number
): boolean {
	let t0 = 0
	let t1 = 1
	const dx = bx - ax
	const dy = by - ay

	const clip = (p: number, q: number): boolean => {
		if (Math.abs(p) <= EPSILON) {
			return q >= 0
		}
		const r = q / p
		if (p < 0) {
			if (r > t1) return false
			if (r > t0) t0 = r
		} else {
			if (r < t0) return false
			if (r < t1) t1 = r
		}
		return true
	}

	return (
		clip(-dx, ax - minX) &&
		clip(dx, maxX - ax) &&
		clip(-dy, ay - minY) &&
		clip(dy, maxY - ay)
	)
}

export function segmentIntersectsWhiteboardElement(
	element: WhiteboardElement,
	ax: number,
	ay: number,
	bx: number,
	by: number,
	margin: number,
	elementsById?: ReadonlyMap<string, WhiteboardElement>
): boolean {
	if (
		!Number.isFinite(ax) ||
		!Number.isFinite(ay) ||
		!Number.isFinite(bx) ||
		!Number.isFinite(by)
	) {
		return false
	}
	const safeMargin = Number.isFinite(margin) ? Math.max(0, margin) : 0

	if (
		hitTestWhiteboardElement(element, ax, ay, safeMargin, elementsById) ||
		hitTestWhiteboardElement(element, bx, by, safeMargin, elementsById)
	) {
		return true
	}

	if (
		element.type === "freedraw" ||
		element.type === "line" ||
		element.type === "arrow"
	) {
		const pts = getElementPolylinePagePoints(element, elementsById)
		if (pts.length === 0) {
			return false
		}
		const tol = safeMargin + element.strokeWidth / 2
		const first = pts[0]
		if (pts.length === 1 && first !== undefined) {
			return distPointToSegment(first.x, first.y, ax, ay, bx, by) <= tol
		}
		for (let i = 1; i < pts.length; i++) {
			const p0 = pts[i - 1]
			const p1 = pts[i]
			if (
				p0 !== undefined &&
				p1 !== undefined &&
				segmentToSegmentDistance(ax, ay, bx, by, p0.x, p0.y, p1.x, p1.y) <= tol
			) {
				return true
			}
		}
		return false
	}

	const w = Math.max(1, element.width)
	const h = Math.max(1, element.height)
	const cx = element.x + w / 2
	const cy = element.y + h / 2
	const aLocal = rotatePoint(ax, ay, cx, cy, -element.angle)
	const bLocal = rotatePoint(bx, by, cx, cy, -element.angle)

	if (element.type === "rectangle" || element.type === "text") {
		return segmentIntersectsBox(
			aLocal.x,
			aLocal.y,
			bLocal.x,
			bLocal.y,
			element.x - safeMargin,
			element.y - safeMargin,
			element.x + w + safeMargin,
			element.y + h + safeMargin
		)
	}

	const rx = w / 2 + safeMargin
	const ry = h / 2 + safeMargin

	if (element.type === "ellipse") {
		const nax = (aLocal.x - cx) / rx
		const nay = (aLocal.y - cy) / ry
		const nbx = (bLocal.x - cx) / rx
		const nby = (bLocal.y - cy) / ry
		return distPointToSegment(0, 0, nax, nay, nbx, nby) <= 1
	}

	const ox = aLocal.x - cx
	const oy = aLocal.y - cy
	const dx = bLocal.x - aLocal.x
	const dy = bLocal.y - aLocal.y
	const planes: ReadonlyArray<readonly [number, number]> = [
		[1 / rx, 1 / ry],
		[1 / rx, -1 / ry],
		[-1 / rx, 1 / ry],
		[-1 / rx, -1 / ry]
	]
	let tEnter = 0
	let tExit = 1
	for (const [nx, ny] of planes) {
		const num = 1 - (nx * ox + ny * oy)
		const den = nx * dx + ny * dy
		if (Math.abs(den) <= EPSILON) {
			if (num < 0) return false
		} else if (den > 0) {
			const t = num / den
			if (t < tExit) tExit = t
		} else {
			const t = num / den
			if (t > tEnter) tEnter = t
		}
		if (tEnter > tExit) return false
	}
	return tEnter <= tExit
}

export function computeWhiteboardContentBounds(
	elements: ReadonlyArray<WhiteboardElement>
): WhiteboardBox | null {
	if (elements.length === 0) {
		return null
	}
	const elementsById = createWhiteboardElementsMap(elements)
	let minX = Number.POSITIVE_INFINITY
	let minY = Number.POSITIVE_INFINITY
	let maxX = Number.NEGATIVE_INFINITY
	let maxY = Number.NEGATIVE_INFINITY
	for (const el of elements) {
		const b = getWhiteboardElementBounds(el, elementsById)
		const right = b.x + b.width
		const bottom = b.y + b.height
		if (
			!Number.isFinite(b.x) ||
			!Number.isFinite(b.y) ||
			!Number.isFinite(b.width) ||
			!Number.isFinite(b.height) ||
			!Number.isFinite(right) ||
			!Number.isFinite(bottom)
		) {
			continue
		}
		if (b.x < minX) minX = b.x
		if (b.y < minY) minY = b.y
		if (right > maxX) maxX = right
		if (bottom > maxY) maxY = bottom
	}
	if (
		!Number.isFinite(minX) ||
		!Number.isFinite(minY) ||
		!Number.isFinite(maxX) ||
		!Number.isFinite(maxY)
	) {
		return null
	}
	return {
		x: minX,
		y: minY,
		width: Math.max(1, maxX - minX),
		height: Math.max(1, maxY - minY)
	}
}

export function computeWhiteboardFitView(
	elements: ReadonlyArray<WhiteboardElement>,
	viewportWidth: number,
	viewportHeight: number,
	padding = 72
): WhiteboardView {
	if (
		elements.length === 0 ||
		!Number.isFinite(viewportWidth) ||
		!Number.isFinite(viewportHeight) ||
		viewportWidth <= 0 ||
		viewportHeight <= 0
	) {
		return { x: 0, y: 0, zoom: 1 }
	}
	const bounds = computeWhiteboardContentBounds(elements)
	if (bounds === null) {
		return { x: 0, y: 0, zoom: 1 }
	}
	const safePadding = Number.isFinite(padding) ? Math.max(0, padding) : 72
	const availWidth = Math.max(1, viewportWidth - safePadding * 2)
	const availHeight = Math.max(1, viewportHeight - safePadding * 2)
	const rawZoom = Math.min(availWidth / bounds.width, availHeight / bounds.height)
	if (!Number.isFinite(rawZoom)) {
		return { x: 0, y: 0, zoom: 1 }
	}
	const maxFitZoom = Math.min(1, WHITEBOARD_ZOOM_MAX)
	const clampedZoom = Math.min(
		maxFitZoom,
		Math.max(WHITEBOARD_ZOOM_MIN, rawZoom)
	)
	const zoom = round2(clampedZoom)
	const contentCenterX = bounds.x + bounds.width / 2
	const contentCenterY = bounds.y + bounds.height / 2
	const x = normalizeZero(Math.round(viewportWidth / 2 - contentCenterX * zoom))
	const y = normalizeZero(Math.round(viewportHeight / 2 - contentCenterY * zoom))
	if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(zoom)) {
		return { x: 0, y: 0, zoom: 1 }
	}
	return { x, y, zoom }
}
