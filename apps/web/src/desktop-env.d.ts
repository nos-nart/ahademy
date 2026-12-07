import type { DesktopBridge } from "@ahademy/domain/desktop"

declare global {
	interface Window {
		readonly ahademyDesktop?: DesktopBridge | undefined
	}
}

export {}
