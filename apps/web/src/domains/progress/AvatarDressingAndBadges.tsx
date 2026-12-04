import {
	type AchievementBadgeId,
	type AvatarAccessoryId,
	type AvatarFrameId,
	normalizeAvatarFrameId
} from "@ahademy/domain"
import { toSvgSafeId } from "@ahademy/ui"
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { type JSX, useId, useMemo } from "react"
import { resolveAvatarDisplayUrl } from "../../shared/auth-client"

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

interface WingBladeSpec {
	readonly angleDeg: number
	readonly radius: number
	readonly length: number
	readonly width: number
	readonly sweep: number
	readonly rotOffsetDeg: number
	readonly variant?: "laurel" | "crystal" | "plume" | undefined
}

interface WingPalette {
	readonly litFill: string
	readonly shadeFill: string
	readonly stroke: string
	readonly ridgeHighlight: string
	readonly strokeWidth?: number | undefined
}

interface BladeFacetPaths {
	readonly litPath: string
	readonly shadePath: string
	readonly ridgePath: string
}

function buildBladeFacetPaths(spec: WingBladeSpec): BladeFacetPaths {
	const l = spec.length
	const w = spec.width
	const s = spec.sweep

	if (spec.variant === "crystal") {
		const mx = roundSvgCoord(s * 0.34)
		const my = roundSvgCoord(-l * 0.46)
		const ox1 = roundSvgCoord(-w * 1.05)
		const oy1 = roundSvgCoord(-l * 0.32)
		const ox2 = roundSvgCoord(s - w * 0.48)
		const oy2 = roundSvgCoord(-l * 0.72)
		const ix1 = roundSvgCoord(w * 0.92)
		const iy1 = roundSvgCoord(-l * 0.3)
		const ix2 = roundSvgCoord(s + w * 0.42)
		const iy2 = roundSvgCoord(-l * 0.7)
		return {
			litPath: `M 0 0 L ${ox1} ${oy1} L ${ox2} ${oy2} L ${s} ${-l} L ${mx} ${my} Z`,
			shadePath: `M 0 0 L ${ix1} ${iy1} L ${ix2} ${iy2} L ${s} ${-l} L ${mx} ${my} Z`,
			ridgePath: `M 0 ${roundSvgCoord(-l * 0.08)} L ${mx} ${my} L ${roundSvgCoord(s * 0.94)} ${roundSvgCoord(-l * 0.94)}`
		}
	}

	if (spec.variant === "plume") {
		const rx = roundSvgCoord(s * 0.38)
		const ry = roundSvgCoord(-l * 0.5)
		const ox1 = roundSvgCoord(-w * 1.18)
		const oy1 = roundSvgCoord(-l * 0.28)
		const ox2 = roundSvgCoord(s - w * 0.82)
		const oy2 = roundSvgCoord(-l * 0.68)
		const ix1 = roundSvgCoord(w * 1.0)
		const iy1 = roundSvgCoord(-l * 0.24)
		const ix2 = roundSvgCoord(s + w * 0.64)
		const iy2 = roundSvgCoord(-l * 0.64)
		return {
			litPath: `M 0 0 C ${ox1} ${oy1} ${ox2} ${oy2} ${s} ${-l} Q ${rx} ${ry} 0 0 Z`,
			shadePath: `M 0 0 C ${ix1} ${iy1} ${ix2} ${iy2} ${s} ${-l} Q ${rx} ${ry} 0 0 Z`,
			ridgePath: `M 0 ${roundSvgCoord(-l * 0.08)} Q ${rx} ${ry} ${roundSvgCoord(s * 0.92)} ${roundSvgCoord(-l * 0.92)}`
		}
	}

	const rx = roundSvgCoord(s * 0.36)
	const ry = roundSvgCoord(-l * 0.52)
	const ox1 = roundSvgCoord(-w * 1.12)
	const oy1 = roundSvgCoord(-l * 0.28)
	const ox2 = roundSvgCoord(s - w * 0.78)
	const oy2 = roundSvgCoord(-l * 0.68)
	const ix1 = roundSvgCoord(w * 0.96)
	const iy1 = roundSvgCoord(-l * 0.24)
	const ix2 = roundSvgCoord(s + w * 0.62)
	const iy2 = roundSvgCoord(-l * 0.66)
	return {
		litPath: `M 0 0 C ${ox1} ${oy1} ${ox2} ${oy2} ${s} ${-l} Q ${rx} ${ry} 0 0 Z`,
		shadePath: `M 0 0 C ${ix1} ${iy1} ${ix2} ${iy2} ${s} ${-l} Q ${rx} ${ry} 0 0 Z`,
		ridgePath: `M 0 ${roundSvgCoord(-l * 0.1)} Q ${rx} ${ry} ${roundSvgCoord(s * 0.9)} ${roundSvgCoord(-l * 0.9)}`
	}
}

function MirroredWingLayer({
	blades,
	palette,
	layerSlot = "wreath-layer"
}: {
	readonly blades: ReadonlyArray<WingBladeSpec>
	readonly palette: WingPalette
	readonly layerSlot?: string | undefined
}) {
	const strokeWidth = palette.strokeWidth ?? 0.95
	return (
		<g data-slot={layerSlot}>
			{blades.map((blade) => {
				const leftPt = polarPoint(80, 80, blade.radius, blade.angleDeg)
				const rightX = roundSvgCoord(160 - leftPt.x)
				const rotDeg = roundSvgCoord(blade.angleDeg - 180 + blade.rotOffsetDeg)
				const paths = buildBladeFacetPaths(blade)
				return (
					<g
						key={`${blade.angleDeg}-${blade.radius}-${blade.length}`}
						data-slot="wreath-leaf-pair"
						data-angle={blade.angleDeg}
						data-length={blade.length}
						data-width={blade.width}
					>
						<g transform={`translate(${leftPt.x} ${leftPt.y}) rotate(${rotDeg})`}>
							<path
								d={paths.shadePath}
								fill={palette.shadeFill}
								stroke={palette.stroke}
								strokeWidth={strokeWidth}
								strokeLinejoin="round"
							/>
							<path
								d={paths.litPath}
								fill={palette.litFill}
								stroke={palette.stroke}
								strokeWidth={strokeWidth}
								strokeLinejoin="round"
							/>
							<path
								d={paths.ridgePath}
								stroke={palette.ridgeHighlight}
								strokeOpacity="0.82"
								strokeWidth="0.9"
								strokeLinecap="round"
							/>
						</g>
						<g
							transform={`translate(${rightX} ${leftPt.y}) scale(-1 1) rotate(${rotDeg})`}
						>
							<path
								d={paths.shadePath}
								fill={palette.shadeFill}
								stroke={palette.stroke}
								strokeWidth={strokeWidth}
								strokeLinejoin="round"
							/>
							<path
								d={paths.litPath}
								fill={palette.litFill}
								stroke={palette.stroke}
								strokeWidth={strokeWidth}
								strokeLinejoin="round"
							/>
							<path
								d={paths.ridgePath}
								stroke={palette.ridgeHighlight}
								strokeOpacity="0.82"
								strokeWidth="0.9"
								strokeLinecap="round"
							/>
						</g>
					</g>
				)
			})}
		</g>
	)
}

function StarGlint({
	cx,
	cy,
	size,
	fill = "#FFFFFF",
	opacity = 0.96
}: {
	readonly cx: number
	readonly cy: number
	readonly size: number
	readonly fill?: string | undefined
	readonly opacity?: number | undefined
}) {
	const r = roundSvgCoord(size)
	const inner = roundSvgCoord(size * 0.24)
	return (
		<g opacity={opacity}>
			<polygon
				points={`${cx},${roundSvgCoord(cy - r)} ${roundSvgCoord(cx + inner)},${roundSvgCoord(cy - inner)} ${roundSvgCoord(cx + r)},${cy} ${roundSvgCoord(cx + inner)},${roundSvgCoord(cy + inner)} ${cx},${roundSvgCoord(cy + r)} ${roundSvgCoord(cx - inner)},${roundSvgCoord(cy + inner)} ${roundSvgCoord(cx - r)},${cy} ${roundSvgCoord(cx - inner)},${roundSvgCoord(cy - inner)}`}
				fill={fill}
			/>
			<circle cx={cx} cy={cy} r={roundSvgCoord(size * 0.18)} fill="#FFFFFF" />
		</g>
	)
}

