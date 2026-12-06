import { afterEach } from "vite-plus/test"

if (typeof window !== "undefined" && typeof document !== "undefined") {
	afterEach(async () => {
		const { cleanup } = await import("@testing-library/react")
		cleanup()
	})
}
