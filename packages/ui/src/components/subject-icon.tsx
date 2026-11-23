import type { SVGProps } from "react";
import { cn } from "../lib/utils";

export type SubjectIconKind =
	| "math"
	| "physics"
	| "chemistry"
	| "biology"
	| "natural_science"
	| "informatics"
	| "technology"
	| "general";

export type SubjectIconSize = "xs" | "sm" | "md" | "lg";

export interface SubjectIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
	readonly subject: SubjectIconKind;
	readonly size?: SubjectIconSize | undefined;
}

const SUBJECT_ICON_SIZE_CLASSES = {
	xs: "size-3.5",
	sm: "size-4",
	md: "size-5",
	lg: "size-6",
} as const satisfies Record<SubjectIconSize, string>;

export function SubjectIcon({
	subject,
	size = "sm",
	className,
	...props
}: SubjectIconProps) {
	const sharedClassName = cn(SUBJECT_ICON_SIZE_CLASSES[size], "shrink-0", className);

	switch (subject) {
		case "math":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					data-slot="subject-icon"
					data-subject="math"
					className={sharedClassName}
					{...props}
				>
					<path d="M5.5 17.5a8.5 8.5 0 0 1 17 0h-3.6a4.9 4.9 0 0 0-9.8 0H5.5Z" fill="#2563EB" />
					<path d="M8.1 17.5a5.9 5.9 0 0 1 11.8 0h-1.8a4.1 4.1 0 0 0-8.2 0H8.1Z" fill="#60A5FA" />
					<path
						d="M3 4.2c0-.9 1.1-1.3 1.7-.7l14.8 14.8c.6.6.2 1.7-.7 1.7H4.2A1.2 1.2 0 0 1 3 18.8V4.2Z"
						fill="#F59E0B"
					/>
					<path d="M3 18.2h15.8c.5 0 .9.4.9.9 0 .5-.4.9-.9.9H4.2A1.2 1.2 0 0 1 3 18.8v-.6Z" fill="#D97706" />
					<path d="M6.5 11.4v5.1h5.1l-5.1-5.1Z" fill="#FEF3C7" />
					<path
						d="M3 8.5h2M3 11.5h1.5M3 14.5h2"
						stroke="#92400E"
						strokeWidth="1.25"
						strokeLinecap="round"
					/>
				</svg>
			);

		case "physics":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					data-slot="subject-icon"
					data-subject="physics"
					className={sharedClassName}
					{...props}
				>
					<ellipse
						cx="12"
						cy="12"
						rx="9.4"
						ry="3.8"
						transform="rotate(-35 12 12)"
						stroke="#6366F1"
						strokeWidth="1.8"
					/>
					<ellipse
						cx="12"
						cy="12"
						rx="9.4"
						ry="3.8"
						transform="rotate(35 12 12)"
						stroke="#0EA5E9"
						strokeWidth="1.8"
					/>
					<ellipse
						cx="12"
						cy="12"
						rx="3.8"
						ry="9.4"
						stroke="#8B5CF6"
						strokeWidth="1.65"
					/>
					<circle cx="12" cy="12" r="2.75" fill="#F59E0B" />
					<circle cx="11.2" cy="11.2" r="0.9" fill="#FEF08A" />
					<circle cx="19.3" cy="7.2" r="1.5" fill="#38BDF8" />
					<circle cx="4.7" cy="16.8" r="1.5" fill="#A78BFA" />
				</svg>
			);

		case "chemistry":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					data-slot="subject-icon"
					data-subject="chemistry"
					className={sharedClassName}
					{...props}
				>
					<path
						d="M9.5 5.5v4.3L4.4 18.2A2.2 2.2 0 0 0 6.3 21.5h11.4a2.2 2.2 0 0 0 1.9-3.3l-5.1-8.4V5.5h-5Z"
						fill="#E2E8F0"
						stroke="#64748B"
						strokeWidth="1.4"
						strokeLinejoin="round"
					/>
					<path
						d="M6.8 14.5h10.4l2.1 3.5a1.5 1.5 0 0 1-1.3 2.3H6a1.5 1.5 0 0 1-1.3-2.3l2.1-3.5Z"
						fill="#10B981"
					/>
					<path d="M6.9 14.5c1.7-.7 3.4-.7 5.1 0 1.7.7 3.4.7 5.1 0l.6 1.1H6.3l.6-1.1Z" fill="#34D399" />
					<rect x="8.2" y="4" width="7.6" height="2" rx="1" fill="#475569" />
					<circle cx="10.2" cy="17.8" r="1.1" fill="#A7F3D0" />
					<circle cx="14.2" cy="16.9" r="0.8" fill="#D1FAE5" />
					<circle cx="11.4" cy="2.3" r="1.2" fill="#2DD4BF" />
					<circle cx="14.4" cy="1.7" r="0.9" fill="#38BDF8" />
				</svg>
			);

		case "biology":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					data-slot="subject-icon"
					data-subject="biology"
					className={sharedClassName}
					{...props}
				>
					<path
						d="M7.5 6.2h9M8.5 9.8h7M8.5 14.2h7M7.5 17.8h9"
						stroke="#F59E0B"
						strokeWidth="1.9"
						strokeLinecap="round"
					/>
					<path
						d="M7 3c0 4.5 10 4.5 10 9s-10 4.5-10 9"
						stroke="#10B981"
						strokeWidth="2.4"
						strokeLinecap="round"
					/>
					<path
						d="M17 3c0 4.5-10 4.5-10 9s10 4.5 10 9"
						stroke="#F43F5E"
						strokeWidth="2.4"
						strokeLinecap="round"
					/>
					<circle cx="7" cy="3" r="1.5" fill="#34D399" />
					<circle cx="17" cy="3" r="1.5" fill="#FB7185" />
					<circle cx="7" cy="21" r="1.5" fill="#34D399" />
					<circle cx="17" cy="21" r="1.5" fill="#FB7185" />
				</svg>
			);

		case "natural_science":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					data-slot="subject-icon"
					data-subject="natural_science"
					className={sharedClassName}
					{...props}
				>
					<circle cx="19" cy="5.5" r="2.2" fill="#FBBF24" />
					<path
						d="M11.6 13.5C11.4 8.2 7.2 5.3 3.2 6c-.5 4.2 2.4 8 8.4 7.5Z"
						fill="#16A34A"
					/>
					<path
						d="M12.2 13.5c.3-4.6 3.7-7.2 7.3-6.6.4 3.7-2 7-7.3 6.6Z"
						fill="#84CC16"
					/>
					<path
						d="M4.5 13.8a7.5 7.5 0 0 0 15 0H4.5Z"
						fill="#0284C7"
					/>
					<path
						d="M6.4 13.8a5.6 5.6 0 0 0 11.2 0H6.4Z"
						fill="#38BDF8"
					/>
					<path
						d="M7.5 17.6c1.4-.6 3-.3 4.3.4 1.3.7 2.8.8 4.4.1"
						stroke="#0369A1"
						strokeWidth="1.4"
						strokeLinecap="round"
					/>
					<path
						d="M12 13.8V9.2"
						stroke="#15803D"
						strokeWidth="1.6"
						strokeLinecap="round"
					/>
				</svg>
			);

		case "informatics":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					data-slot="subject-icon"
					data-subject="informatics"
					className={sharedClassName}
					{...props}
				>
					<rect
						x="2.2"
						y="3.5"
						width="19.6"
						height="17"
						rx="3"
						fill="#1E293B"
						stroke="#475569"
						strokeWidth="1.2"
					/>
					<path d="M2.8 6.5A2.4 2.4 0 0 1 5.2 4.1h13.6a2.4 2.4 0 0 1 2.4 2.4V8.5H2.8V6.5Z" fill="#334155" />
					<circle cx="5.6" cy="6.3" r="0.95" fill="#F43F5E" />
					<circle cx="8.3" cy="6.3" r="0.95" fill="#FBBF24" />
					<circle cx="11" cy="6.3" r="0.95" fill="#34D399" />
					<path
						d="M8.8 11.8 5.8 14.5l3 2.7M15.2 11.8l3 2.7-3 2.7"
						stroke="#38BDF8"
						strokeWidth="1.9"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<path
						d="M13 11.2 11 17.8"
						stroke="#FBBF24"
						strokeWidth="1.8"
						strokeLinecap="round"
					/>
				</svg>
			);

		case "technology":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					data-slot="subject-icon"
					data-subject="technology"
					className={sharedClassName}
					{...props}
				>
					<path
						d="M10.4 2.5h3.2l.6 2.3a7.4 7.4 0 0 1 1.9.8l2-1.2 2.3 2.3-1.2 2a7.4 7.4 0 0 1 .8 1.9l2.3.6v3.2l-2.3.6a7.4 7.4 0 0 1-.8 1.9l1.2 2-2.3 2.3-2-1.2a7.4 7.4 0 0 1-1.9.8l-.6 2.3h-3.2l-.6-2.3a7.4 7.4 0 0 1-1.9-.8l-2 1.2-2.3-2.3 1.2-2a7.4 7.4 0 0 1-.8-1.9l-2.3-.6v-3.2l2.3-.6a7.4 7.4 0 0 1 .8-1.9l-1.2-2 2.3-2.3 2 1.2a7.4 7.4 0 0 1 1.9-.8l.6-2.3Z"
						fill="#F97316"
					/>
					<circle cx="12" cy="12" r="5.1" fill="#FBBF24" />
					<circle cx="12" cy="12" r="3" fill="#2563EB" />
					<circle cx="11.1" cy="11.1" r="0.95" fill="#93C5FD" />
				</svg>
			);

		case "general":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					data-slot="subject-icon"
					data-subject="general"
					className={sharedClassName}
					{...props}
				>
					<path
						d="M12 2.5 14.6 9.4 21.5 12l-6.9 2.6L12 21.5l-2.6-6.9L2.5 12l6.9-2.6L12 2.5Z"
						fill="#0EA5E9"
					/>
					<path
						d="M12 7.2 14.2 12 12 16.8 9.8 12 12 7.2Z"
						fill="#FBBF24"
					/>
					<circle cx="18.6" cy="5.4" r="1.5" fill="#F43F5E" />
					<circle cx="5.4" cy="18.6" r="1.2" fill="#34D399" />
				</svg>
			);
	}
}
