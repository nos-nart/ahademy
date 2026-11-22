import type {
	AchievementBadgeId,
	AvatarAccessoryId,
	AvatarFrameId
} from "@ahademy/domain"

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
		size === "xs" ? "size-5" : size === "sm" ? "size-8" : "size-11"

	const palette = (() => {
		if (!unlocked) {
			return {
				outerRing: "hsl(215, 16%, 72%)",
				outerFill: "hsl(215, 20%, 93%)",
				innerRing: "hsl(215, 16%, 82%)",
				coreFill: "hsl(215, 18%, 88%)",
				glyphStroke: "hsl(215, 16%, 46%)",
				glyphFill: "hsla(215, 16%, 46%, 0.14)"
			}
		}
		switch (badgeId) {
			case "backward-chain-initiate":
				return {
					outerRing: "hsl(201, 90%, 38%)",
					outerFill: "hsl(200, 92%, 92%)",
					innerRing: "hsl(199, 89%, 68%)",
					coreFill: "hsl(201, 96%, 32%)",
					glyphStroke: "hsl(200, 100%, 98%)",
					glyphFill: "hsla(199, 95%, 74%, 0.28)"
				}
			case "counterfactual-thinker":
				return {
					outerRing: "hsl(262, 76%, 46%)",
					outerFill: "hsl(263, 88%, 94%)",
					innerRing: "hsl(263, 82%, 74%)",
					coreFill: "hsl(263, 70%, 40%)",
					glyphStroke: "hsl(260, 100%, 98%)",
					glyphFill: "hsla(263, 90%, 78%, 0.28)"
				}
			case "mistake-repair-champion":
				return {
					outerRing: "hsl(160, 84%, 32%)",
					outerFill: "hsl(152, 81%, 92%)",
					innerRing: "hsl(156, 72%, 62%)",
					coreFill: "hsl(161, 90%, 26%)",
					glyphStroke: "hsl(152, 100%, 98%)",
					glyphFill: "hsla(156, 80%, 70%, 0.28)"
				}
			case "mock-exam-finisher":
				return {
					outerRing: "hsl(36, 92%, 40%)",
					outerFill: "hsl(45, 96%, 91%)",
					innerRing: "hsl(43, 94%, 64%)",
					coreFill: "hsl(32, 92%, 34%)",
					glyphStroke: "hsl(48, 100%, 97%)",
					glyphFill: "hsla(45, 96%, 72%, 0.3)"
				}
			case "backward-hint-mentor":
				return {
					outerRing: "hsl(21, 88%, 42%)",
					outerFill: "hsl(28, 96%, 92%)",
					innerRing: "hsl(25, 92%, 68%)",
					coreFill: "hsl(19, 88%, 35%)",
					glyphStroke: "hsl(30, 100%, 98%)",
					glyphFill: "hsla(27, 96%, 74%, 0.28)"
				}
			case "approved-analogy-author":
				return {
					outerRing: "hsl(346, 80%, 44%)",
					outerFill: "hsl(348, 92%, 93%)",
					innerRing: "hsl(347, 84%, 72%)",
					coreFill: "hsl(345, 82%, 36%)",
					glyphStroke: "hsl(350, 100%, 98%)",
					glyphFill: "hsla(348, 92%, 78%, 0.28)"
				}
			case "verified-teacher":
				return {
					outerRing: "hsl(221, 83%, 46%)",
					outerFill: "hsl(218, 94%, 93%)",
					innerRing: "hsl(217, 88%, 72%)",
					coreFill: "hsl(222, 84%, 36%)",
					glyphStroke: "hsl(216, 100%, 98%)",
					glyphFill: "hsla(217, 92%, 76%, 0.28)"
				}
		}
	})()

	return (
		<div
			data-slot="achievement-badge-emblem"
			data-badge-id={badgeId}
			data-unlocked={unlocked ? "true" : "false"}
			data-style="precision-medallion"
			className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${sizeClass}`}
		>
			<svg
				viewBox="0 0 48 48"
				fill="none"
				className="size-full"
				aria-hidden="true"
			>
				{/* Unified Shape Lock: Precision Circular Medallion */}
				<circle
					cx="24"
					cy="24"
					r="22"
					fill={palette.outerFill}
					stroke={palette.outerRing}
					strokeWidth="2"
					strokeDasharray={unlocked ? undefined : "3 2.5"}
				/>
				{/* 4 Cardinal Instrument Micro-Ticks on the Outer Bezel */}
				<line
					x1="24"
					y1="2.5"
					x2="24"
					y2="5.5"
					stroke={palette.outerRing}
					strokeWidth="1.5"
					strokeLinecap="round"
				/>
				<line
					x1="24"
					y1="42.5"
					x2="24"
					y2="45.5"
					stroke={palette.outerRing}
					strokeWidth="1.5"
					strokeLinecap="round"
				/>
				<line
					x1="2.5"
					y1="24"
					x2="5.5"
					y2="24"
					stroke={palette.outerRing}
					strokeWidth="1.5"
					strokeLinecap="round"
				/>
				<line
					x1="42.5"
					y1="24"
					x2="45.5"
					y2="24"
					stroke={palette.outerRing}
					strokeWidth="1.5"
					strokeLinecap="round"
				/>

				{/* Inner Medallion Core Disc */}
				<circle
					cx="24"
					cy="24"
					r="17.5"
					fill={palette.coreFill}
					stroke={palette.innerRing}
					strokeWidth="1.5"
				/>

				{badgeId === "backward-chain-initiate" && (
					<g
						stroke={palette.glyphStroke}
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<circle cx="24" cy="14.5" r="3.2" fill={palette.glyphFill} />
						<circle cx="24" cy="14.5" r="1" fill={palette.glyphStroke} />
						<path d="M17 28.5 L22 19.5" />
						<path d="M19.5 20.2 L22 19.5 L22.5 22" />
						<path d="M31 28.5 L26 19.5" />
						<path d="M25.5 22 L26 19.5 L28.5 20.2" />
						<rect
							x="13.5"
							y="28.5"
							width="6"
							height="4.5"
							rx="1"
							fill={palette.glyphFill}
						/>
						<rect
							x="28.5"
							y="28.5"
							width="6"
							height="4.5"
							rx="1"
							fill={palette.glyphFill}
						/>
					</g>
				)}

				{badgeId === "counterfactual-thinker" && (
					<g
						stroke={palette.glyphStroke}
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M24 33 V24" />
						<path d="M24 24 L16.5 16.5" />
						<path d="M16.5 20.5 V16.5 H20.5" />
						<path
							d="M24 24 L30.5 17.5"
							strokeDasharray="2.5 2.5"
						/>
						<path d="M27 17.5 H30.5 V21" />
						<circle cx="24" cy="33" r="2.2" fill={palette.glyphFill} />
					</g>
				)}

				{badgeId === "mistake-repair-champion" && (
					<g
						stroke={palette.glyphStroke}
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path
							d="M24 13.5 L32.5 17 V24 C32.5 29 28.8 32.5 24 34.2 C19.2 32.5 15.5 29 15.5 24 V17 L24 13.5 Z"
							fill={palette.glyphFill}
						/>
						<path d="M19.5 24 L22.5 27 L28.5 20.5" />
					</g>
				)}

				{badgeId === "mock-exam-finisher" && (
					<g
						stroke={palette.glyphStroke}
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path
							d="M18 15 H30 V21.5 C30 25 27.3 27.5 24 27.5 C20.7 27.5 18 25 18 21.5 V15 Z"
							fill={palette.glyphFill}
						/>
						<path d="M18 17 H15.2 V20 C15.2 21.8 16.4 23 18 23" />
						<path d="M30 17 H32.8 V20 C32.8 21.8 31.6 23 30 23" />
						<circle cx="24" cy="20.5" r="1.5" fill={palette.glyphStroke} />
						<line x1="24" y1="27.5" x2="24" y2="32.5" />
						<line x1="19.5" y1="32.5" x2="28.5" y2="32.5" />
					</g>
				)}

				{badgeId === "backward-hint-mentor" && (
					<g
						stroke={palette.glyphStroke}
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path
							d="M15.5 17.5 C15.5 15.8 16.8 14.5 18.5 14.5 H29.5 C31.2 14.5 32.5 15.8 32.5 17.5 V25.5 C32.5 27.2 31.2 28.5 29.5 28.5 H22.5 L18 32.5 V28.5 H18.5 C16.8 28.5 15.5 27.2 15.5 25.5 V17.5 Z"
							fill={palette.glyphFill}
						/>
						<path d="M21 21.5 L23.2 23.7 L27.5 19.5" />
					</g>
				)}

				{badgeId === "approved-analogy-author" && (
					<g
						stroke={palette.glyphStroke}
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path
							d="M20.5 27 C18.8 25.6 17.8 23.6 17.8 21.3 A6.2 6.2 0 1 1 30.2 21.3 C30.2 23.6 29.2 25.6 27.5 27 L27 29.5 H21 L20.5 27 Z"
							fill={palette.glyphFill}
						/>
						<line x1="21.5" y1="32.5" x2="26.5" y2="32.5" />
						<line x1="24" y1="12" x2="24" y2="13.2" />
						<line x1="15.2" y1="15.8" x2="16.4" y2="16.8" />
						<line x1="32.8" y1="15.8" x2="31.6" y2="16.8" />
					</g>
				)}

				{badgeId === "verified-teacher" && (
					<g
						stroke={palette.glyphStroke}
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path
							d="M24 14 L33 18.5 L24 23 L15 18.5 L24 14 Z"
							fill={palette.glyphFill}
						/>
						<path d="M18.5 20.5 V26.5 C18.5 28.8 21 30.5 24 30.5 C27 30.5 29.5 28.8 29.5 26.5 V20.5" />
						<line x1="33" y1="18.5" x2="33" y2="25.5" />
						<path d="M21.8 26 L23.5 27.6 L26.8 24.2" />
					</g>
				)}
			</svg>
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
						fill="hsl(221, 68%, 28%)"
						stroke="hsl(222, 84%, 18%)"
						strokeWidth="1.8"
						strokeLinejoin="round"
					/>
					<path
						d="M32.5 10.5v7"
						stroke="hsl(43, 96%, 52%)"
						strokeWidth="2"
						strokeLinecap="round"
					/>
					<circle cx="32.5" cy="18" r="1.6" fill="hsl(43, 96%, 52%)" />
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