const IRON_RIVET_POINTS = [45, 135, 225, 315].map((angleDeg) => ({
	angleDeg,
	...polarPoint(80, 80, 50.8, angleDeg)
}))

const BRONZE_WING_BLADES: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 158,
		radius: 53.8,
		length: 14.8,
		width: 4.2,
		sweep: 1.8,
		rotOffsetDeg: -8,
		variant: "laurel"
	},
	{
		angleDeg: 135,
		radius: 54.2,
		length: 21.5,
		width: 5.9,
		sweep: 2.7,
		rotOffsetDeg: -9,
		variant: "laurel"
	},
	{
		angleDeg: 112,
		radius: 54.6,
		length: 28.5,
		width: 7.6,
		sweep: 3.8,
		rotOffsetDeg: -10,
		variant: "laurel"
	}
]

const SILVER_WING_BLADES: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 182,
		radius: 53.6,
		length: 13.2,
		width: 3.7,
		sweep: 1.5,
		rotOffsetDeg: -7,
		variant: "laurel"
	},
	{
		angleDeg: 158,
		radius: 54.0,
		length: 18.4,
		width: 5.0,
		sweep: 2.2,
		rotOffsetDeg: -8,
		variant: "laurel"
	},
	{
		angleDeg: 135,
		radius: 54.4,
		length: 23.8,
		width: 6.4,
		sweep: 3.0,
		rotOffsetDeg: -9,
		variant: "laurel"
	},
	{
		angleDeg: 112,
		radius: 54.8,
		length: 29.5,
		width: 7.8,
		sweep: 3.9,
		rotOffsetDeg: -10,
		variant: "laurel"
	}
]

const GOLD_WING_BLADES: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 206,
		radius: 53.4,
		length: 11.8,
		width: 3.3,
		sweep: 1.3,
		rotOffsetDeg: -6,
		variant: "laurel"
	},
	{
		angleDeg: 182,
		radius: 53.8,
		length: 16.0,
		width: 4.4,
		sweep: 1.9,
		rotOffsetDeg: -7,
		variant: "laurel"
	},
	{
		angleDeg: 158,
		radius: 54.2,
		length: 20.6,
		width: 5.5,
		sweep: 2.5,
		rotOffsetDeg: -8,
		variant: "laurel"
	},
	{
		angleDeg: 135,
		radius: 54.6,
		length: 25.4,
		width: 6.8,
		sweep: 3.2,
		rotOffsetDeg: -9,
		variant: "laurel"
	},
	{
		angleDeg: 112,
		radius: 55.0,
		length: 30.5,
		width: 8.0,
		sweep: 4.0,
		rotOffsetDeg: -10,
		variant: "laurel"
	}
]

const PLATINUM_OUTER_LEAVES: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 196,
		radius: 54.4,
		length: 14.8,
		width: 3.8,
		sweep: 1.4,
		rotOffsetDeg: -13,
		variant: "laurel"
	},
	{
		angleDeg: 170,
		radius: 55.0,
		length: 20.2,
		width: 5.1,
		sweep: 2.1,
		rotOffsetDeg: -15,
		variant: "laurel"
	},
	{
		angleDeg: 143,
		radius: 55.4,
		length: 25.8,
		width: 6.4,
		sweep: 2.9,
		rotOffsetDeg: -16,
		variant: "laurel"
	},
	{
		angleDeg: 116,
		radius: 55.8,
		length: 31.8,
		width: 7.8,
		sweep: 3.8,
		rotOffsetDeg: -17,
		variant: "laurel"
	}
]

const PLATINUM_INNER_LEAVES: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 210,
		radius: 53.4,
		length: 11.4,
		width: 3.2,
		sweep: 1.2,
		rotOffsetDeg: -6,
		variant: "laurel"
	},
	{
		angleDeg: 185,
		radius: 53.8,
		length: 15.4,
		width: 4.1,
		sweep: 1.8,
		rotOffsetDeg: -7,
		variant: "laurel"
	},
	{
		angleDeg: 160,
		radius: 54.2,
		length: 19.8,
		width: 5.2,
		sweep: 2.4,
		rotOffsetDeg: -8,
		variant: "laurel"
	},
	{
		angleDeg: 136,
		radius: 54.6,
		length: 24.6,
		width: 6.4,
		sweep: 3.1,
		rotOffsetDeg: -9,
		variant: "laurel"
	},
	{
		angleDeg: 112,
		radius: 55.0,
		length: 29.5,
		width: 7.6,
		sweep: 3.8,
		rotOffsetDeg: -10,
		variant: "laurel"
	}
]

const DIAMOND_OUTER_SHARDS: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 216,
		radius: 54.2,
		length: 12.6,
		width: 3.2,
		sweep: 1.0,
		rotOffsetDeg: -14,
		variant: "crystal"
	},
	{
		angleDeg: 191,
		radius: 54.8,
		length: 17.0,
		width: 4.2,
		sweep: 1.5,
		rotOffsetDeg: -16,
		variant: "crystal"
	},
	{
		angleDeg: 166,
		radius: 55.2,
		length: 22.0,
		width: 5.3,
		sweep: 2.1,
		rotOffsetDeg: -17,
		variant: "crystal"
	},
	{
		angleDeg: 141,
		radius: 55.6,
		length: 27.4,
		width: 6.5,
		sweep: 2.8,
		rotOffsetDeg: -18,
		variant: "crystal"
	},
	{
		angleDeg: 115,
		radius: 56.0,
		length: 33.2,
		width: 7.8,
		sweep: 3.6,
		rotOffsetDeg: -19,
		variant: "crystal"
	}
]

const DIAMOND_INNER_FACETS: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 208,
		radius: 53.2,
		length: 11.2,
		width: 3.1,
		sweep: 1.1,
		rotOffsetDeg: -6,
		variant: "crystal"
	},
	{
		angleDeg: 183,
		radius: 53.6,
		length: 15.0,
		width: 4.0,
		sweep: 1.6,
		rotOffsetDeg: -7,
		variant: "crystal"
	},
	{
		angleDeg: 158,
		radius: 54.0,
		length: 19.2,
		width: 5.0,
		sweep: 2.2,
		rotOffsetDeg: -8,
		variant: "crystal"
	},
	{
		angleDeg: 134,
		radius: 54.4,
		length: 23.8,
		width: 6.1,
		sweep: 2.9,
		rotOffsetDeg: -9,
		variant: "crystal"
	},
	{
		angleDeg: 110,
		radius: 54.8,
		length: 28.6,
		width: 7.3,
		sweep: 3.6,
		rotOffsetDeg: -10,
		variant: "crystal"
	}
]

const MASTER_AMETHYST_PLUMES: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 224,
		radius: 54.2,
		length: 11.8,
		width: 3.2,
		sweep: 1.2,
		rotOffsetDeg: -13,
		variant: "plume"
	},
	{
		angleDeg: 201,
		radius: 54.8,
		length: 15.8,
		width: 4.1,
		sweep: 1.8,
		rotOffsetDeg: -15,
		variant: "plume"
	},
	{
		angleDeg: 178,
		radius: 55.2,
		length: 20.2,
		width: 5.1,
		sweep: 2.4,
		rotOffsetDeg: -16,
		variant: "plume"
	},
	{
		angleDeg: 155,
		radius: 55.6,
		length: 24.8,
		width: 6.2,
		sweep: 3.1,
		rotOffsetDeg: -17,
		variant: "plume"
	},
	{
		angleDeg: 132,
		radius: 55.8,
		length: 29.6,
		width: 7.3,
		sweep: 3.8,
		rotOffsetDeg: -18,
		variant: "plume"
	},
	{
		angleDeg: 109,
		radius: 56.2,
		length: 34.6,
		width: 8.4,
		sweep: 4.6,
		rotOffsetDeg: -19,
		variant: "plume"
	}
]

