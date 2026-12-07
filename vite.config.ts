import { defineConfig } from "vite-plus"
import { AHADEMY_OXLINT_OVERRIDES, AHADEMY_OXLINT_RULES } from "./packages/config/oxlint"

const SHARED_IGNORE_PATTERNS = [
	".agent/**",
	".agents/**",
	"**/.alchemy/**",
	".claude/**",
	".codex/**",
	".continue/**",
	".cursor/**",
	".gemini/**",
	".opencode/**",
	".pi/**",
	".repos/**",
	".roo/**",
	".scratch/**",
	".superpowers/**",
	".windsurf/**",
	"**/dist/**",
	"**/dist-electron/**",
	"**/apps/desktop/release/**",
	"**/apps/desktop/build-resources/**",
	"**/paraglide/**",
	"tools/oxlint/anti-slop/**"
]

export default defineConfig({
	fmt: {
		useTabs: true,
		semi: false,
		trailingComma: "none",
		ignorePatterns: [...SHARED_IGNORE_PATTERNS]
	},
	lint: {
		ignorePatterns: [".repos", ...SHARED_IGNORE_PATTERNS],
		plugins: ["import", "react"],
		jsPlugins: [
			"@typeonce/oxlint-plugin-effect-machine",
			{
				name: "vite-plus",
				specifier: "vite-plus/oxlint-plugin"
			},
			{
				name: "anti-slop",
				specifier: "./tools/oxlint/anti-slop/index.ts"
			},
			"./packages/config/oxlint/index.ts"
		],
		rules: {
			"import/extensions": ["error", "never"],
			"react/rules-of-hooks": "error",
			"react/refs": "off",
			"react/preserve-manual-memoization": "off",
			"react/set-state-in-effect": "off",
			"react/purity": "off",
			"react/static-components": "off",
			"react/incompatible-library": "off",
			"react/immutability": "off",
			"react-hooks/exhaustive-deps": "off",
			"vite-plus/prefer-vite-plus-imports": "error",
			"effect-machine/no-async-planning-callback": "error",
			"effect-machine/no-browser-api-in-planning": "error",
			"effect-machine/no-conditional-none-branch": "error",
			"effect-machine/no-conflicting-invocation-identity": "error",
			"effect-machine/no-nondeterministic-planning": "error",
			"effect-machine/no-redundant-resolve": "error",
			"effect-machine/prefer-inline-handle": "error",
			"anti-slop/no-chained-type-assertions": "error",
			"anti-slop/no-module-mocking": "error",
			"anti-slop/no-object-parameters": "error",
			"anti-slop/no-reflect-apply": "error",
			"anti-slop/no-reflect-get": "error",
			"anti-slop/no-unknown-type-aliases": "error",
			"anti-slop/no-widen-then-assert": "error",
			...AHADEMY_OXLINT_RULES
		},
		overrides: [
			...AHADEMY_OXLINT_OVERRIDES,
			{
				files: [
					"apps/server/src/**/*.ts",
					"apps/local-daemon/src/**/*.ts",
					"apps/desktop/src/**/*.ts",
					"packages/local-runtime/src/**/*.ts",
					"infra/ahademy/src/**/*.ts",
					"packages/auth/src/**/*.ts",
					"packages/content-cli/src/**/*.ts"
				],
				rules: {
					"anti-slop/no-known-value-widening": "error",
					"anti-slop/no-runtime-typeof": ["error", { allowInTypeGuards: true }],
					"anti-slop/no-unknown-parameters": "error",
					"anti-slop/no-unknown-returns": "error",
					"anti-slop/no-unsafe-dictionary-type": "error",
					"anti-slop/require-safety-comment-for-type-assertion": "error"
				}
			},
			{
				files: [
					"apps/desktop/src/boot.ts",
					"apps/desktop/src/preload.ts"
				],
				rules: {
					"automation/no-try-catch": "off",
					"automation/no-ambient-nondeterminism": "off"
				}
			},
			{
				files: [
					"packages/local-runtime/src/**/*.ts",
					"apps/local-daemon/src/**/*.ts",
					"apps/desktop/src/**/*.ts"
				],
				rules: {
					"eslint/no-restricted-imports": [
						"error",
						{
							paths: [
								{
									name: "@ahademy/domain",
									message:
										"Import subpath exports (@ahademy/domain/desktop, @ahademy/domain/errors) in Node/desktop packages to prevent bundling browser/curriculum code."
								}
							]
						}
					]
				}
			}
		],
		options: {
			typeAware: false,
			typeCheck: false
		}
	}
})
