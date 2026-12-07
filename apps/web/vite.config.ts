import { ahademyRedactPlugins } from "@ahademy/config/redact"
import { paraglideVitePlugin } from "@inlang/paraglide-js"
import tailwindcss from "@tailwindcss/vite"
import { varlockVitePlugin } from "@varlock/vite-integration"
import { defineConfig, lazyPlugins } from "vite-plus"

const apiProxyTarget = "http://127.0.0.1:3000"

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
	optimizeDeps: {
		include: [
			"roughjs",
			"perfect-freehand",
			"@ahademy/ui > @codemirror/commands",
			"@ahademy/ui > @codemirror/lang-json",
			"@ahademy/ui > @codemirror/lang-markdown",
			"@ahademy/ui > @codemirror/language",
			"@ahademy/ui > @codemirror/state",
			"@ahademy/ui > @codemirror/view",
			"@ahademy/ui > @lezer/highlight",
			"@ahademy/ui > @lezer/markdown",
			"@ahademy/ui > react-day-picker",
			"@ahademy/ui > react-resizable-panels"
		]
	},
	build: {
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						{
							name: "vendor-effect",
							priority: 40,
							test: /node_modules\/(@effect|effect|@typeonce)\//
						},
						{
							name: "vendor-codemirror",
							priority: 40,
							test: /node_modules\/(@codemirror|@lezer|codemirror)\//
						},
						{
							name: "vendor-tanstack",
							priority: 40,
							test: /node_modules\/@tanstack\//
						},
						{
							name: "vendor-ui",
							priority: 40,
							test: /node_modules\/(@base-ui|@ui-sdk|lucide-react)\//
						},
						{
							name: "vendor-whiteboard",
							priority: 40,
							test: /node_modules\/(roughjs|perfect-freehand)\//
						},
						{
							name: "vendor-comark",
							priority: 40,
							test: /node_modules\/(comark|@comark\/plugin-katex)\//
						},
						{
							name: "domain-vietnam-schools",
							priority: 25,
							includeDependenciesRecursively: false,
							test: /packages\/domain\/src\/domains\/identity\/vietnam-schools\.ts$/
						},
						{
							name: "ahademy-domain",
							priority: 10,
							test: /packages\/domain\//
						},
						{
							name: "content-seed-packs-en",
							test: /packages\/content-cli\/src\/.*-en\.ts$/
						},
						{
							name: "content-seed-packs",
							test: /packages\/content-cli\//
						}
					]
				}
			}
		}
	},
	server: {
		host: "0.0.0.0",
		port: 3001,
		proxy: {
			"/api/auth": {
				target: apiProxyTarget,
				changeOrigin: false
			},
			"/api/profile": {
				target: apiProxyTarget,
				changeOrigin: false
			},
			"/api/avatars": {
				target: apiProxyTarget,
				changeOrigin: false
			},
			"/rpc": {
				target: apiProxyTarget,
				changeOrigin: false
			},
			"/health": {
				target: apiProxyTarget,
				changeOrigin: false
			}
		}
	}
})
