import {
	AHADEMY_REDACT_VITEST_INLINE_DEPS,
	ahademyRedactPlugins
} from "@ahademy/config/redact"
import { defineConfig } from "vite-plus"

export default defineConfig({
	plugins: [...ahademyRedactPlugins()],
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
