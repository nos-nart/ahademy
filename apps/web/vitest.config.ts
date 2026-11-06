import { varlockVitePlugin } from "@varlock/vite-integration"
import { defineConfig } from "vite-plus"

export default defineConfig({
	plugins: [varlockVitePlugin()],
	test: {
		environment: "node",
		include: ["test/**/*.test.ts", "test/**/*.test.tsx"]
	}
})
