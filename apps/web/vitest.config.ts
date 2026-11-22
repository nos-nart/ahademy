import {
	AHADEMY_REDACT_VITEST_INLINE_DEPS,
	ahademyRedactPlugins
} from "@ahademy/config/redact"
import { varlockVitePlugin } from "@varlock/vite-integration"
import { defineConfig } from "vite-plus"

export default defineConfig({
	plugins: [...ahademyRedactPlugins(), varlockVitePlugin()],
	test: {
		environment: "node",
		setupFiles: ["./test/setup.ts"],
		include: ["test/**/*.test.ts", "test/**/*.test.tsx"],
		server: {
			deps: {
				inline: [...AHADEMY_REDACT_VITEST_INLINE_DEPS]
			}
		}
	}
})