const MASTER_GOLD_GUARD_BLADES: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 206,
		radius: 53.2,
		length: 11.2,
		width: 3.1,
		sweep: 1.2,
		rotOffsetDeg: -6,
		variant: "laurel"
	},
	{
		angleDeg: 182,
		radius: 53.6,
		length: 15.0,
		width: 4.0,
		sweep: 1.7,
		rotOffsetDeg: -7,
		variant: "laurel"
	},
	{
		angleDeg: 158,
		radius: 54.0,
		length: 19.2,
		width: 5.0,
		sweep: 2.3,
		rotOffsetDeg: -8,
		variant: "laurel"
	},
	{
		angleDeg: 135,
		radius: 54.4,
		length: 23.8,
		width: 6.1,
		sweep: 3.0,
		rotOffsetDeg: -9,
		variant: "laurel"
	},
	{
		angleDeg: 112,
		radius: 54.8,
		length: 28.6,
		width: 7.3,
		sweep: 3.7,
		rotOffsetDeg: -10,
		variant: "laurel"
	}
]

const DIAMOND_BEZEL_TICKS = Array.from({ length: 16 }, (_, idx) => {
	const angleDeg = -67.5 + idx * 22.5
	const inner = polarPoint(80, 80, 48.2, angleDeg)
	const outer = polarPoint(80, 80, 52.8, angleDeg)
	return { angleDeg, x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y }
})

const EDUCATOR_ROSETTE_PATH = buildScallopedRosettePath(80, 80, 56.2, 59.8, 24)
const EDUCATOR_CROWN_DOTS = Array.from({ length: 16 }, (_, idx) => {
	const angleDeg = -67.5 + idx * 22.5
	const pt = polarPoint(80, 80, 51.4, angleDeg)
	const isBottomGap = angleDeg > 65 && angleDeg < 115
	return { angleDeg, isBottomGap, x: pt.x, y: pt.y }
})
const EDUCATOR_WING_BLADES: ReadonlyArray<WingBladeSpec> = [
	{
		angleDeg: 158,
		radius: 57.2,
		length: 13.8,
		width: 3.8,
		sweep: 1.6,
		rotOffsetDeg: -8,
		variant: "laurel"
	},
	{
		angleDeg: 136,
		radius: 57.6,
		length: 19.6,
		width: 5.3,
		sweep: 2.4,
		rotOffsetDeg: -9,
		variant: "laurel"
	},
	{
		angleDeg: 114,
		radius: 58.0,
		length: 25.5,
		width: 6.8,
		sweep: 3.3,
		rotOffsetDeg: -10,
		variant: "laurel"
	}
]

interface FrameLayerProps {
	readonly idBase: string
}

function RankIronFrameLayers({ idBase }: FrameLayerProps) {
	const metalId = `${idBase}-metal`
	const grooveId = `${idBase}-groove`
	const studId = `${idBase}-stud`
	return (
		<>
			<defs>
				<linearGradient id={metalId} x1="28" y1="24" x2="132" y2="136" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#8B939E" }} />
					<stop offset="28%" style={{ stopColor: "#525862" }} />
					<stop offset="68%" style={{ stopColor: "#2C3038" }} />
					<stop offset="100%" style={{ stopColor: "#636A75" }} />
				</linearGradient>
				<linearGradient id={grooveId} x1="34" y1="30" x2="126" y2="130" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#262A31" }} />
					<stop offset="50%" style={{ stopColor: "#14171C" }} />
					<stop offset="100%" style={{ stopColor: "#23272E" }} />
				</linearGradient>
				<linearGradient id={studId} x1="72" y1="124" x2="88" y2="140" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#7C8490" }} />
					<stop offset="52%" style={{ stopColor: "#3F454F" }} />
					<stop offset="100%" style={{ stopColor: "#1F2329" }} />
				</linearGradient>
			</defs>
			<circle cx="80" cy="80" r="55.2" stroke="#111318" strokeWidth="1.8" />
			<circle cx="80" cy="80" r="53.6" stroke={`url(#${metalId})`} strokeWidth="3.3" />
			<circle cx="80" cy="80" r="50.4" stroke={`url(#${grooveId})`} strokeWidth="5.4" />
			<circle cx="80" cy="80" r="47.2" stroke={`url(#${metalId})`} strokeWidth="1.9" />
			<circle cx="80" cy="80" r="54.2" stroke="#B6BDC7" strokeOpacity="0.34" strokeWidth="0.8" />
			{IRON_RIVET_POINTS.map((rivet) => (
				<g key={rivet.angleDeg}>
					<circle cx={rivet.x} cy={rivet.y} r="2.6" fill="#5D646F" stroke="#14171C" strokeWidth="1.05" />
					<circle cx={rivet.x} cy={rivet.y} r="0.95" fill="#23272E" />
				</g>
			))}
			<polygon points="80,23.2 84.5,28.8 75.5,28.8" fill={`url(#${studId})`} stroke="#14171C" strokeWidth="1.1" strokeLinejoin="round" />
			<polygon
				points="80,124.2 86.4,127.8 86.4,135.2 80,138.8 73.6,135.2 73.6,127.8"
				fill={`url(#${studId})`}
				stroke="#14171C"
				strokeWidth="1.4"
				strokeLinejoin="round"
			/>
			<polygon
				points="80,126.8 83.8,129 83.8,134 80,136.2 76.2,134 76.2,129"
				fill="#2D323A"
				stroke="#8B939E"
				strokeOpacity="0.48"
				strokeWidth="0.8"
			/>
		</>
	)
}

function RankBronzeFrameLayers({ idBase }: FrameLayerProps) {
	const ringId = `${idBase}-ring`
	const innerId = `${idBase}-inner`
	const bladeLitId = `${idBase}-blade-lit`
	const bladeShadeId = `${idBase}-blade-shade`
	const claspId = `${idBase}-clasp`
	return (
		<>
			<defs>
				<linearGradient id={ringId} x1="26" y1="22" x2="134" y2="138" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#F9D4AF" }} />
					<stop offset="28%" style={{ stopColor: "#D48144" }} />
					<stop offset="68%" style={{ stopColor: "#984A1E" }} />
					<stop offset="100%" style={{ stopColor: "#C8733B" }} />
				</linearGradient>
				<linearGradient id={innerId} x1="32" y1="30" x2="128" y2="130" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#7E3A14" }} />
					<stop offset="50%" style={{ stopColor: "#54230B" }} />
					<stop offset="100%" style={{ stopColor: "#6E3110" }} />
				</linearGradient>
				<linearGradient id={bladeLitId} x1="0" y1="0" x2="0" y2="-28" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#BD6932" }} />
					<stop offset="54%" style={{ stopColor: "#E8A26A" }} />
					<stop offset="100%" style={{ stopColor: "#FDE7D2" }} />
				</linearGradient>
				<linearGradient id={bladeShadeId} x1="0" y1="0" x2="0" y2="-28" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#6E3110" }} />
					<stop offset="56%" style={{ stopColor: "#A04F20" }} />
					<stop offset="100%" style={{ stopColor: "#D17E46" }} />
				</linearGradient>
				<linearGradient id={claspId} x1="72" y1="123" x2="88" y2="141" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#F9D4AF" }} />
					<stop offset="48%" style={{ stopColor: "#C46E36" }} />
					<stop offset="100%" style={{ stopColor: "#6E3110" }} />
				</linearGradient>
			</defs>
			<circle cx="80" cy="80" r="55.6" stroke="#54230B" strokeWidth="1.5" />
			<circle cx="80" cy="80" r="51.4" stroke={`url(#${ringId})`} strokeWidth="7.4" />
			<circle cx="80" cy="80" r="50.4" stroke={`url(#${innerId})`} strokeWidth="2.1" />
			<circle cx="80" cy="80" r="53.4" stroke="#FDE7D2" strokeOpacity="0.45" strokeWidth="0.9" />
			<circle cx="80" cy="80" r="47.4" stroke="#54230B" strokeOpacity="0.65" strokeWidth="1.0" />
			<MirroredWingLayer
				blades={BRONZE_WING_BLADES}
				palette={{
					litFill: `url(#${bladeLitId})`,
					shadeFill: `url(#${bladeShadeId})`,
					stroke: "#54230B",
					ridgeHighlight: "#FFF0E0",
					strokeWidth: 0.85
				}}
			/>
			<circle cx="80" cy="131.8" r="8.6" fill={`url(#${claspId})`} stroke="#54230B" strokeWidth="1.35" />
			<circle cx="80" cy="131.8" r="5.0" fill={`url(#${innerId})`} stroke="#F2B885" strokeWidth="1.15" />
			<StarGlint cx={46} cy={40} size={6.0} fill="#FFF5EB" />
		</>
	)
}

