import type {
	AchievementBadgeId,
	AvatarAccessoryId,
	AvatarFrameId
} from "@ahademy/domain"
import { toSvgSafeId } from "@ahademy/ui"
import { useId } from "react"

const BADGE_SURFACE_CLASSES = {
	"backward-chain-initiate": {
		padBg: "bg-sky-50 dark:bg-sky-950/55",
		unlockedRing: "ring-2 ring-sky-500/70 dark:ring-sky-400/70",
		lockedRing: "ring-1 ring-sky-300/70 dark:ring-sky-800/70"
	},
	"counterfactual-thinker": {
		padBg: "bg-violet-50 dark:bg-violet-950/55",
		unlockedRing: "ring-2 ring-violet-500/70 dark:ring-violet-400/70",
		lockedRing: "ring-1 ring-violet-300/70 dark:ring-violet-800/70"
	},
	"mistake-repair-champion": {
		padBg: "bg-emerald-50 dark:bg-emerald-950/55",
		unlockedRing: "ring-2 ring-emerald-500/70 dark:ring-emerald-400/70",
		lockedRing: "ring-1 ring-emerald-300/70 dark:ring-emerald-800/70"
	},
	"mock-exam-finisher": {
		padBg: "bg-amber-50 dark:bg-amber-950/55",
		unlockedRing: "ring-2 ring-amber-500/80 dark:ring-amber-400/75",
		lockedRing: "ring-1 ring-amber-300/70 dark:ring-amber-800/70"
	},
	"backward-hint-mentor": {
		padBg: "bg-orange-50 dark:bg-orange-950/55",
		unlockedRing: "ring-2 ring-orange-500/75 dark:ring-orange-400/70",
		lockedRing: "ring-1 ring-orange-300/70 dark:ring-orange-800/70"
	},
	"approved-analogy-author": {
		padBg: "bg-rose-50 dark:bg-rose-950/55",
		unlockedRing: "ring-2 ring-rose-500/75 dark:ring-rose-400/70",
		lockedRing: "ring-1 ring-rose-300/70 dark:ring-rose-800/70"
	},
	"verified-teacher": {
		padBg: "bg-blue-50 dark:bg-blue-950/55",
		unlockedRing: "ring-2 ring-blue-600/75 dark:ring-blue-400/75",
		lockedRing: "ring-1 ring-blue-300/70 dark:ring-blue-800/70"
	}
} as const satisfies Record<
	AchievementBadgeId,
	{
		readonly padBg: string
		readonly unlockedRing: string
		readonly lockedRing: string
	}
>

