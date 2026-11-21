import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function toSvgSafeId(prefix: string, rawId: string): string {
	return `${prefix}-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
