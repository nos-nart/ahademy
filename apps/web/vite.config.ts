import { ahademyRedactPlugins } from "@ahademy/config/redact"
import { paraglideVitePlugin } from "@inlang/paraglide-js"
import tailwindcss from "@tailwindcss/vite"
import { varlockVitePlugin } from "@varlock/vite-integration"
import { defineConfig, lazyPlugins } from "vite-plus"

export default defineConfig({
	plugins: lazyPlugins(() => [
		...ahademyRedactPlugins(),
		paraglideVitePlugin({
			project: "../../project.inlang",
			outdir: "./src/paraglide",
			strategy: ["url", "cookie", "baseLocale"],
			trailingSlash: "never",
			outputStructure: "locale-modules",
			emitTsDeclarations: true
		}),
		varlockVitePlugin(),
		tailwindcss()
	]) ?? [],
	server: {
		host: "0.0.0.0",
		port: 3001
	}
})
