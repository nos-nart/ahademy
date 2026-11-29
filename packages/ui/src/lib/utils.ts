import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function toSvgSafeId(prefix: string, rawId: string): string {
	const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "") || "svg";
	const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
	return `${safePrefix}-${safeId}`;
}
