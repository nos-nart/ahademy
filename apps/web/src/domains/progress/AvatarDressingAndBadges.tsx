import type {
	AchievementBadgeId,
	AvatarAccessoryId,
	AvatarFrameId
} from "@ahademy/domain"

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

function AvatarFrameOverlaySvg({ frameId }: { readonly frameId: AvatarFrameId }) {
	switch (frameId) {
		case "blueprint-starter":
			return (
				<svg
					viewBox="0 0 64 64"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className="pointer-events-none absolute -inset-1.5 size-[calc(100%+12px)]"
					aria-hidden="true"
				>
					<circle
						cx="32"
						cy="32"
						r="29"
						stroke="hsl(201, 90%, 42%)"
						strokeWidth="2"
					/>
					<circle
						cx="32"
						cy="32"
						r="26.5"
						stroke="hsl(199, 89%, 64%)"
						strokeWidth="1"
						strokeDasharray="4 3"
					/>
					<line x1="32" y1="1" x2="32" y2="5" stroke="hsl(201, 90%, 42%)" strokeWidth="2" strokeLinecap="round" />
					<line x1="32" y1="59" x2="32" y2="63" stroke="hsl(201, 90%, 42%)" strokeWidth="2" strokeLinecap="round" />
					<line x1="1" y1="32" x2="5" y2="32" stroke="hsl(201, 90%, 42%)" strokeWidth="2" strokeLinecap="round" />
					<line x1="59" y1="32" x2="63" y2="32" stroke="hsl(201, 90%, 42%)" strokeWidth="2" strokeLinecap="round" />
				</svg>
			)
		case "copper-circuit":
			return (
				<svg
					viewBox="0 0 64 64"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className="pointer-events-none absolute -inset-1.5 size-[calc(100%+12px)]"
					aria-hidden="true"
				>
					<circle
						cx="32"
						cy="32"
						r="29"
						stroke="hsl(32, 92%, 42%)"
						strokeWidth="2.2"
					/>
					<circle
						cx="32"
						cy="32"
						r="26.5"
						stroke="hsl(38, 92%, 60%)"
						strokeWidth="1.2"
					/>
					<circle cx="32" cy="3" r="2.2" fill="hsl(38, 96%, 54%)" stroke="hsl(32, 92%, 34%)" strokeWidth="1.2" />
					<circle cx="32" cy="61" r="2.2" fill="hsl(38, 96%, 54%)" stroke="hsl(32, 92%, 34%)" strokeWidth="1.2" />
					<circle cx="3" cy="32" r="2.2" fill="hsl(38, 96%, 54%)" stroke="hsl(32, 92%, 34%)" strokeWidth="1.2" />
					<circle cx="61" cy="32" r="2.2" fill="hsl(38, 96%, 54%)" stroke="hsl(32, 92%, 34%)" strokeWidth="1.2" />
				</svg>
			)
		case "emerald-prism":
			return (
				<svg
					viewBox="0 0 64 64"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className="pointer-events-none absolute -inset-1.5 size-[calc(100%+12px)]"
					aria-hidden="true"
				>
					<circle
						cx="32"
						cy="32"
						r="29"
						stroke="hsl(160, 84%, 34%)"
						strokeWidth="2.4"
					/>
					<circle
						cx="32"
						cy="32"
						r="26.5"
						stroke="hsl(156, 72%, 56%)"
						strokeWidth="1.2"
					/>
					<polygon
						points="32,0.8 34.8,3.6 32,6.4 29.2,3.6"
						fill="hsl(156, 78%, 52%)"
						stroke="hsl(160, 84%, 28%)"
						strokeWidth="1.2"
					/>
					<polygon
						points="32,57.6 34.8,60.4 32,63.2 29.2,60.4"
						fill="hsl(156, 78%, 52%)"
						stroke="hsl(160, 84%, 28%)"
						strokeWidth="1.2"
					/>
				</svg>
			)
		case "solar-laurel":
			return (
				<svg
					viewBox="0 0 64 64"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className="pointer-events-none absolute -inset-1.5 size-[calc(100%+12px)]"
					aria-hidden="true"
				>
					<circle
						cx="32"
						cy="32"
						r="29"
						stroke="hsl(38, 92%, 44%)"
						strokeWidth="2.5"
					/>
					<circle
						cx="32"
						cy="32"
						r="26.5"
						stroke="hsl(45, 96%, 64%)"
						strokeWidth="1.2"
					/>
					<path
						d="M11 46 A25 25 0 0 1 11 18"
						stroke="hsl(43, 96%, 52%)"
						strokeWidth="2.2"
						strokeLinecap="round"
						strokeDasharray="4 3"
					/>
					<path
						d="M53 46 A25 25 0 0 0 53 18"
						stroke="hsl(43, 96%, 52%)"
						strokeWidth="2.2"
						strokeLinecap="round"
						strokeDasharray="4 3"
					/>
					<polygon
						points="32,0.5 34.2,3.2 32,5.9 29.8,3.2"
						fill="hsl(45, 98%, 58%)"
						stroke="hsl(36, 92%, 34%)"
						strokeWidth="1.2"
					/>
				</svg>
			)
		case "celestial-scholar":
			return (
				<svg
					viewBox="0 0 64 64"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className="pointer-events-none absolute -inset-1.5 size-[calc(100%+12px)]"
					aria-hidden="true"
				>
					<circle
						cx="32"
						cy="32"
						r="29"
						stroke="hsl(262, 76%, 48%)"
						strokeWidth="2.4"
					/>
					<circle
						cx="32"
						cy="32"
						r="26.5"
						stroke="hsl(263, 84%, 72%)"
						strokeWidth="1.2"
						strokeDasharray="5 3"
					/>
					<polygon
						points="32,0.5 33.4,2.8 35.7,3.5 33.4,4.2 32,6.5 30.6,4.2 28.3,3.5 30.6,2.8"
						fill="hsl(263, 88%, 66%)"
					/>
					<polygon
						points="32,57.5 33.4,59.8 35.7,60.5 33.4,61.2 32,63.5 30.6,61.2 28.3,60.5 30.6,59.8"
						fill="hsl(263, 88%, 66%)"
					/>
				</svg>
			)
		case "verified-educator-seal":
			return (
				<svg
					viewBox="0 0 64 64"
					fill="none"
					data-slot="avatar-frame-svg"
					data-frame-id={frameId}
					className="pointer-events-none absolute -inset-1.5 size-[calc(100%+12px)]"
					aria-hidden="true"
				>
					<circle
						cx="32"
						cy="32"
						r="29"
						stroke="hsl(221, 83%, 46%)"
						strokeWidth="2.5"
					/>
					<circle
						cx="32"
						cy="32"
						r="26.5"
						stroke="hsl(217, 88%, 68%)"
						strokeWidth="1.2"
					/>
					<polygon
						points="32,0.8 34.8,3.6 32,6.4 29.2,3.6"
						fill="hsl(217, 92%, 60%)"
						stroke="hsl(221, 83%, 34%)"
						strokeWidth="1.2"
					/>
				</svg>
			)
	}
}