export function AchievementBadgeEmblem({
	badgeId,
	unlocked,
	size = "md"
}: {
	readonly badgeId: AchievementBadgeId
	readonly unlocked: boolean
	readonly size?: "xs" | "sm" | "md" | undefined
}) {
	const sizeClass =
		size === "xs" ? "size-5" : size === "sm" ? "size-9" : "size-12"
	const surface = BADGE_SURFACE_CLASSES[badgeId]

	return (
		<div
			data-slot="achievement-badge-emblem"
			data-badge-id={badgeId}
			data-unlocked={unlocked ? "true" : "false"}
			data-style="illustrated-emblem"
			className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${sizeClass} ${surface.padBg} ${
				unlocked ? surface.unlockedRing : surface.lockedRing
			}`}
		>
			<svg
				viewBox="0 0 56 56"
				fill="none"
				className={`size-[86%] transition-opacity duration-200 ${
					unlocked ? "opacity-100" : "opacity-85 saturate-[0.86]"
				}`}
				aria-hidden="true"
			>
				{badgeId === "backward-chain-initiate" && (
					<g>
						<path
							d="M28 19 L17.5 34.5"
							stroke="#2563EB"
							strokeWidth="3.2"
							strokeLinecap="round"
						/>
						<path
							d="M28 19 L38.5 34.5"
							stroke="#0EA5E9"
							strokeWidth="3.2"
							strokeLinecap="round"
						/>
						<path
							d="M21 25.5 L28 18 L30 27"
							stroke="#2563EB"
							strokeWidth="2.4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<rect
							x="9.5"
							y="33.5"
							width="14.5"
							height="11.5"
							rx="3.5"
							fill="#10B981"
						/>
						<path
							d="M17 33.5 H20.5 A3.5 3.5 0 0 1 24 37 V41.5 A3.5 3.5 0 0 1 20.5 45 H17 V33.5 Z"
							fill="#059669"
						/>
						<circle cx="14" cy="39.2" r="2" fill="#ECFDF5" />
						<rect
							x="32"
							y="33.5"
							width="14.5"
							height="11.5"
							rx="3.5"
							fill="#8B5CF6"
						/>
						<path
							d="M39.5 33.5 H43 A3.5 3.5 0 0 1 46.5 37 V41.5 A3.5 3.5 0 0 1 43 45 H39.5 V33.5 Z"
							fill="#7C3AED"
						/>
						<circle cx="36.5" cy="39.2" r="2" fill="#F5F3FF" />
						<circle cx="28" cy="17.5" r="8.5" fill="#F97316" />
						<path
							d="M28 9 A8.5 8.5 0 0 1 28 26 Z"
							fill="#EA580C"
						/>
						<polygon
							points="28,11.8 29.7,15.3 33.6,15.8 30.8,18.5 31.5,22.3 28,20.5 24.5,22.3 25.2,18.5 22.4,15.8 26.3,15.3"
							fill="#FEF08A"
						/>
					</g>
				)}

				{badgeId === "counterfactual-thinker" && (
					<g>
						<path
							d="M28 45 V29"
							stroke="#6D28D9"
							strokeWidth="4"
							strokeLinecap="round"
						/>
						<path
							d="M28 29 L15 16.5"
							stroke="#F97316"
							strokeWidth="3.8"
							strokeLinecap="round"
						/>
						<path
							d="M14.5 23.5 V16 H22"
							stroke="#EA580C"
							strokeWidth="3.4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<path
							d="M28 29 L41 16.5"
							stroke="#06B6D4"
							strokeWidth="3.8"
							strokeLinecap="round"
						/>
						<path
							d="M34 16 H41.5 V23.5"
							stroke="#0284C7"
							strokeWidth="3.4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<polygon
							points="28,20 36.5,33.5 19.5,33.5"
							fill="#A78BFA"
						/>
						<polygon
							points="28,20 36.5,33.5 28,33.5"
							fill="#7C3AED"
						/>
						<circle cx="28" cy="45" r="3.6" fill="#FBBF24" />
						<circle cx="15" cy="11" r="2.2" fill="#FDE047" />
						<circle cx="42" cy="11" r="2.2" fill="#F472B6" />
					</g>
				)}

				{badgeId === "mistake-repair-champion" && (
					<g>
						<path
							d="M28 9.5 L42.5 15 V26.5 C42.5 35.8 36.2 42.5 28 46.2 C19.8 42.5 13.5 35.8 13.5 26.5 V15 L28 9.5 Z"
							fill="#10B981"
						/>
						<path
							d="M28 9.5 L42.5 15 V26.5 C42.5 35.8 36.2 42.5 28 46.2 V9.5 Z"
							fill="#059669"
						/>
						<path
							d="M28 12.2 L39.8 16.8 V26.3 C39.8 34.1 34.7 39.8 28 43.1 C21.3 39.8 16.2 34.1 16.2 26.3 V16.8 L28 12.2 Z"
							stroke="#FCD34D"
							strokeWidth="2"
						/>
						<path
							d="M21 27.5 L26 32.5 L36.2 21.5"
							stroke="#FFFFFF"
							strokeWidth="4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<circle cx="42.5" cy="13.5" r="3" fill="#FBBF24" />
					</g>
				)}

				{badgeId === "mock-exam-finisher" && (
					<g>
						<path
							d="M17.5 15.5 H12.5 C12.5 22 14.8 26 19 26.5"
							stroke="#D97706"
							strokeWidth="3.2"
							strokeLinecap="round"
						/>
						<path
							d="M38.5 15.5 H43.5 C43.5 22 41.2 26 37 26.5"
							stroke="#B45309"
							strokeWidth="3.2"
							strokeLinecap="round"
						/>
						<path
							d="M17 12.5 H39 V22 C39 28.5 34.2 33.5 28 33.5 C21.8 33.5 17 28.5 17 22 V12.5 Z"
							fill="#FBBF24"
						/>
						<path
							d="M28 12.5 H39 V22 C39 28.5 34.2 33.5 28 33.5 V12.5 Z"
							fill="#F59E0B"
						/>
						<rect x="25.5" y="33" width="5" height="6.5" fill="#D97706" />
						<rect x="19" y="39" width="18" height="5.5" rx="2" fill="#EF4444" />
						<rect x="28" y="39" width="9" height="5.5" rx="2" fill="#DC2626" />
						<polygon
							points="28,16.2 29.5,19.4 33,19.9 30.5,22.3 31.1,25.8 28,24.1 24.9,25.8 25.5,22.3 23,19.9 26.5,19.4"
							fill="#FEF9C3"
						/>
					</g>
				)}

				{badgeId === "backward-hint-mentor" && (
					<g>
						<path
							d="M23 23 C23 20.5 25 18.5 27.5 18.5 H42.5 C45 18.5 47 20.5 47 23 V33.5 C47 36 45 38 42.5 38 H39.5 L41 44 L34 38 H27.5 C25 38 23 36 23 33.5 V23 Z"
							fill="#38BDF8"
						/>
						<path
							d="M10 15.5 C10 12.8 12.2 10.5 15 10.5 H33.5 C36.3 10.5 38.5 12.8 38.5 15.5 V27 C38.5 29.8 36.3 32 33.5 32 H21.5 L14.5 38 V32 H15 C12.2 32 10 29.8 10 27 V15.5 Z"
							fill="#FB923C"
						/>
						<path
							d="M24.2 10.5 H33.5 C36.3 10.5 38.5 12.8 38.5 15.5 V27 C38.5 29.8 36.3 32 33.5 32 H24.2 V10.5 Z"
							fill="#F97316"
						/>
						<path
							d="M19 21.5 L22.5 25 L30.2 17.2"
							stroke="#FFFBEB"
							strokeWidth="3.4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<circle cx="42" cy="13" r="3" fill="#FACC15" />
					</g>
				)}

				{badgeId === "approved-analogy-author" && (
					<g>
						<path
							d="M11 33.5 C16 31.5 22.5 32 28 35.5 C33.5 32 40 31.5 45 33.5 V43.5 C40 41.5 33.5 42 28 45 C22.5 42 16 41.5 11 43.5 V33.5 Z"
							fill="#0EA5E9"
						/>
						<path
							d="M13 32 C17.5 30.5 23 31 28 34.2 C33 31 38.5 30.5 43 32 V40.5 C38.5 39 33 39.5 28 42.5 C23 39.5 17.5 39 13 40.5 V32 Z"
							fill="#FFFBEB"
						/>
						<path
							d="M28 34.2 V42.5"
							stroke="#BAE6FD"
							strokeWidth="1.8"
						/>
						<path
							d="M23 26.5 C20.5 24.7 19 21.8 19 18.7 A9 9 0 1 1 37 18.7 C37 21.8 35.5 24.7 33 26.5 L32 30 H24 L23 26.5 Z"
							fill="#FACC15"
						/>
						<path
							d="M28 9.7 A9 9 0 0 1 37 18.7 C37 21.8 35.5 24.7 33 26.5 L32 30 H28 V9.7 Z"
							fill="#F59E0B"
						/>
						<rect x="24.2" y="29.5" width="7.6" height="3.2" rx="1.4" fill="#FB7185" />
						<circle cx="25" cy="16.5" r="2.2" fill="#FEF9C3" />
						<line x1="28" y1="5.5" x2="28" y2="7.5" stroke="#FB7185" strokeWidth="2.4" strokeLinecap="round" />
						<line x1="15" y1="10.8" x2="16.8" y2="12.5" stroke="#FB7185" strokeWidth="2.4" strokeLinecap="round" />
						<line x1="41" y1="10.8" x2="39.2" y2="12.5" stroke="#FB7185" strokeWidth="2.4" strokeLinecap="round" />
					</g>
				)}

				{badgeId === "verified-teacher" && (
					<g>
						<path
							d="M17.5 25 V35.5 C17.5 39 22.2 41.5 28 41.5 C33.8 41.5 38.5 39 38.5 35.5 V25"
							fill="#1D4ED8"
						/>
						<path
							d="M28 25 H38.5 V35.5 C38.5 39 33.8 41.5 28 41.5 V25 Z"
							fill="#1E40AF"
						/>
						<polygon
							points="28,12.5 46.5,21.5 28,30.5 9.5,21.5"
							fill="#3B82F6"
						/>
						<polygon
							points="28,12.5 46.5,21.5 28,30.5"
							fill="#2563EB"
						/>
						<path
							d="M42.5 23.5 V34"
							stroke="#FBBF24"
							strokeWidth="2.8"
							strokeLinecap="round"
						/>
						<circle cx="42.5" cy="35.5" r="2.8" fill="#F59E0B" />
						<circle cx="38.5" cy="38.5" r="7" fill="#10B981" />
						<path
							d="M35.4 38.6 L37.6 40.8 L41.8 36.4"
							stroke="#FFFFFF"
							strokeWidth="2.4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</g>
				)}
			</svg>
			{size === "md" && unlocked ? (
				<span
					aria-hidden="true"
					className="absolute -right-0.5 -bottom-0.5 inline-flex size-4 items-center justify-center rounded-full border border-background bg-success text-[9px] font-bold text-success-foreground"
				>
					✓
				</span>
			) : null}
		</div>
	)
}

function roundSvgCoord(value: number): number {
	return Math.round(value * 100) / 100
}

interface SvgPoint {
	readonly x: number
	readonly y: number
}

function polarPoint(
	cx: number,
	cy: number,
	radius: number,
	angleDeg: number
): SvgPoint {
	const radians = (angleDeg * Math.PI) / 180
	return {
		x: roundSvgCoord(cx + radius * Math.cos(radians)),
		y: roundSvgCoord(cy + radius * Math.sin(radians))
	}
}

function buildRegularPolygonPoints(
	cx: number,
	cy: number,
	radius: number,
	sides: number,
	startAngleDeg: number
): string {
	return Array.from({ length: sides }, (_, idx) => {
		const pt = polarPoint(cx, cy, radius, startAngleDeg + (idx * 360) / sides)
		return `${pt.x},${pt.y}`
	}).join(" ")
}

function buildScallopedRosettePath(
	cx: number,
	cy: number,
	innerR: number,
	outerR: number,
	flutes: number
): string {
	const steps = flutes * 2
	const commands: Array<string> = []
	for (let i = 0; i < steps; i++) {
		const angle = -90 + (i * 360) / steps
		const radius = i % 2 === 0 ? outerR : innerR
		const pt = polarPoint(cx, cy, radius, angle)
		commands.push(`${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
	}
	commands.push("Z")
	return commands.join(" ")
}

const COMPASS_PROTRACTOR_TICKS = Array.from({ length: 24 }, (_, idx) => {
	const angleDeg = idx * 15
	const isCardinal = angleDeg % 90 === 0
	const isMajor = angleDeg % 30 === 0
	const inner = polarPoint(64, 64, isMajor ? 47.2 : 48.8, angleDeg)
	const outer = polarPoint(64, 64, isMajor ? 54.0 : 52.6, angleDeg)
	return {
		angleDeg,
		isCardinal,
		isMajor,
		x1: inner.x,
		y1: inner.y,
		x2: outer.x,
		y2: outer.y
	}
})

const CIRCUIT_VIA_ANGLES = [28, 62, 118, 152, 208, 242, 298, 332] as const
const CIRCUIT_VIA_POINTS = CIRCUIT_VIA_ANGLES.map((angleDeg) => ({
	angleDeg,
	...polarPoint(64, 64, 51.2, angleDeg)
}))

const EMERALD_OUTER_DODECAGON = buildRegularPolygonPoints(64, 64, 59.8, 12, -75)
const EMERALD_INNER_DODECAGON = buildRegularPolygonPoints(64, 64, 54.4, 12, -75)
const EMERALD_FACET_SPOKES = Array.from({ length: 12 }, (_, idx) => {
	const angleDeg = -75 + idx * 30
	const inner = polarPoint(64, 64, 54.4, angleDeg)
	const outer = polarPoint(64, 64, 59.8, angleDeg)
	return { angleDeg, x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y }
})

const LAUREL_LEAF_SPECS = [
	{ angleDeg: 118, scale: 0.94 },
	{ angleDeg: 138, scale: 1.0 },
	{ angleDeg: 158, scale: 1.04 },
	{ angleDeg: 178, scale: 1.02 },
	{ angleDeg: 198, scale: 0.96 },
	{ angleDeg: 218, scale: 0.88 },
	{ angleDeg: 238, scale: 0.78 }
] as const

const LAUREL_BERRY_ANGLES = [128, 168, 208, 332, 12, 52] as const
const LAUREL_BERRIES = LAUREL_BERRY_ANGLES.map((angleDeg) => ({
	angleDeg,
	...polarPoint(64, 64, 54.6, angleDeg)
}))

const CELESTIAL_MERIDIAN_TICKS = Array.from({ length: 12 }, (_, idx) => {
	const angleDeg = idx * 30
	const inner = polarPoint(64, 64, 46.8, angleDeg)
	const outer = polarPoint(64, 64, 50.2, angleDeg)
	return { angleDeg, x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y }
})

const CELESTIAL_DIAGONAL_STARS = [-45, 45, 135, 225].map((angleDeg) => ({
	angleDeg,
	...polarPoint(64, 64, 57.6, angleDeg)
}))

const EDUCATOR_ROSETTE_PATH = buildScallopedRosettePath(64, 64, 56.6, 60.4, 24)
const EDUCATOR_CROWN_DOTS = Array.from({ length: 16 }, (_, idx) => {
	const angleDeg = -67.5 + idx * 22.5
	const pt = polarPoint(64, 64, 51.4, angleDeg)
	const isBottomGap = angleDeg > 65 && angleDeg < 115
	return { angleDeg, isBottomGap, x: pt.x, y: pt.y }
})

export function AvatarFrameOverlaySvg({
	frameId,
	className
}: {
	readonly frameId: AvatarFrameId
	readonly className?: string | undefined
}) {
	const rawId = useId()
	const idBase = toSvgSafeId(`avatar-frame-${frameId}`, rawId)
	const sharedClass =
		className ??
		"pointer-events-none absolute -inset-[22%] size-[144%]"

	switch (frameId) {
		case "blueprint-starter": {
			const metalId = `${idBase}-metal`
			const enamelId = `${idBase}-enamel`
			const goldId = `${idBase}-gold`
			return (
				<svg
					viewBox="0 0 128 128"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className={sharedClass}
					aria-hidden="true"
				>
					<defs>
						<linearGradient id={metalId} x1="16" y1="12" x2="112" y2="116" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#7DD3FC" }} />
							<stop offset="32%" style={{ stopColor: "#0284C7" }} />
							<stop offset="68%" style={{ stopColor: "#0369A1" }} />
							<stop offset="100%" style={{ stopColor: "#38BDF8" }} />
						</linearGradient>
						<linearGradient id={enamelId} x1="20" y1="18" x2="108" y2="110" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#164E78" }} />
							<stop offset="50%" style={{ stopColor: "#0F2942" }} />
							<stop offset="100%" style={{ stopColor: "#133B5C" }} />
						</linearGradient>
						<linearGradient id={goldId} x1="58" y1="4" x2="70" y2="124" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#FEF08A" }} />
							<stop offset="55%" style={{ stopColor: "#F5B73B" }} />
							<stop offset="100%" style={{ stopColor: "#B45309" }} />
						</linearGradient>
					</defs>
					<circle cx="64" cy="64" r="56.2" stroke={`url(#${metalId})`} strokeWidth="4.2" />
					<circle cx="64" cy="64" r="50.6" stroke={`url(#${enamelId})`} strokeWidth="7.8" />
					<circle cx="64" cy="64" r="57.9" stroke="#E0F2FE" strokeOpacity="0.65" strokeWidth="0.9" />
					<circle cx="64" cy="64" r="46.2" stroke="#BAE6FD" strokeWidth="1.5" />
					{COMPASS_PROTRACTOR_TICKS.map((tick) =>
						tick.isCardinal ? null : (
							<line
								key={tick.angleDeg}
								x1={tick.x1}
								y1={tick.y1}
								x2={tick.x2}
								y2={tick.y2}
								stroke={tick.isMajor ? "#E0F2FE" : "#38BDF8"}
								strokeOpacity={tick.isMajor ? 0.92 : 0.65}
								strokeWidth={tick.isMajor ? 1.45 : 0.9}
								strokeLinecap="round"
							/>
						)
					)}
					{/* North vernier bezel notch (low-profile so accessories sit cleanly above) */}
					<polygon points="64,6.4 68.2,13.6 59.8,13.6" fill={`url(#${goldId})`} stroke="#0F2942" strokeWidth="1.1" strokeLinejoin="round" />
					{/* South compass pointer */}
					<polygon points="64,122.4 68.5,114.2 64,116.5 59.5,114.2" fill={`url(#${goldId})`} stroke="#0F2942" strokeWidth="1.1" strokeLinejoin="round" />
					{/* East & West cardinal compass clasps */}
					<polygon points="122.4,64 114.2,59.5 116.5,64 114.2,68.5" fill={`url(#${goldId})`} stroke="#0F2942" strokeWidth="1.1" strokeLinejoin="round" />
					<polygon points="5.6,64 13.8,59.5 11.5,64 13.8,68.5" fill={`url(#${goldId})`} stroke="#0F2942" strokeWidth="1.1" strokeLinejoin="round" />
					<circle cx="64" cy="113.2" r="2.1" fill="#FEF08A" stroke="#0C4A6E" strokeWidth="0.9" />
				</svg>
			)
		}

		case "copper-circuit": {
			const copperId = `${idBase}-copper`
			const boardId = `${idBase}-board`
			const goldTraceId = `${idBase}-trace`
			return (
				<svg
					viewBox="0 0 128 128"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className={sharedClass}
					aria-hidden="true"
				>
					<defs>
						<linearGradient id={copperId} x1="14" y1="10" x2="114" y2="118" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#FDE68A" }} />
							<stop offset="30%" style={{ stopColor: "#D97706" }} />
							<stop offset="68%" style={{ stopColor: "#92400E" }} />
							<stop offset="100%" style={{ stopColor: "#F59E0B" }} />
						</linearGradient>
						<linearGradient id={boardId} x1="18" y1="18" x2="110" y2="110" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#5C280B" }} />
							<stop offset="50%" style={{ stopColor: "#3B1907" }} />
							<stop offset="100%" style={{ stopColor: "#4C2109" }} />
						</linearGradient>
						<linearGradient id={goldTraceId} x1="16" y1="16" x2="112" y2="112" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#FEF3C7" }} />
							<stop offset="55%" style={{ stopColor: "#F59E0B" }} />
							<stop offset="100%" style={{ stopColor: "#FDE68A" }} />
						</linearGradient>
					</defs>
					<circle cx="64" cy="64" r="56.4" stroke={`url(#${copperId})`} strokeWidth="4.4" />
					<circle cx="64" cy="64" r="50.6" stroke={`url(#${boardId})`} strokeWidth="8.0" />
					<circle cx="64" cy="64" r="46.1" stroke={`url(#${goldTraceId})`} strokeWidth="1.8" />
					{/* Etched PCB quadrant traces */}
					<path d="M 88 20 A 50.8 50.8 0 0 1 108 40" stroke={`url(#${goldTraceId})`} strokeWidth="1.8" strokeLinecap="round" />
					<path d="M 108 88 A 50.8 50.8 0 0 1 88 108" stroke={`url(#${goldTraceId})`} strokeWidth="1.8" strokeLinecap="round" />
					<path d="M 40 108 A 50.8 50.8 0 0 1 20 88" stroke={`url(#${goldTraceId})`} strokeWidth="1.8" strokeLinecap="round" />
					<path d="M 20 40 A 50.8 50.8 0 0 1 40 20" stroke={`url(#${goldTraceId})`} strokeWidth="1.8" strokeLinecap="round" />
					{/* 8 drilled copper solder-pad vias */}
					{CIRCUIT_VIA_POINTS.map((via) => (
						<g key={via.angleDeg}>
							<circle cx={via.x} cy={via.y} r="2.8" fill="#FDE68A" stroke="#92400E" strokeWidth="1" />
							<circle cx={via.x} cy={via.y} r="1.05" fill="#3B1907" />
						</g>
					))}
					{/* East & West machined copper bus connectors */}
					<rect x="112.5" y="57.5" width="9.5" height="13" rx="2.5" fill={`url(#${copperId})`} stroke="#451A03" strokeWidth="1.2" />
					<line x1="115.6" y1="61" x2="119" y2="61" stroke="#FEF3C7" strokeWidth="1.4" strokeLinecap="round" />
					<line x1="115.6" y1="67" x2="119" y2="67" stroke="#FEF3C7" strokeWidth="1.4" strokeLinecap="round" />
					<rect x="6" y="57.5" width="9.5" height="13" rx="2.5" fill={`url(#${copperId})`} stroke="#451A03" strokeWidth="1.2" />
					<line x1="9" y1="61" x2="12.4" y2="61" stroke="#FEF3C7" strokeWidth="1.4" strokeLinecap="round" />
					<line x1="9" y1="67" x2="12.4" y2="67" stroke="#FEF3C7" strokeWidth="1.4" strokeLinecap="round" />
					{/* South micro-chip gold emblem */}
					<rect x="58.5" y="112.2" width="11" height="9.2" rx="2" fill={`url(#${copperId})`} stroke="#451A03" strokeWidth="1.2" />
					<circle cx="64" cy="116.8" r="2" fill="#FEF3C7" />
				</svg>
			)
		}

		case "emerald-prism": {
			const outerFacetId = `${idBase}-facet`
			const jadeBandId = `${idBase}-jade`
			const prismArcId = `${idBase}-prism`
			return (
				<svg
					viewBox="0 0 128 128"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className={sharedClass}
					aria-hidden="true"
				>
					<defs>
						<linearGradient id={outerFacetId} x1="12" y1="12" x2="116" y2="116" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#A7F3D0" }} />
							<stop offset="30%" style={{ stopColor: "#10B981" }} />
							<stop offset="68%" style={{ stopColor: "#047857" }} />
							<stop offset="100%" style={{ stopColor: "#34D399" }} />
						</linearGradient>
						<linearGradient id={jadeBandId} x1="20" y1="16" x2="108" y2="112" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#065F46" }} />
							<stop offset="50%" style={{ stopColor: "#022C22" }} />
							<stop offset="100%" style={{ stopColor: "#064E3B" }} />
						</linearGradient>
						<linearGradient id={prismArcId} x1="22" y1="22" x2="106" y2="106" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#67E8F9" }} />
							<stop offset="48%" style={{ stopColor: "#34D399" }} />
							<stop offset="100%" style={{ stopColor: "#FEF08A" }} />
						</linearGradient>
					</defs>
					{/* 12-sided faceted crystal bezel */}
					<polygon points={EMERALD_OUTER_DODECAGON} stroke={`url(#${outerFacetId})`} strokeWidth="3.8" strokeLinejoin="round" />
					<polygon points={EMERALD_INNER_DODECAGON} stroke="#6EE7B7" strokeOpacity="0.6" strokeWidth="1.1" strokeLinejoin="round" />
					{EMERALD_FACET_SPOKES.map((spoke) => (
						<line
							key={spoke.angleDeg}
							x1={spoke.x1}
							y1={spoke.y1}
							x2={spoke.x2}
							y2={spoke.y2}
							stroke="#A7F3D0"
							strokeOpacity="0.65"
							strokeWidth="1.1"
						/>
					))}
					<circle cx="64" cy="64" r="50.4" stroke={`url(#${jadeBandId})`} strokeWidth="7.4" />
					{/* Inner spectral optical dispersion bevel */}
					<circle cx="64" cy="64" r="46.2" stroke={`url(#${prismArcId})`} strokeWidth="2.1" />
					{/* East, West, South faceted emerald kite gems */}
					<g>
						<polygon points="122.5,64 115.2,58.5 110.8,64 115.2,69.5" fill="#10B981" stroke="#022C22" strokeWidth="1.1" strokeLinejoin="round" />
						<polygon points="122.5,64 115.2,58.5 115.2,64" fill="#A7F3D0" />
					</g>
					<g>
						<polygon points="5.5,64 12.8,58.5 17.2,64 12.8,69.5" fill="#10B981" stroke="#022C22" strokeWidth="1.1" strokeLinejoin="round" />
						<polygon points="5.5,64 12.8,58.5 12.8,64" fill="#A7F3D0" />
					</g>
					<g>
						<polygon points="64,122.8 69.8,115.2 64,110.6 58.2,115.2" fill="#10B981" stroke="#022C22" strokeWidth="1.1" strokeLinejoin="round" />
						<polygon points="64,122.8 64,110.6 58.2,115.2" fill="#6EE7B7" />
					</g>
					{/* Low-profile North prism facet clasp */}
					<polygon points="64,7.4 68.4,13.2 64,15.6 59.6,13.2" fill="#6EE7B7" stroke="#064E3B" strokeWidth="1.05" strokeLinejoin="round" />
				</svg>
			)
		}

		case "solar-laurel": {
			const goldRingId = `${idBase}-ring`
			const leafLightId = `${idBase}-leaf-light`
			const leafShadeId = `${idBase}-leaf-shade`
			return (
				<svg
					viewBox="0 0 128 128"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className={sharedClass}
					aria-hidden="true"
				>
					<defs>
						<linearGradient id={goldRingId} x1="16" y1="10" x2="112" y2="118" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#FEF9C3" }} />
							<stop offset="35%" style={{ stopColor: "#F59E0B" }} />
							<stop offset="70%" style={{ stopColor: "#B45309" }} />
							<stop offset="100%" style={{ stopColor: "#FDE047" }} />
						</linearGradient>
						<linearGradient id={leafLightId} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0%" style={{ stopColor: "#FEF08A" }} />
							<stop offset="100%" style={{ stopColor: "#F59E0B" }} />
						</linearGradient>
						<linearGradient id={leafShadeId} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0%" style={{ stopColor: "#D97706" }} />
							<stop offset="100%" style={{ stopColor: "#92400E" }} />
						</linearGradient>
					</defs>
					{/* Sculpted inner gold medallion core */}
					<circle cx="64" cy="64" r="46.4" stroke={`url(#${goldRingId})`} strokeWidth="2.8" />
					<circle cx="64" cy="64" r="49.2" stroke="#FEF08A" strokeOpacity="0.6" strokeWidth="0.9" />
					{/* Twin curving golden wreath stems */}
					<path d="M 59 116.5 A 53 53 0 0 1 40 16.5" stroke={`url(#${goldRingId})`} strokeWidth="2.2" strokeLinecap="round" />
					<path d="M 69 116.5 A 53 53 0 0 0 88 16.5" stroke={`url(#${goldRingId})`} strokeWidth="2.2" strokeLinecap="round" />
					{/* Left & right sculpted paired bay leaves */}
					{LAUREL_LEAF_SPECS.map((leaf) => {
						const leftPt = polarPoint(64, 64, 53.6, leaf.angleDeg)
						const rightAngle = 540 - leaf.angleDeg
						const rightPt = polarPoint(64, 64, 53.6, rightAngle)
						const leftRot = leaf.angleDeg + 180
						const rightRot = rightAngle
						return (
							<g key={leaf.angleDeg}>
								<g transform={`translate(${leftPt.x} ${leftPt.y}) rotate(${leftRot}) scale(${leaf.scale})`}>
									<path d="M 0 0 C -5 -3 -6.5 -9.5 -2.5 -14 C 1.5 -10.5 2.5 -4.5 0 0 Z" fill={`url(#${leafLightId})`} stroke="#78350F" strokeWidth="0.85" strokeLinejoin="round" />
									<path d="M 0 0 C 5 -2.5 6.8 -8.5 3.4 -13.2 C 0 -9.5 -1.4 -4.2 0 0 Z" fill={`url(#${leafShadeId})`} stroke="#78350F" strokeWidth="0.85" strokeLinejoin="round" />
								</g>
								<g transform={`translate(${rightPt.x} ${rightPt.y}) rotate(${rightRot}) scale(${leaf.scale})`}>
									<path d="M 0 0 C 5 -3 6.5 -9.5 2.5 -14 C -1.5 -10.5 -2.5 -4.5 0 0 Z" fill={`url(#${leafLightId})`} stroke="#78350F" strokeWidth="0.85" strokeLinejoin="round" />
									<path d="M 0 0 C -5 -2.5 -6.8 -8.5 -3.4 -13.2 C 0 -9.5 1.4 -4.2 0 0 Z" fill={`url(#${leafShadeId})`} stroke="#78350F" strokeWidth="0.85" strokeLinejoin="round" />
								</g>
							</g>
						)
					})}
					{/* Gilded laurel berries */}
					{LAUREL_BERRIES.map((berry) => (
						<circle key={berry.angleDeg} cx={berry.x} cy={berry.y} r="1.8" fill="#FEF9C3" stroke="#B45309" strokeWidth="0.8" />
					))}
					{/* Crossed ribbon bow at 6 o'clock */}
					<path d="M 55 114.5 Q 64 119 73 114.5 L 70.5 121.5 Q 64 118.5 57.5 121.5 Z" fill={`url(#${goldRingId})`} stroke="#78350F" strokeWidth="1" strokeLinejoin="round" />
					<circle cx="64" cy="116.8" r="3.4" fill="#FEF08A" stroke="#92400E" strokeWidth="1.15" />
					{/* Small solar star crest at 12 o'clock */}
					<polygon points="64,6.2 65.8,10 69.6,11.2 65.8,12.4 64,16.2 62.2,12.4 58.4,11.2 62.2,10" fill="#FEF08A" stroke="#B45309" strokeWidth="0.85" strokeLinejoin="round" />
				</svg>
			)
		}

		case "celestial-scholar": {
			const rimId = `${idBase}-rim`
			const cosmosId = `${idBase}-cosmos`
			const starGoldId = `${idBase}-star`
			const orbitMaskId = `${idBase}-orbit-mask`
			return (
				<svg
					viewBox="0 0 128 128"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className={sharedClass}
					aria-hidden="true"
				>
					<defs>
						<linearGradient id={rimId} x1="14" y1="10" x2="114" y2="118" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#F5F3FF" }} />
							<stop offset="30%" style={{ stopColor: "#A78BFA" }} />
							<stop offset="68%" style={{ stopColor: "#5B21B6" }} />
							<stop offset="100%" style={{ stopColor: "#FDE68A" }} />
						</linearGradient>
						<linearGradient id={cosmosId} x1="18" y1="18" x2="110" y2="110" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#312E81" }} />
							<stop offset="50%" style={{ stopColor: "#1E1B4B" }} />
							<stop offset="100%" style={{ stopColor: "#3B0764" }} />
						</linearGradient>
						<linearGradient id={starGoldId} x1="20" y1="12" x2="108" y2="116" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#FEF9C3" }} />
							<stop offset="100%" style={{ stopColor: "#F59E0B" }} />
						</linearGradient>
						<mask id={orbitMaskId} maskUnits="userSpaceOnUse">
							<rect x="0" y="0" width="128" height="128" fill="#FFFFFF" />
							<circle cx="64" cy="64" r="53.5" fill="#000000" />
						</mask>
					</defs>
					{/* Sweeping armillary orbital arc masked outside the inner portrait */}
					<ellipse
						cx="64"
						cy="64"
						rx="62.2"
						ry="24.5"
						transform="rotate(-24 64 64)"
						mask={`url(#${orbitMaskId})`}
						stroke={`url(#${starGoldId})`}
						strokeOpacity="0.88"
						strokeWidth="1.8"
					/>
					<circle cx="64" cy="64" r="56.2" stroke={`url(#${rimId})`} strokeWidth="4.0" />
					<circle cx="64" cy="64" r="50.6" stroke={`url(#${cosmosId})`} strokeWidth="8.0" />
					<circle cx="64" cy="64" r="46.1" stroke="#DDD6FE" strokeWidth="1.45" />
					{/* Fine astrolabe house ticks */}
					{CELESTIAL_MERIDIAN_TICKS.map((tick) => (
						<line
							key={tick.angleDeg}
							x1={tick.x1}
							y1={tick.y1}
							x2={tick.x2}
							y2={tick.y2}
							stroke="#C4B5FD"
							strokeOpacity="0.5"
							strokeWidth="0.9"
						/>
					))}
					{/* Constellation star dots inlaid in midnight track */}
					<path d="M 22 40 L 29 29 L 41 21" stroke="#DDD6FE" strokeOpacity="0.5" strokeWidth="0.8" />
					<circle cx="22" cy="40" r="1.4" fill="#FEF08A" />
					<circle cx="29" cy="29" r="1.6" fill="#FFFFFF" />
					<circle cx="41" cy="21" r="1.3" fill="#DDD6FE" />
					<path d="M 106 88 L 99 99 L 87 107" stroke="#DDD6FE" strokeOpacity="0.5" strokeWidth="0.8" />
					<circle cx="106" cy="88" r="1.4" fill="#FEF08A" />
					<circle cx="99" cy="99" r="1.6" fill="#FFFFFF" />
					<circle cx="87" cy="107" r="1.3" fill="#DDD6FE" />
					{/* Four diagonal astrolabe star glints */}
					{CELESTIAL_DIAGONAL_STARS.map((star) => (
						<polygon
							key={star.angleDeg}
							points={`${star.x},${star.y - 4.4} ${star.x + 1.4},${star.y - 1.4} ${star.x + 4.4},${star.y} ${star.x + 1.4},${star.y + 1.4} ${star.x},${star.y + 4.4} ${star.x - 1.4},${star.y + 1.4} ${star.x - 4.4},${star.y} ${star.x - 1.4},${star.y - 1.4}`}
							fill={`url(#${starGoldId})`}
							stroke="#312E81"
							strokeWidth="0.7"
							strokeLinejoin="round"
						/>
					))}
					{/* Sculpted golden crescent moon at 6 o'clock */}
					<path
						d="M 58.2 114.6 A 6.6 6.6 0 1 0 69.8 114.6 A 5.0 5.0 0 1 1 58.2 114.6 Z"
						fill={`url(#${starGoldId})`}
						stroke="#312E81"
						strokeWidth="0.9"
						strokeLinejoin="round"
					/>
				</svg>
			)
		}

		case "verified-educator-seal": {
			const royalGoldId = `${idBase}-gold`
			const sapphireId = `${idBase}-sapphire`
			const sealEmeraldId = `${idBase}-emerald`
			return (
				<svg
					viewBox="0 0 128 128"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className={sharedClass}
					aria-hidden="true"
				>
					<defs>
						<linearGradient id={royalGoldId} x1="12" y1="10" x2="116" y2="118" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#FEF9C3" }} />
							<stop offset="32%" style={{ stopColor: "#EAB308" }} />
							<stop offset="68%" style={{ stopColor: "#92400E" }} />
							<stop offset="100%" style={{ stopColor: "#FDE047" }} />
						</linearGradient>
						<linearGradient id={sapphireId} x1="20" y1="16" x2="108" y2="112" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#2563EB" }} />
							<stop offset="50%" style={{ stopColor: "#1E3A8A" }} />
							<stop offset="100%" style={{ stopColor: "#172554" }} />
						</linearGradient>
						<linearGradient id={sealEmeraldId} x1="56" y1="108" x2="72" y2="126" gradientUnits="userSpaceOnUse">
							<stop offset="0%" style={{ stopColor: "#34D399" }} />
							<stop offset="100%" style={{ stopColor: "#047857" }} />
						</linearGradient>
					</defs>
					{/* 24-flute ceremonial milled gold coin edge */}
					<path d={EDUCATOR_ROSETTE_PATH} stroke={`url(#${royalGoldId})`} strokeWidth="3.6" strokeLinejoin="round" />
					{/* Deep sapphire academic enamel ring */}
					<circle cx="64" cy="64" r="51.2" stroke={`url(#${sapphireId})`} strokeWidth="8.6" />
					{/* Inner gold bezel lip */}
					<circle cx="64" cy="64" r="46.2" stroke={`url(#${royalGoldId})`} strokeWidth="2.0" />
					{/* Gold crest studs around sapphire band */}
					{EDUCATOR_CROWN_DOTS.map((dot) =>
						dot.isBottomGap ? null : (
							<circle
								key={dot.angleDeg}
								cx={dot.x}
								cy={dot.y}
								r="1.45"
								fill="#FEF08A"
								fillOpacity="0.88"
							/>
						)
					)}
					{/* North crest diamond pip */}
					<polygon points="64,7.8 68.4,12.2 64,16.6 59.6,12.2" fill={`url(#${royalGoldId})`} stroke="#172554" strokeWidth="1" strokeLinejoin="round" />
					{/* Bottom ceremonial verification seal */}
					<circle cx="64" cy="117.2" r="8.6" fill={`url(#${sealEmeraldId})`} stroke={`url(#${royalGoldId})`} strokeWidth="2.2" />
					<path
						d="M 59.8 117.3 L 62.8 120.2 L 68.6 114.2"
						stroke="#FFFFFF"
						strokeWidth="2.4"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			)
		}
	}
}

type DressedAvatarSize = "sm" | "md" | "lg" | "xl"

const TOPPER_LAYOUT_BY_SIZE = {
	sm: { offset: "-top-3.5", sprout: "h-3.5 w-5", goggles: "h-3 w-6", prism: "h-3.5 w-5", crown: "h-3.5 w-6", mortarboard: "h-3.5 w-7" },
	md: { offset: "-top-4.5", sprout: "h-4.5 w-6.5", goggles: "h-3.5 w-7.5", prism: "h-4.5 w-6.5", crown: "h-4.5 w-7.5", mortarboard: "h-4.5 w-8.5" },
	lg: { offset: "-top-5.5", sprout: "h-5.5 w-8", goggles: "h-4.5 w-9", prism: "h-5.5 w-8", crown: "h-5.5 w-9", mortarboard: "h-5.5 w-10" },
	xl: { offset: "-top-7", sprout: "h-6.5 w-9.5", goggles: "h-5.5 w-11", prism: "h-6.5 w-9.5", crown: "h-6.5 w-11", mortarboard: "h-6.5 w-12" }
} as const satisfies Record<
	DressedAvatarSize,
	{
		readonly offset: string
		readonly sprout: string
		readonly goggles: string
		readonly prism: string
		readonly crown: string
		readonly mortarboard: string
	}
>

function AvatarAccessoryArtwork({
	accessoryId,
	sizeClass
}: {
	readonly accessoryId: Exclude<AvatarAccessoryId, "none">
	readonly sizeClass: string
}) {
	const rawId = useId()
	const idBase = toSvgSafeId(`avatar-acc-${accessoryId}`, rawId)

	if (accessoryId === "stem-sprout") {
		return (
			<svg viewBox="0 0 40 28" fill="none" className={sizeClass} aria-hidden="true">
				<defs>
					<linearGradient id={`${idBase}-left`} x1="6" y1="4" x2="20" y2="18" gradientUnits="userSpaceOnUse">
						<stop offset="0%" style={{ stopColor: "#4ADE80" }} />
						<stop offset="100%" style={{ stopColor: "#15803D" }} />
					</linearGradient>
					<linearGradient id={`${idBase}-right`} x1="20" y1="3" x2="34" y2="16" gradientUnits="userSpaceOnUse">
						<stop offset="0%" style={{ stopColor: "#86EFAC" }} />
						<stop offset="100%" style={{ stopColor: "#16A34A" }} />
					</linearGradient>
				</defs>
				<path d="M 20 25.5 C 20 20 20 15 20 12" stroke="#166534" strokeWidth="2.6" strokeLinecap="round" />
				<path d="M 20 16.5 C 12 16.5 7.5 11.2 9 5.5 C 15 5 19.5 9.6 20 16.5 Z" fill={`url(#${idBase}-left)`} stroke="#14532D" strokeWidth="1.6" strokeLinejoin="round" />
				<path d="M 11.5 8.5 Q 15.5 11 18.8 15" stroke="#BBF7D0" strokeWidth="1.1" strokeLinecap="round" />
				<path d="M 20 14.5 C 28 14.5 32.5 9.2 31 3.5 C 25 3 20.5 7.6 20 14.5 Z" fill={`url(#${idBase}-right)`} stroke="#14532D" strokeWidth="1.6" strokeLinejoin="round" />
				<path d="M 28.5 6.5 Q 24.5 9 21.2 13" stroke="#DCFCE7" strokeWidth="1.1" strokeLinecap="round" />
			</svg>
		)
	}

	if (accessoryId === "logic-goggles") {
		return (
			<svg viewBox="0 0 44 20" fill="none" className={sizeClass} aria-hidden="true">
				<defs>
					<linearGradient id={`${idBase}-lens`} x1="4" y1="3" x2="18" y2="17" gradientUnits="userSpaceOnUse">
						<stop offset="0%" style={{ stopColor: "#BAE6FD" }} />
						<stop offset="55%" style={{ stopColor: "#38BDF8" }} />
						<stop offset="100%" style={{ stopColor: "#0284C7" }} />
					</linearGradient>
					<linearGradient id={`${idBase}-rim`} x1="0" y1="2" x2="44" y2="18" gradientUnits="userSpaceOnUse">
						<stop offset="0%" style={{ stopColor: "#FDE68A" }} />
						<stop offset="50%" style={{ stopColor: "#D97706" }} />
						<stop offset="100%" style={{ stopColor: "#92400E" }} />
					</linearGradient>
				</defs>
				<path d="M 18 10 H 26" stroke={`url(#${idBase}-rim)`} strokeWidth="2.8" strokeLinecap="round" />
				<rect x="3" y="3" width="15" height="13.5" rx="5" fill={`url(#${idBase}-lens)`} stroke={`url(#${idBase}-rim)`} strokeWidth="2.4" />
				<rect x="26" y="3" width="15" height="13.5" rx="5" fill={`url(#${idBase}-lens)`} stroke={`url(#${idBase}-rim)`} strokeWidth="2.4" />
				<path d="M 6.5 6.8 L 11.5 6.8" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="1.7" strokeLinecap="round" />
				<path d="M 29.5 6.8 L 34.5 6.8" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="1.7" strokeLinecap="round" />
			</svg>
		)
	}

	if (accessoryId === "newton-prism") {
		return (
			<svg viewBox="0 0 40 28" fill="none" className={sizeClass} aria-hidden="true">
				<defs>
					<linearGradient id={`${idBase}-left`} x1="8" y1="4" x2="20" y2="24" gradientUnits="userSpaceOnUse">
						<stop offset="0%" style={{ stopColor: "#EDE9FE" }} />
						<stop offset="100%" style={{ stopColor: "#8B5CF6" }} />
					</linearGradient>
					<linearGradient id={`${idBase}-right`} x1="20" y1="4" x2="32" y2="24" gradientUnits="userSpaceOnUse">
						<stop offset="0%" style={{ stopColor: "#7C3AED" }} />
						<stop offset="100%" style={{ stopColor: "#4C1D95" }} />
					</linearGradient>
				</defs>
				<line x1="25" y1="15" x2="37" y2="11" stroke="#38BDF8" strokeWidth="1.7" strokeLinecap="round" />
				<line x1="26" y1="17" x2="38" y2="16.5" stroke="#34D399" strokeWidth="1.7" strokeLinecap="round" />
				<line x1="25" y1="19" x2="36.5" y2="22" stroke="#FBBF24" strokeWidth="1.7" strokeLinecap="round" />
				<polygon points="18,3 30,24 6,24" fill={`url(#${idBase}-left)`} stroke="#3B0764" strokeWidth="1.6" strokeLinejoin="round" />
				<polygon points="18,3 30,24 18,24" fill={`url(#${idBase}-right)`} />
				<line x1="18" y1="4.5" x2="18" y2="23" stroke="#DDD6FE" strokeOpacity="0.7" strokeWidth="1" />
			</svg>
		)
	}

	if (accessoryId === "victory-crown") {
		return (
			<svg viewBox="0 0 44 26" fill="none" className={sizeClass} aria-hidden="true">
				<defs>
					<linearGradient id={`${idBase}-gold`} x1="6" y1="4" x2="38" y2="23" gradientUnits="userSpaceOnUse">
						<stop offset="0%" style={{ stopColor: "#FEF9C3" }} />
						<stop offset="48%" style={{ stopColor: "#F59E0B" }} />
						<stop offset="100%" style={{ stopColor: "#B45309" }} />
					</linearGradient>
				</defs>
				<polygon
					points="6,22 8.5,8 16,14.5 22,4.5 28,14.5 35.5,8 38,22"
					fill={`url(#${idBase}-gold)`}
					stroke="#78350F"
					strokeWidth="1.7"
					strokeLinejoin="round"
				/>
				<rect x="6" y="19.5" width="32" height="3.5" rx="1.4" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
				<circle cx="22" cy="14.5" r="2.2" fill="#38BDF8" stroke="#78350F" strokeWidth="0.9" />
				<circle cx="13.5" cy="16.5" r="1.5" fill="#FEF08A" />
				<circle cx="30.5" cy="16.5" r="1.5" fill="#FEF08A" />
			</svg>
		)
	}

	return (
		<svg viewBox="0 0 48 26" fill="none" className={sizeClass} aria-hidden="true">
			<defs>
				<linearGradient id={`${idBase}-cap`} x1="6" y1="4" x2="42" y2="18" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#3B82F6" }} />
					<stop offset="55%" style={{ stopColor: "#1D4ED8" }} />
					<stop offset="100%" style={{ stopColor: "#1E3A8A" }} />
				</linearGradient>
			</defs>
			<path d="M 14 14.5 V 20.5 C 14 22.8 18.5 24 24 24 C 29.5 24 34 22.8 34 20.5 V 14.5" fill="#1E3A8A" stroke="#0F172A" strokeWidth="1.3" />
			<polygon points="24,3 44,11 24,18.5 4,11" fill={`url(#${idBase}-cap)`} stroke="#93C5FD" strokeWidth="1.4" strokeLinejoin="round" />
			<path d="M 38.5 12.8 V 21" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
			<circle cx="38.5" cy="22" r="2.1" fill="#F59E0B" stroke="#78350F" strokeWidth="0.9" />
		</svg>
	)
}

function AvatarAccessoryTopperSvg({
	accessoryId,
	size
}: {
	readonly accessoryId: AvatarAccessoryId
	readonly size: DressedAvatarSize
}) {
	if (accessoryId === "none") {
		return null
	}
	const layout = TOPPER_LAYOUT_BY_SIZE[size]
	const sizeClass =
		accessoryId === "stem-sprout"
			? layout.sprout
			: accessoryId === "logic-goggles"
				? layout.goggles
				: accessoryId === "newton-prism"
					? layout.prism
					: accessoryId === "victory-crown"
						? layout.crown
						: layout.mortarboard

	return (
		<div
			data-slot="avatar-accessory-svg"
			data-accessory-id={accessoryId}
			className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 ${layout.offset}`}
		>
			<AvatarAccessoryArtwork accessoryId={accessoryId} sizeClass={sizeClass} />
		</div>
	)
}

export function AvatarFramePreviewSwatch({
	frameId,
	initials,
	unlocked
}: {
	readonly frameId: AvatarFrameId
	readonly initials: string
	readonly unlocked: boolean
}) {
	return (
		<div
			className={`relative inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-card font-semibold text-foreground ring-1 ring-inset ring-foreground/10 transition-opacity ${
				unlocked ? "opacity-100" : "opacity-80 saturate-[0.72]"
			}`}
		>
			<AvatarFrameOverlaySvg frameId={frameId} />
			<span className="select-none text-[11px] font-bold tracking-tight text-muted-foreground">
				{initials}
			</span>
		</div>
	)
}

export function AvatarAccessoryPreviewSwatch({
	accessoryId,
	unlocked
}: {
	readonly accessoryId: AvatarAccessoryId
	readonly unlocked: boolean
}) {
	if (accessoryId === "none") {
		return (
			<div className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-background/70 text-muted-foreground">
				<span aria-hidden="true" className="text-xs font-medium">
					—
				</span>
			</div>
		)
	}
	return (
		<div
			className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-paper-warm ring-1 ring-inset ring-border/70 ${
				unlocked ? "opacity-100" : "opacity-75 saturate-[0.7]"
			}`}
		>
			<AvatarAccessoryArtwork accessoryId={accessoryId} sizeClass="h-5 w-7" />
		</div>
	)
}