function RankSilverFrameLayers({ idBase }: FrameLayerProps) {
	const ringId = `${idBase}-ring`
	const grooveId = `${idBase}-groove`
	const bladeLitId = `${idBase}-blade-lit`
	const bladeShadeId = `${idBase}-blade-shade`
	const crestLitId = `${idBase}-crest-lit`
	const crestShadeId = `${idBase}-crest-shade`
	return (
		<>
			<defs>
				<linearGradient id={ringId} x1="26" y1="20" x2="134" y2="140" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFFFF" }} />
					<stop offset="28%" style={{ stopColor: "#E2E8F0" }} />
					<stop offset="68%" style={{ stopColor: "#8D9BAE" }} />
					<stop offset="100%" style={{ stopColor: "#F1F5F9" }} />
				</linearGradient>
				<linearGradient id={grooveId} x1="34" y1="28" x2="126" y2="132" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#748396" }} />
					<stop offset="50%" style={{ stopColor: "#4E5D70" }} />
					<stop offset="100%" style={{ stopColor: "#667588" }} />
				</linearGradient>
				<linearGradient id={bladeLitId} x1="0" y1="0" x2="0" y2="-30" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#B3C0CF" }} />
					<stop offset="50%" style={{ stopColor: "#EDF2F7" }} />
					<stop offset="100%" style={{ stopColor: "#FFFFFF" }} />
				</linearGradient>
				<linearGradient id={bladeShadeId} x1="0" y1="0" x2="0" y2="-30" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#5C6B7E" }} />
					<stop offset="56%" style={{ stopColor: "#8E9DB0" }} />
					<stop offset="100%" style={{ stopColor: "#D8E1EC" }} />
				</linearGradient>
				<linearGradient id={crestLitId} x1="60" y1="14" x2="80" y2="34" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFFFF" }} />
					<stop offset="100%" style={{ stopColor: "#E2E8F0" }} />
				</linearGradient>
				<linearGradient id={crestShadeId} x1="80" y1="14" x2="100" y2="34" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#CBD5E1" }} />
					<stop offset="100%" style={{ stopColor: "#748396" }} />
				</linearGradient>
			</defs>
			<circle cx="80" cy="80" r="55.8" stroke="#475569" strokeWidth="1.45" />
			<circle cx="80" cy="80" r="51.5" stroke={`url(#${ringId})`} strokeWidth="7.6" />
			<circle cx="80" cy="80" r="50.4" stroke={`url(#${grooveId})`} strokeWidth="2.0" />
			<circle cx="80" cy="80" r="53.6" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="0.95" />
			<circle cx="80" cy="80" r="47.4" stroke="#475569" strokeOpacity="0.55" strokeWidth="0.95" />
			<path
				d="M 55 32.5 Q 68 25 80 14 L 80 28.5 Q 69 29 58 35 Z"
				fill={`url(#${crestLitId})`}
				stroke="#475569"
				strokeWidth="1.1"
				strokeLinejoin="round"
			/>
			<path
				d="M 105 32.5 Q 92 25 80 14 L 80 28.5 Q 91 29 102 35 Z"
				fill={`url(#${crestShadeId})`}
				stroke="#475569"
				strokeWidth="1.1"
				strokeLinejoin="round"
			/>
			<line x1="80" y1="15.5" x2="80" y2="27.5" stroke="#FFFFFF" strokeWidth="1.15" strokeLinecap="round" />
			<MirroredWingLayer
				blades={SILVER_WING_BLADES}
				palette={{
					litFill: `url(#${bladeLitId})`,
					shadeFill: `url(#${bladeShadeId})`,
					stroke: "#475569",
					ridgeHighlight: "#FFFFFF",
					strokeWidth: 0.85
				}}
			/>
			<circle cx="80" cy="132" r="9.0" fill={`url(#${ringId})`} stroke="#475569" strokeWidth="1.3" />
			<circle cx="80" cy="132" r="5.4" fill={`url(#${grooveId})`} stroke="#F8FAFC" strokeWidth="1.15" />
			<StarGlint cx={47} cy={42} size={7.0} fill="#FFFFFF" />
			<StarGlint cx={80} cy={14.8} size={5.2} fill="#FFFFFF" />
		</>
	)
}

