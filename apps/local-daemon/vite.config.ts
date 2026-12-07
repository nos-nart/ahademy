import { defineConfig } from "vite-plus"

export default defineConfig({
	pack: {
		entry: ["src/bin.ts"],
		outDir: "dist",
		format: "esm",
		dts: false,
		minify: true,
		sourcemap: true,
		clean: true,
		deps: {
			alwaysBundle: (id: string) => !id.startsWith("node:"),
			neverBundle: (id: string) => id.startsWith("node:"),
			onlyBundle: false
		}
	}
})