export function extractAvatarInitials(displayName: string): string {
	const cleanedName = displayName.replace(/\([^)]*\)/g, " ").trim()
	const wordInitials = cleanedName
		.split(/\s+/)
		.map((token) => token.replace(/^[^\p{L}\p{N}]+/u, "")[0] ?? "")
		.filter(Boolean)
		.join("")
	return (
		(wordInitials.length >= 2
			? wordInitials.slice(0, 2)
			: cleanedName.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2)
		).toUpperCase() || "HV"
	)
}

export function DressedAvatar({
	displayName,
	frameId,
	accessoryId,
	pinnedBadgeId,
	size = "md"
}: {
	readonly displayName: string
	readonly frameId: AvatarFrameId
	readonly accessoryId: AvatarAccessoryId
	readonly pinnedBadgeId?: AchievementBadgeId | undefined
	readonly size?: DressedAvatarSize | undefined
}) {
	const initials = extractAvatarInitials(displayName)

	const containerSize =
		size === "sm"
			? "size-9 text-xs"
			: size === "xl"
				? "size-20 text-xl"
				: size === "lg"
					? "size-16 text-base"
					: "size-12 text-sm"

	return (
		<div
			data-slot="dressed-avatar"
			data-frame-id={frameId}
			data-accessory-id={accessoryId}
			data-style="precision-medallion"
			data-pinned-badge-id={pinnedBadgeId}
			className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-card font-bold text-foreground ring-1 ring-inset ring-foreground/10 ${containerSize}`}
		>
			<AvatarAccessoryTopperSvg accessoryId={accessoryId} size={size} />
			<AvatarFrameOverlaySvg frameId={frameId} />
			<span className="select-none tracking-tight">{initials}</span>

			{pinnedBadgeId !== undefined && (
				<div
					data-slot="avatar-pinned-badge"
					data-badge-id={pinnedBadgeId}
					className="absolute -right-1.5 -bottom-1.5 z-10 rounded-full border border-border bg-background p-0.5"
				>
					<AchievementBadgeEmblem
						badgeId={pinnedBadgeId}
						unlocked={true}
						size="xs"
					/>
				</div>
			)}
		</div>
	)
}