function RankGoldFrameLayers({ idBase }: FrameLayerProps) {
	const ringId = `${idBase}-ring`
	const grooveId = `${idBase}-groove`
	const bladeLitId = `${idBase}-blade-lit`
	const bladeShadeId = `${idBase}-blade-shade`
	const crestLitId = `${idBase}-crest-lit`
	const crestShadeId = `${idBase}-crest-shade`
	return (
		<>
			<defs>
				<linearGradient id={ringId} x1="24" y1="18" x2="136" y2="142" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFDF0" }} />
					<stop offset="28%" style={{ stopColor: "#FDE047" }} />
					<stop offset="66%" style={{ stopColor: "#D97706" }} />
					<stop offset="100%" style={{ stopColor: "#FCD34D" }} />
				</linearGradient>
				<linearGradient id={grooveId} x1="34" y1="28" x2="126" y2="132" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#B45309" }} />
					<stop offset="50%" style={{ stopColor: "#854D0E" }} />
					<stop offset="100%" style={{ stopColor: "#A16207" }} />
				</linearGradient>
				<linearGradient id={bladeLitId} x1="0" y1="0" x2="0" y2="-31" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#E59A0B" }} />
					<stop offset="48%" style={{ stopColor: "#FDE047" }} />
					<stop offset="100%" style={{ stopColor: "#FFFBEB" }} />
				</linearGradient>
				<linearGradient id={bladeShadeId} x1="0" y1="0" x2="0" y2="-31" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#9A4E0A" }} />
					<stop offset="54%" style={{ stopColor: "#CA8A04" }} />
					<stop offset="100%" style={{ stopColor: "#FBBF24" }} />
				</linearGradient>
				<linearGradient id={crestLitId} x1="56" y1="11" x2="80" y2="32" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFDF0" }} />
					<stop offset="100%" style={{ stopColor: "#FCD34D" }} />
				</linearGradient>
				<linearGradient id={crestShadeId} x1="80" y1="11" x2="104" y2="32" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#F59E0B" }} />
					<stop offset="100%" style={{ stopColor: "#B45309" }} />
				</linearGradient>
			</defs>
			<circle cx="80" cy="80" r="56.0" stroke="#78350F" strokeWidth="1.5" />
			<circle cx="80" cy="80" r="51.5" stroke={`url(#${ringId})`} strokeWidth="7.8" />
			<circle cx="80" cy="80" r="50.4" stroke={`url(#${grooveId})`} strokeWidth="2.0" />
			<circle cx="80" cy="80" r="53.6" stroke="#FFFBEB" strokeOpacity="0.65" strokeWidth="0.95" />
			<circle cx="80" cy="80" r="47.4" stroke="#78350F" strokeOpacity="0.55" strokeWidth="0.95" />
			<path
				d="M 52 34 Q 67 24 80 11 L 80 28 Q 68 28.5 56 36 Z"
				fill={`url(#${crestLitId})`}
				stroke="#78350F"
				strokeWidth="1.1"
				strokeLinejoin="round"
			/>
			<path
				d="M 108 34 Q 93 24 80 11 L 80 28 Q 92 28.5 104 36 Z"
				fill={`url(#${crestShadeId})`}
				stroke="#78350F"
				strokeWidth="1.1"
				strokeLinejoin="round"
			/>
			<line x1="80" y1="13" x2="80" y2="27" stroke="#FFFBEB" strokeWidth="1.25" strokeLinecap="round" />
			<MirroredWingLayer
				blades={GOLD_WING_BLADES}
				palette={{
					litFill: `url(#${bladeLitId})`,
					shadeFill: `url(#${bladeShadeId})`,
					stroke: "#78350F",
					ridgeHighlight: "#FFFDF0",
					strokeWidth: 0.85
				}}
			/>
			<circle cx="80" cy="132.5" r="9.4" fill={`url(#${ringId})`} stroke="#78350F" strokeWidth="1.35" />
			<circle cx="80" cy="132.5" r="5.9" fill={`url(#${bladeShadeId})`} stroke="#FEF08A" strokeWidth="1.25" />
			<circle cx="80" cy="132.5" r="2.5" fill="#FFFDF0" />
			<StarGlint cx={47} cy={41} size={7.4} fill="#FFFDF0" />
			<StarGlint cx={113} cy={41} size={5.2} fill="#FEF08A" opacity={0.88} />
			<StarGlint cx={80} cy={12} size={5.8} fill="#FFFFFF" />
		</>
	)
}

function RankPlatinumFrameLayers({ idBase }: FrameLayerProps) {
	const platRingId = `${idBase}-plat-ring`
	const rhodiumPinstripeId = `${idBase}-rhodium-pinstripe`
	const platInnerLitId = `${idBase}-plat-inner-lit`
	const platInnerShadeId = `${idBase}-plat-inner-shade`
	const platOuterLitId = `${idBase}-plat-outer-lit`
	const platOuterShadeId = `${idBase}-plat-outer-shade`
	const pearlGemId = `${idBase}-pearl-gem`
	return (
		<>
			<defs>
				<linearGradient id={platRingId} x1="24" y1="18" x2="136" y2="142" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFFFF" }} />
					<stop offset="28%" style={{ stopColor: "#F8FAFC" }} />
					<stop offset="56%" style={{ stopColor: "#D8E0EB" }} />
					<stop offset="82%" style={{ stopColor: "#F3F5F9" }} />
					<stop offset="100%" style={{ stopColor: "#FFFFFF" }} />
				</linearGradient>
				<linearGradient id={rhodiumPinstripeId} x1="30" y1="24" x2="130" y2="136" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#64748B" }} />
					<stop offset="50%" style={{ stopColor: "#334155" }} />
					<stop offset="100%" style={{ stopColor: "#526074" }} />
				</linearGradient>
				<linearGradient id={platOuterLitId} x1="0" y1="0" x2="0" y2="-33" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#C3CDD9" }} />
					<stop offset="48%" style={{ stopColor: "#EEF2F7" }} />
					<stop offset="100%" style={{ stopColor: "#FFFFFF" }} />
				</linearGradient>
				<linearGradient id={platOuterShadeId} x1="0" y1="0" x2="0" y2="-33" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#6B788A" }} />
					<stop offset="54%" style={{ stopColor: "#A8B4C4" }} />
					<stop offset="100%" style={{ stopColor: "#E5EBF2" }} />
				</linearGradient>
				<linearGradient id={platInnerLitId} x1="0" y1="0" x2="0" y2="-31" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#DCE3EC" }} />
					<stop offset="45%" style={{ stopColor: "#F8FAFC" }} />
					<stop offset="100%" style={{ stopColor: "#FFFFFF" }} />
				</linearGradient>
				<linearGradient id={platInnerShadeId} x1="0" y1="0" x2="0" y2="-31" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#8694A6" }} />
					<stop offset="52%" style={{ stopColor: "#C5D0DD" }} />
					<stop offset="100%" style={{ stopColor: "#F1F5F9" }} />
				</linearGradient>
				<linearGradient id={pearlGemId} x1="72" y1="12" x2="88" y2="34" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFFFF" }} />
					<stop offset="44%" style={{ stopColor: "#EEF4FB" }} />
					<stop offset="100%" style={{ stopColor: "#9BA9BC" }} />
				</linearGradient>
			</defs>
			<MirroredWingLayer
				layerSlot="wreath-outer"
				blades={PLATINUM_OUTER_LEAVES}
				palette={{
					litFill: `url(#${platOuterLitId})`,
					shadeFill: `url(#${platOuterShadeId})`,
					stroke: "#4E5B6E",
					ridgeHighlight: "#FFFFFF",
					strokeWidth: 0.85
				}}
			/>
			<circle cx="80" cy="80" r="56.0" stroke="#475569" strokeWidth="1.45" />
			<circle cx="80" cy="80" r="51.5" stroke={`url(#${platRingId})`} strokeWidth="7.8" />
			<circle cx="80" cy="80" r="50.4" stroke={`url(#${rhodiumPinstripeId})`} strokeWidth="1.85" />
			<circle cx="80" cy="80" r="53.8" stroke="#FFFFFF" strokeOpacity="0.88" strokeWidth="1.15" />
			<circle cx="80" cy="80" r="47.4" stroke="#64748B" strokeOpacity="0.55" strokeWidth="0.95" />
			<MirroredWingLayer
				layerSlot="wreath-inner"
				blades={PLATINUM_INNER_LEAVES}
				palette={{
					litFill: `url(#${platInnerLitId})`,
					shadeFill: `url(#${platInnerShadeId})`,
					stroke: "#4E5B6E",
					ridgeHighlight: "#FFFFFF",
					strokeWidth: 0.85
				}}
			/>
			<polygon
				points="49,35 66,22 72,27 80,10 88,27 94,22 111,35 98,35 80,27 62,35"
				fill={`url(#${platRingId})`}
				stroke="#475569"
				strokeWidth="1.15"
				strokeLinejoin="round"
			/>
			<polygon
				points="80,12.5 85.4,21.5 80,29 74.6,21.5"
				fill={`url(#${pearlGemId})`}
				stroke="#475569"
				strokeWidth="1.05"
				strokeLinejoin="round"
			/>
			<polygon points="80,12.5 85.4,21.5 80,21.5" fill="#FFFFFF" fillOpacity="0.96" />
			<polygon
				points="80,122.2 90.2,127.6 88,137.4 80,143.2 72,137.4 69.8,127.6"
				fill={`url(#${platRingId})`}
				stroke="#475569"
				strokeWidth="1.3"
				strokeLinejoin="round"
			/>
			<polygon
				points="80,125.6 86,129.4 84.5,135.8 80,139.6 75.5,135.8 74,129.4"
				fill={`url(#${rhodiumPinstripeId})`}
				stroke="#FFFFFF"
				strokeWidth="1.15"
				strokeLinejoin="round"
			/>
			<polygon points="80,127.6 83.4,130.6 80,136.4 76.6,130.6" fill={`url(#${pearlGemId})`} />
			<StarGlint cx={44} cy={38} size={7.4} fill="#FFFFFF" />
			<StarGlint cx={116} cy={38} size={5.6} fill="#F8FAFC" />
			<StarGlint cx={80} cy={11.5} size={6.4} fill="#FFFFFF" />
		</>
	)
}

