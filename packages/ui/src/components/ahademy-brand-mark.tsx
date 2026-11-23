import type { SVGProps } from "react";
import { cn } from "../lib/utils";

export type AhademyBrandMarkTone = "ink" | "sky" | "paper" | "monochrome";

export type AhademyBrandMarkSize = "sm" | "md" | "lg" | "xl";

export type AhademyBrandMarkFrame = "rounded" | "squircle";

export interface AhademyBrandMarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
	readonly tone?: AhademyBrandMarkTone | undefined;
	readonly size?: AhademyBrandMarkSize | undefined;
	readonly frame?: AhademyBrandMarkFrame | undefined;
	readonly label?: string | undefined;
}

interface AhademyBrandMarkPalette {
	readonly tileBg: string;
	readonly tileBorder: string;
	readonly compassLegs: string;
	readonly sweepArc: string;
	readonly hingeGold: string;
	readonly hingeCutout: string;
}

const AHADEMY_BRAND_MARK_SIZE_CLASSES = {
	sm: "size-6",
	md: "size-7",
	lg: "size-8",
	xl: "size-12",
} as const satisfies Readonly<Record<AhademyBrandMarkSize, string>>;

const AHADEMY_BRAND_MARK_FRAME_RX = {
	rounded: 11,
	squircle: 15,
} as const satisfies Readonly<Record<AhademyBrandMarkFrame, number>>;

const AHADEMY_BRAND_MARK_PALETTES = {
	ink: {
		tileBg: "#0F1A2B",
		tileBorder: "#233856",
		compassLegs: "#F8FAFC",
		sweepArc: "#38BDF8",
		hingeGold: "#F5B73B",
		hingeCutout: "#0F1A2B",
	},
	sky: {
		tileBg: "#33B5F5",
		tileBorder: "#1472B8",
		compassLegs: "#0E1726",
		sweepArc: "#FFFFFF",
		hingeGold: "#FFFFFF",
		hingeCutout: "#33B5F5",
	},
	paper: {
		tileBg: "#FAF7F2",
		tileBorder: "#0F1A2B",
		compassLegs: "#0F1A2B",
		sweepArc: "#0B63A8",
		hingeGold: "#E59819",
		hingeCutout: "#FAF7F2",
	},
	monochrome: {
		tileBg: "#0F1A2B",
		tileBorder: "#0F1A2B",
		compassLegs: "#FFFFFF",
		sweepArc: "#CBD5E1",
		hingeGold: "#FFFFFF",
		hingeCutout: "#0F1A2B",
	},
} as const satisfies Readonly<Record<AhademyBrandMarkTone, AhademyBrandMarkPalette>>;

export function AhademyBrandMark({
	tone = "ink",
	size = "md",
	frame = "rounded",
	label,
	className,
	...props
}: AhademyBrandMarkProps) {
	const palette = AHADEMY_BRAND_MARK_PALETTES[tone];
	const rx = AHADEMY_BRAND_MARK_FRAME_RX[frame];
	const hasLabel = label !== undefined && label.trim().length > 0;
	const accessibilityProps = hasLabel
		? ({ role: "img", "aria-label": label } as const)
		: ({ "aria-hidden": "true" } as const);

	return (
		<svg
			viewBox="0 0 64 64"
			fill="none"
			data-slot="ahademy-brand-mark"
			data-tone={tone}
			data-size={size}
			data-frame={frame}
			className={cn(AHADEMY_BRAND_MARK_SIZE_CLASSES[size], "shrink-0", className)}
			{...accessibilityProps}
			{...props}
		>
			<rect
				x="1.25"
				y="1.25"
				width="61.5"
				height="61.5"
				rx={rx}
				fill={palette.tileBg}
				stroke={palette.tileBorder}
				strokeWidth="2.5"
			/>
			<path
				d="M 32 10 L 32 13.5"
				stroke={palette.compassLegs}
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<path
				d="M 15.5 36.5 Q 32 46.5 48.5 36.5"
				stroke={palette.sweepArc}
				strokeWidth="4.4"
				strokeLinecap="round"
			/>
			<path
				d="M 29.8 21.5 L 18 49"
				stroke={palette.compassLegs}
				strokeWidth="5"
				strokeLinecap="round"
			/>
			<path
				d="M 34.2 21.5 L 46 49"
				stroke={palette.compassLegs}
				strokeWidth="5"
				strokeLinecap="round"
			/>
			<circle
				cx="32"
				cy="18.5"
				r="5.6"
				fill={palette.hingeGold}
				stroke={palette.hingeCutout}
				strokeWidth="2.2"
			/>
			<circle cx="32" cy="18.5" r="2" fill={palette.hingeCutout} />
		</svg>
	);
}
