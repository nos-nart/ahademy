import { defineConfig } from "vite-plus"

const isElectronExternal = (id: string): boolean =>
	id === "electron" || id.startsWith("electron/")

export default defineConfig({
	pack: [
		{
			format: "cjs",
			outDir: "dist-electron",
			dts: false,
			minify: true,
			sourcemap: true,
			outExtensions: () => ({ js: ".cjs" }),
			outputOptions: { codeSplitting: true },
			entry: ["src/main.ts"],
			clean: true,
			deps: {
				alwaysBundle: (id: string) =>
					!id.startsWith("node:") && !isElectronExternal(id),
				neverBundle: isElectronExternal,
				onlyBundle: false
			}
		},
		{
			format: "cjs",
			outDir: "dist-electron",
			dts: false,
			minify: true,
			sourcemap: true,
			outExtensions: () => ({ js: ".cjs" }),
			entry: ["src/boot.ts"],
			clean: false,
			deps: {
				neverBundle: (id: string) => id === "./main.cjs"
			}
		},
		{
			format: "cjs",
			outDir: "dist-electron",
			dts: false,
			sourcemap: true,
			outExtensions: () => ({ js: ".cjs" }),
			outputOptions: { codeSplitting: false },
			entry: ["src/preload.ts"],
			clean: false,
			deps: {
				alwaysBundle: (id: string) =>
					!id.startsWith("node:") && !isElectronExternal(id),
				neverBundle: isElectronExternal,
				onlyBundle: false
			}
		}
	]
})