function RankDiamondFrameLayers({ idBase }: FrameLayerProps) {
	const crystalRingId = `${idBase}-crystal-ring`
	const facetTrackId = `${idBase}-facet-track`
	const crystalLitId = `${idBase}-crystal-lit`
	const crystalShadeId = `${idBase}-crystal-shade`
	const prismLitId = `${idBase}-prism-lit`
	const prismShadeId = `${idBase}-prism-shade`
	const diamondGemId = `${idBase}-diamond-gem`
	return (
		<>
			<defs>
				<linearGradient id={crystalRingId} x1="22" y1="16" x2="138" y2="144" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFFFF" }} />
					<stop offset="28%" style={{ stopColor: "#F2FAFF" }} />
					<stop offset="56%" style={{ stopColor: "#BAE6FD" }} />
					<stop offset="80%" style={{ stopColor: "#E0E7FF" }} />
					<stop offset="100%" style={{ stopColor: "#FFFFFF" }} />
				</linearGradient>
				<linearGradient id={facetTrackId} x1="30" y1="24" x2="130" y2="136" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#BAE6FD" }} />
					<stop offset="50%" style={{ stopColor: "#60A5FA" }} />
					<stop offset="78%" style={{ stopColor: "#A5B4FC" }} />
					<stop offset="100%" style={{ stopColor: "#E0F2FE" }} />
				</linearGradient>
				<linearGradient id={crystalLitId} x1="0" y1="0" x2="0" y2="-34" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#DCF2FF" }} />
					<stop offset="44%" style={{ stopColor: "#F7FCFF" }} />
					<stop offset="100%" style={{ stopColor: "#FFFFFF" }} />
				</linearGradient>
				<linearGradient id={crystalShadeId} x1="0" y1="0" x2="0" y2="-34" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#7DD3FC" }} />
					<stop offset="48%" style={{ stopColor: "#C7E9FE" }} />
					<stop offset="80%" style={{ stopColor: "#E0E7FF" }} />
					<stop offset="100%" style={{ stopColor: "#FFFFFF" }} />
				</linearGradient>
				<linearGradient id={prismLitId} x1="0" y1="0" x2="0" y2="-30" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#CBEBFF" }} />
					<stop offset="46%" style={{ stopColor: "#F4FBFF" }} />
					<stop offset="100%" style={{ stopColor: "#FFFFFF" }} />
				</linearGradient>
				<linearGradient id={prismShadeId} x1="0" y1="0" x2="0" y2="-30" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#60A5FA" }} />
					<stop offset="52%" style={{ stopColor: "#BAE6FD" }} />
					<stop offset="100%" style={{ stopColor: "#EEF6FF" }} />
				</linearGradient>
				<linearGradient id={diamondGemId} x1="70" y1="122" x2="90" y2="145" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFFFF" }} />
					<stop offset="32%" style={{ stopColor: "#E8F8FF" }} />
					<stop offset="68%" style={{ stopColor: "#BAE6FD" }} />
					<stop offset="100%" style={{ stopColor: "#DDD6FE" }} />
				</linearGradient>
			</defs>
			<MirroredWingLayer
				layerSlot="wreath-outer"
				blades={DIAMOND_OUTER_SHARDS}
				palette={{
					litFill: `url(#${crystalLitId})`,
					shadeFill: `url(#${crystalShadeId})`,
					stroke: "#466FA8",
					ridgeHighlight: "#FFFFFF",
					strokeWidth: 0.85
				}}
			/>
			<circle cx="80" cy="80" r="56.2" stroke="#3B6199" strokeWidth="1.45" />
			<circle cx="80" cy="80" r="51.6" stroke={`url(#${crystalRingId})`} strokeWidth="8.0" />
			<circle cx="80" cy="80" r="50.4" stroke={`url(#${facetTrackId})`} strokeWidth="2.0" />
			{DIAMOND_BEZEL_TICKS.map((tick) => (
				<line
					key={tick.angleDeg}
					x1={tick.x1}
					y1={tick.y1}
					x2={tick.x2}
					y2={tick.y2}
					stroke="#FFFFFF"
					strokeOpacity="0.85"
					strokeWidth="0.85"
				/>
			))}
			<circle cx="80" cy="80" r="53.8" stroke="#FFFFFF" strokeOpacity="0.92" strokeWidth="1.1" />
			<circle cx="80" cy="80" r="47.2" stroke="#60A5FA" strokeOpacity="0.55" strokeWidth="1.0" />
			<MirroredWingLayer
				layerSlot="wreath-inner"
				blades={DIAMOND_INNER_FACETS}
				palette={{
					litFill: `url(#${prismLitId})`,
					shadeFill: `url(#${prismShadeId})`,
					stroke: "#466FA8",
					ridgeHighlight: "#FFFFFF",
					strokeWidth: 0.85
				}}
			/>
			<polygon
				points="56,34 62,15 73,26 80,6.5 87,26 98,15 104,34 89,29 80,32 71,29"
				fill={`url(#${crystalRingId})`}
				stroke="#3B6199"
				strokeWidth="1.15"
				strokeLinejoin="round"
			/>
			<polygon points="80,6.5 86.2,23 80,29.5 73.8,23" fill="#F0F9FF" stroke="#466FA8" strokeWidth="0.95" strokeLinejoin="round" />
			<polygon points="80,6.5 80,29.5 73.8,23" fill="#FFFFFF" />
			<polygon points="62,15 69,27 60,31" fill="#FFFFFF" fillOpacity="0.94" />
			<polygon points="98,15 91,27 100,31" fill="#BAE6FD" fillOpacity="0.9" />
			<polygon
				points="74,122.5 86,122.5 92.2,128.8 92.2,138.2 86,144.5 74,144.5 67.8,138.2 67.8,128.8"
				fill={`url(#${diamondGemId})`}
				stroke="#3B6199"
				strokeWidth="1.25"
				strokeLinejoin="round"
			/>
			<polygon
				points="76.5,127 83.5,127 87.2,130.6 87.2,136.4 83.5,140 76.5,140 72.8,136.4 72.8,130.6"
				fill="#FFFFFF"
				fillOpacity="0.92"
				stroke="#93C5FD"
				strokeWidth="0.95"
			/>
			<line x1="74" y1="122.5" x2="76.5" y2="127" stroke="#466FA8" strokeOpacity="0.55" strokeWidth="0.85" />
			<line x1="86" y1="122.5" x2="83.5" y2="127" stroke="#466FA8" strokeOpacity="0.55" strokeWidth="0.85" />
			<line x1="67.8" y1="128.8" x2="72.8" y2="130.6" stroke="#466FA8" strokeOpacity="0.45" strokeWidth="0.85" />
			<line x1="92.2" y1="128.8" x2="87.2" y2="130.6" stroke="#466FA8" strokeOpacity="0.45" strokeWidth="0.85" />
			<StarGlint cx={80} cy={7.5} size={7.6} fill="#FFFFFF" />
			<StarGlint cx={41} cy={38} size={6.8} fill="#FFFFFF" />
			<StarGlint cx={119} cy={38} size={5.8} fill="#E0F2FE" />
			<StarGlint cx={80} cy={133.5} size={6.0} fill="#FFFFFF" />
		</>
	)
}

