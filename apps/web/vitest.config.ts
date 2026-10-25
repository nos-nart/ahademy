import { varlockVitePlugin } from "@varlock/vite-integration"
import { defineConfig } from "vitest/config"

export default defineConfig({
	plugins: [varlockVitePlugin()],
	test: {
		environment: "node",
		include: ["test/**/*.test.ts", "test/**/*.test.tsx"]
	}
})
