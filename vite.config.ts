import { defineConfig } from "vite-plus"

export default defineConfig({
	fmt: {
		ignorePatterns: [".repos/**", "**/dist/**", "**/paraglide/**"]
	},
	lint: {
		ignorePatterns: [".repos", ".repos/**", "**/dist/**", "**/paraglide/**"],
		plugins: ["import"],
		jsPlugins: [
			"@typeonce/oxlint-plugin-effect-machine",
			{
				name: "vite-plus",
				specifier: "vite-plus/oxlint-plugin"
			}
		],
		rules: {
			"import/extensions": ["error", "never"],
			"vite-plus/prefer-vite-plus-imports": "error",
			"effect-machine/no-async-planning-callback": "error",
			"effect-machine/no-browser-api-in-planning": "error",
			"effect-machine/no-conditional-none-branch": "error",
			"effect-machine/no-conflicting-invocation-identity": "error",
			"effect-machine/no-nondeterministic-planning": "error",
			"effect-machine/no-redundant-resolve": "error",
			"effect-machine/prefer-inline-handle": "error"
		},
		options: {
			typeAware: false,
			typeCheck: false
		}
	}
})