function RankMasterFrameLayers({ idBase }: FrameLayerProps) {
	const goldRingId = `${idBase}-gold-ring`
	const plumTrackId = `${idBase}-plum-track`
	const purpleLitId = `${idBase}-purple-lit`
	const purpleShadeId = `${idBase}-purple-shade`
	const goldLitId = `${idBase}-gold-lit`
	const goldShadeId = `${idBase}-gold-shade`
	const orbId = `${idBase}-orb`
	return (
		<>
			<defs>
				<linearGradient id={goldRingId} x1="20" y1="14" x2="140" y2="146" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FFFBEB" }} />
					<stop offset="28%" style={{ stopColor: "#FBBF24" }} />
					<stop offset="68%" style={{ stopColor: "#A16207" }} />
					<stop offset="100%" style={{ stopColor: "#FDE047" }} />
				</linearGradient>
				<linearGradient id={plumTrackId} x1="28" y1="22" x2="132" y2="138" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#581C87" }} />
					<stop offset="50%" style={{ stopColor: "#2E1065" }} />
					<stop offset="100%" style={{ stopColor: "#4C1D95" }} />
				</linearGradient>
				<linearGradient id={purpleLitId} x1="0" y1="0" x2="0" y2="-36" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#7E22CE" }} />
					<stop offset="48%" style={{ stopColor: "#C084FC" }} />
					<stop offset="100%" style={{ stopColor: "#FAE8FF" }} />
				</linearGradient>
				<linearGradient id={purpleShadeId} x1="0" y1="0" x2="0" y2="-36" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#3B0764" }} />
					<stop offset="55%" style={{ stopColor: "#6B21A8" }} />
					<stop offset="100%" style={{ stopColor: "#A855F7" }} />
				</linearGradient>
				<linearGradient id={goldLitId} x1="0" y1="0" x2="0" y2="-28" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#D97706" }} />
					<stop offset="50%" style={{ stopColor: "#FCD34D" }} />
					<stop offset="100%" style={{ stopColor: "#FFFBEB" }} />
				</linearGradient>
				<linearGradient id={goldShadeId} x1="0" y1="0" x2="0" y2="-28" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#713F12" }} />
					<stop offset="58%" style={{ stopColor: "#B45309" }} />
					<stop offset="100%" style={{ stopColor: "#F59E0B" }} />
				</linearGradient>
				<radialGradient id={orbId} cx="38%" cy="32%" r="65%">
					<stop offset="0%" style={{ stopColor: "#FDF4FF" }} />
					<stop offset="32%" style={{ stopColor: "#D946EF" }} />
					<stop offset="72%" style={{ stopColor: "#7E22CE" }} />
					<stop offset="100%" style={{ stopColor: "#3B0764" }} />
				</radialGradient>
			</defs>
			<MirroredWingLayer
				layerSlot="wreath-outer"
				blades={MASTER_AMETHYST_PLUMES}
				palette={{
					litFill: `url(#${purpleLitId})`,
					shadeFill: `url(#${purpleShadeId})`,
					stroke: "#3B0764",
					ridgeHighlight: "#FAE8FF",
					strokeWidth: 0.85
				}}
			/>
			<circle cx="80" cy="80" r="56.4" stroke="#3B0764" strokeWidth="1.55" />
			<circle cx="80" cy="80" r="51.6" stroke={`url(#${goldRingId})`} strokeWidth="8.2" />
			<circle cx="80" cy="80" r="50.3" stroke={`url(#${plumTrackId})`} strokeWidth="2.3" />
			<circle cx="80" cy="80" r="53.9" stroke="#FFFBEB" strokeOpacity="0.65" strokeWidth="0.95" />
			<circle cx="80" cy="80" r="47.2" stroke="#3B0764" strokeOpacity="0.55" strokeWidth="0.95" />
			<MirroredWingLayer
				layerSlot="wreath-inner"
				blades={MASTER_GOLD_GUARD_BLADES}
				palette={{
					litFill: `url(#${goldLitId})`,
					shadeFill: `url(#${goldShadeId})`,
					stroke: "#78350F",
					ridgeHighlight: "#FFFDF0",
					strokeWidth: 0.85
				}}
			/>
			<path
				d="M 48 37 Q 55 21 59 13 L 69 24 L 80 5 L 91 24 L 101 13 Q 105 21 112 37 Q 96 29 80 30 Q 64 29 48 37 Z"
				fill={`url(#${goldRingId})`}
				stroke="#2E1065"
				strokeWidth="1.4"
				strokeLinejoin="round"
			/>
			<polygon
				points="80,9.5 85.4,19.5 80,27.5 74.6,19.5"
				fill={`url(#${orbId})`}
				stroke="#2E1065"
				strokeWidth="1.15"
				strokeLinejoin="round"
			/>
			<polygon points="80,9.5 80,27.5 74.6,19.5" fill="#F5D0FE" fillOpacity="0.6" />
			<circle cx="60.5" cy="18.2" r="2.3" fill="#F0ABFC" stroke="#2E1065" strokeWidth="0.95" />
			<circle cx="99.5" cy="18.2" r="2.3" fill="#F0ABFC" stroke="#2E1065" strokeWidth="0.95" />
			<path
				d="M 60 132 Q 68 124 80 123 Q 92 124 100 132 L 94 140 Q 87 136 80 144 Q 73 136 66 140 Z"
				fill={`url(#${goldRingId})`}
				stroke="#2E1065"
				strokeWidth="1.35"
				strokeLinejoin="round"
			/>
			<circle cx="80" cy="133.5" r="9.0" fill={`url(#${orbId})`} stroke="#FEF08A" strokeWidth="1.8" />
			<polygon
				points="80,126.5 85.2,133.5 80,140.5 74.8,133.5"
				fill="#FAE8FF"
				fillOpacity="0.32"
				stroke="#F5D0FE"
				strokeWidth="0.85"
			/>
			<StarGlint cx={80} cy={6.2} size={7.4} fill="#FEF9C3" />
			<StarGlint cx={39} cy={36} size={6.6} fill="#FAE8FF" />
			<StarGlint cx={121} cy={36} size={6.2} fill="#FEF08A" />
			<StarGlint cx={77.2} cy={130.5} size={4.8} fill="#FFFFFF" />
		</>
	)
}

function VerifiedEducatorSealFrameLayers({ idBase }: FrameLayerProps) {
	const royalGoldId = `${idBase}-gold`
	const sapphireId = `${idBase}-sapphire`
	const sealEmeraldId = `${idBase}-emerald`
	const wingLitId = `${idBase}-wing-lit`
	const wingShadeId = `${idBase}-wing-shade`
	return (
		<>
			<defs>
				<linearGradient id={royalGoldId} x1="22" y1="18" x2="138" y2="142" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#FEF9C3" }} />
					<stop offset="32%" style={{ stopColor: "#EAB308" }} />
					<stop offset="68%" style={{ stopColor: "#92400E" }} />
					<stop offset="100%" style={{ stopColor: "#FDE047" }} />
				</linearGradient>
				<linearGradient id={sapphireId} x1="28" y1="24" x2="132" y2="136" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#2563EB" }} />
					<stop offset="50%" style={{ stopColor: "#1E3A8A" }} />
					<stop offset="100%" style={{ stopColor: "#172554" }} />
				</linearGradient>
				<linearGradient id={sealEmeraldId} x1="70" y1="122" x2="90" y2="144" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#34D399" }} />
					<stop offset="100%" style={{ stopColor: "#047857" }} />
				</linearGradient>
				<linearGradient id={wingLitId} x1="0" y1="0" x2="0" y2="-24" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#D97706" }} />
					<stop offset="55%" style={{ stopColor: "#FACC15" }} />
					<stop offset="100%" style={{ stopColor: "#FEF9C3" }} />
				</linearGradient>
				<linearGradient id={wingShadeId} x1="0" y1="0" x2="0" y2="-24" gradientUnits="userSpaceOnUse">
					<stop offset="0%" style={{ stopColor: "#78350F" }} />
					<stop offset="60%" style={{ stopColor: "#B45309" }} />
					<stop offset="100%" style={{ stopColor: "#F59E0B" }} />
				</linearGradient>
			</defs>
			<MirroredWingLayer
				blades={EDUCATOR_WING_BLADES}
				palette={{
					litFill: `url(#${wingLitId})`,
					shadeFill: `url(#${wingShadeId})`,
					stroke: "#451A03",
					ridgeHighlight: "#FEF9C3"
				}}
			/>
			<path d={EDUCATOR_ROSETTE_PATH} stroke={`url(#${royalGoldId})`} strokeWidth="3.8" strokeLinejoin="round" />
			<circle cx="80" cy="80" r="51.4" stroke={`url(#${sapphireId})`} strokeWidth="8.2" />
			<circle cx="80" cy="80" r="46.9" stroke={`url(#${royalGoldId})`} strokeWidth="2.1" />
			{EDUCATOR_CROWN_DOTS.map((dot) =>
				dot.isBottomGap ? null : (
					<circle
						key={dot.angleDeg}
						cx={dot.x}
						cy={dot.y}
						r="1.45"
						fill="#FEF08A"
						fillOpacity="0.9"
					/>
				)
			)}
			<polygon points="80,17.8 84.8,23.2 80,28.6 75.2,23.2" fill={`url(#${royalGoldId})`} stroke="#172554" strokeWidth="1.1" strokeLinejoin="round" />
			<circle cx="80" cy="132.5" r="10.2" fill={`url(#${sealEmeraldId})`} stroke={`url(#${royalGoldId})`} strokeWidth="2.4" />
			<path
				d="M 75.2 132.7 L 78.7 136.0 L 85.4 129.0"
				stroke="#FFFFFF"
				strokeWidth="2.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</>
	)
}