function AvatarAccessoryTopperSvg({
	accessoryId
}: {
	readonly accessoryId: AvatarAccessoryId
}) {
	if (accessoryId === "none") {
		return null
	}
	return (
		<div
			data-slot="avatar-accessory-svg"
			data-accessory-id={accessoryId}
			className="pointer-events-none absolute -top-3.5 left-1/2 z-10 -translate-x-1/2"
		>
			{accessoryId === "stem-sprout" && (
				<svg
					viewBox="0 0 32 22"
					fill="none"
					className="h-4 w-6"
					aria-hidden="true"
				>
					<path
						d="M16 20V9"
						stroke="hsl(152, 76%, 32%)"
						strokeWidth="2.2"
						strokeLinecap="round"
					/>
					<path
						d="M16 12C10.5 12 7.5 7.5 8.5 3.5c4.5 0 7.5 3.5 7.5 8.5Z"
						fill="hsl(152, 76%, 44%)"
						stroke="hsl(152, 82%, 24%)"
						strokeWidth="1.6"
						strokeLinejoin="round"
					/>
					<path
						d="M16 10.5c5.5 0 8.5-4.5 7.5-8.5-4.5 0-7.5 3.5-7.5 8.5Z"
						fill="hsl(152, 78%, 54%)"
						stroke="hsl(152, 82%, 24%)"
						strokeWidth="1.6"
						strokeLinejoin="round"
					/>
				</svg>
			)}

			{accessoryId === "logic-goggles" && (
				<svg
					viewBox="0 0 36 16"
					fill="none"
					className="h-3.5 w-7"
					aria-hidden="true"
				>
					<rect
						x="2.5"
						y="2.5"
						width="12.5"
						height="9.5"
						rx="3.5"
						fill="hsl(199, 92%, 62%)"
						stroke="hsl(201, 90%, 28%)"
						strokeWidth="1.8"
					/>
					<rect
						x="21"
						y="2.5"
						width="12.5"
						height="9.5"
						rx="3.5"
						fill="hsl(199, 92%, 62%)"
						stroke="hsl(201, 90%, 28%)"
						strokeWidth="1.8"
					/>
					<path d="M15 7h6" stroke="hsl(201, 90%, 28%)" strokeWidth="2" />
					<line x1="5.5" y1="5.2" x2="8.5" y2="5.2" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
					<line x1="24" y1="5.2" x2="27" y2="5.2" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
				</svg>
			)}

			{accessoryId === "newton-prism" && (
				<svg
					viewBox="0 0 32 22"
					fill="none"
					className="h-4 w-6"
					aria-hidden="true"
				>
					<polygon
						points="16,2.5 26.5,19 5.5,19"
						fill="hsl(263, 84%, 70%)"
						stroke="hsl(262, 76%, 34%)"
						strokeWidth="1.8"
						strokeLinejoin="round"
					/>
					<polygon points="16,2.5 21.5,19 16,19" fill="hsl(262, 76%, 56%)" />
				</svg>
			)}

			{accessoryId === "victory-crown" && (
				<svg
					viewBox="0 0 36 22"
					fill="none"
					className="h-4 w-7"
					aria-hidden="true"
				>
					<polygon
						points="4.5,18 6.5,5.5 13,12 18,3.5 23,12 29.5,5.5 31.5,18"
						fill="hsl(45, 96%, 56%)"
						stroke="hsl(36, 92%, 32%)"
						strokeWidth="1.8"
						strokeLinejoin="round"
					/>
					<circle cx="18" cy="13.5" r="1.6" fill="hsl(36, 92%, 32%)" />
				</svg>
			)}

			{accessoryId === "scholar-mortarboard" && (
				<svg
					viewBox="0 0 40 22"
					fill="none"
					className="h-4 w-8"
					aria-hidden="true"
				>
					<polygon
						points="20,2.5 36.5,9 20,15.5 3.5,9"
						fill="#2563EB"
						stroke="#93C5FD"
						strokeWidth="1.5"
						strokeLinejoin="round"
					/>
					<path
						d="M32.5 10.5v7"
						stroke="#FBBF24"
						strokeWidth="2"
						strokeLinecap="round"
					/>
					<circle cx="32.5" cy="18" r="1.8" fill="#F59E0B" />
				</svg>
			)}
		</div>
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
	readonly size?: "sm" | "md" | "lg" | undefined
}) {
	const cleanedName = displayName.replace(/\([^)]*\)/g, " ").trim()
	const wordInitials = cleanedName
		.split(/\s+/)
		.map((token) => token.replace(/^[^\p{L}\p{N}]+/u, "")[0] ?? "")
		.filter(Boolean)
		.join("")
	const initials =
		(wordInitials.length >= 2
			? wordInitials.slice(0, 2)
			: cleanedName.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2)
		).toUpperCase() || "HV"

	const containerSize =
		size === "sm"
			? "size-9 text-xs"
			: size === "lg"
				? "size-16 text-base"
				: "size-12 text-sm"

	return (
		<div
			data-slot="dressed-avatar"
			data-frame-id={frameId}
			data-accessory-id={accessoryId}
			data-style="precision-medallion"
			{...(pinnedBadgeId !== undefined
				? { "data-pinned-badge-id": pinnedBadgeId }
				: {})}
			className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-muted/70 font-bold text-foreground ${containerSize}`}
		>
			<AvatarAccessoryTopperSvg accessoryId={accessoryId} />
			<AvatarFrameOverlaySvg frameId={frameId} />
			<span className="select-none tracking-tight">{initials}</span>

			{pinnedBadgeId !== undefined && (
				<div
					data-slot="avatar-pinned-badge"
					data-badge-id={pinnedBadgeId}
					className="absolute -right-1 -bottom-1 z-10 rounded-full border border-border bg-background p-0.5"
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