const FRAME_LAYER_RENDERERS = {
	"rank-iron": RankIronFrameLayers,
	"rank-bronze": RankBronzeFrameLayers,
	"rank-silver": RankSilverFrameLayers,
	"rank-gold": RankGoldFrameLayers,
	"rank-platinum": RankPlatinumFrameLayers,
	"rank-diamond": RankDiamondFrameLayers,
	"rank-master": RankMasterFrameLayers,
	"verified-educator-seal": VerifiedEducatorSealFrameLayers
} as const satisfies Record<
	ReturnType<typeof normalizeAvatarFrameId>,
	(props: FrameLayerProps) => JSX.Element
>

export function AvatarFrameOverlaySvg({
	frameId,
	className
}: {
	readonly frameId: AvatarFrameId
	readonly className?: string | undefined
}) {
	const canonicalFrameId = normalizeAvatarFrameId(frameId)
	const rawId = useId()
	const idBase = toSvgSafeId(`avatar-frame-${canonicalFrameId}`, rawId)
	const sharedClass =
		className ??
		"pointer-events-none absolute -inset-[33%] size-[166%]"
	const FrameLayers = FRAME_LAYER_RENDERERS[canonicalFrameId]

	return (
		<svg
			viewBox="0 0 160 160"
			fill="none"
			data-slot="avatar-frame-svg"
			data-frame-id={canonicalFrameId}
			className={sharedClass}
			aria-hidden="true"
		>
			<FrameLayers idBase={idBase} />
		</svg>
	)
}

type DressedAvatarSize = "sm" | "md" | "lg" | "xl"

const TOPPER_LAYOUT_BY_SIZE = {
	sm: { offset: "-top-2.5", sprout: "h-3.5 w-5", goggles: "h-3 w-6", prism: "h-3.5 w-5", crown: "h-3.5 w-6", mortarboard: "h-3.5 w-7" },
	md: { offset: "-top-4.5", sprout: "h-4.5 w-6.5", goggles: "h-3.5 w-7.5", prism: "h-4.5 w-6.5", crown: "h-4.5 w-7.5", mortarboard: "h-4.5 w-8.5" },
	lg: { offset: "-top-6", sprout: "h-5.5 w-8", goggles: "h-4.5 w-9", prism: "h-5.5 w-8", crown: "h-5.5 w-9", mortarboard: "h-5.5 w-10" },
	xl: { offset: "-top-9", sprout: "h-6.5 w-9.5", goggles: "h-5.5 w-11", prism: "h-6.5 w-9.5", crown: "h-6.5 w-11", mortarboard: "h-6.5 w-12" }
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
	const canonicalFrameId = normalizeAvatarFrameId(frameId)
	return (
		<div
			className={`inline-flex size-15 shrink-0 items-center justify-center transition-opacity ${
				unlocked ? "opacity-100" : "opacity-92 saturate-[0.9]"
			}`}
		>
			<div className="relative inline-flex size-9 items-center justify-center rounded-full bg-card font-semibold text-foreground ring-1 ring-inset ring-foreground/10">
				<AvatarFrameOverlaySvg frameId={canonicalFrameId} />
				<span className="select-none text-[10px] font-bold tracking-tight text-muted-foreground">
					{initials}
				</span>
			</div>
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

const hasWhitespaceOrControlChar = (value: string): boolean => {
	for (let index = 0; index < value.length; index += 1) {
		const code = value.charCodeAt(index)
		if (code <= 0x20 || code === 0x7f) {
			return true
		}
	}
	return /\s/.test(value)
}

const isTransientBlobPreviewUrl = (value: string): boolean =>
	value.startsWith("blob:") &&
	value.length > 5 &&
	!hasWhitespaceOrControlChar(value)

const resolveDressedAvatarSrc = (
	avatarUrl: string | undefined
): string | undefined => {
	if (avatarUrl === undefined) {
		return undefined
	}
	const trimmed = avatarUrl.trim()
	if (trimmed.length === 0) {
		return undefined
	}
	if (isTransientBlobPreviewUrl(trimmed)) {
		return trimmed
	}
	return resolveAvatarDisplayUrl(trimmed)
}

export function DressedAvatar({
	displayName,
	avatarUrl,
	frameId,
	accessoryId,
	pinnedBadgeId,
	size = "md"
}: {
	readonly displayName: string
	readonly avatarUrl?: string | undefined
	readonly frameId: AvatarFrameId
	readonly accessoryId: AvatarAccessoryId
	readonly pinnedBadgeId?: AchievementBadgeId | undefined
	readonly size?: DressedAvatarSize | undefined
}) {
	const canonicalFrameId = normalizeAvatarFrameId(frameId)
	const initials = extractAvatarInitials(displayName)
	const resolvedSrc = resolveDressedAvatarSrc(avatarUrl)
	const failedSrcAtom = useMemo(() => Atom.make<string | null>(null), [])
	const failedSrc = useAtomValue(failedSrcAtom)
	const setFailedSrc = useAtomSet(failedSrcAtom)
	const showImage = resolvedSrc !== undefined && failedSrc !== resolvedSrc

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
			data-frame-id={canonicalFrameId}
			data-accessory-id={accessoryId}
			data-style="progressive-rank"
			data-pinned-badge-id={pinnedBadgeId}
			className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-card font-bold text-foreground ring-1 ring-inset ring-foreground/10 ${containerSize}`}
		>
			{showImage ? (
				<span className="absolute inset-0 overflow-hidden rounded-full">
					<img
						src={resolvedSrc}
						alt={displayName}
						loading="lazy"
						decoding="async"
						referrerPolicy="no-referrer"
						data-slot="dressed-avatar-image"
						className="size-full object-cover"
						onError={() => setFailedSrc(resolvedSrc)}
					/>
				</span>
			) : (
				<span
					data-slot="dressed-avatar-initials"
					className="select-none tracking-tight"
				>
					{initials}
				</span>
			)}
			<AvatarAccessoryTopperSvg accessoryId={accessoryId} size={size} />
			<AvatarFrameOverlaySvg frameId={canonicalFrameId} />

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
