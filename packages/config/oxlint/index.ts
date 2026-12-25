import noAmbientNondeterminism from "#oxlint-rules/no-ambient-nondeterminism"
import noApiBackendImports from "#oxlint-rules/no-api-backend-imports"
import noBannedTypeAssertions from "#oxlint-rules/no-banned-type-assertions"
import noCascadingLayerProvide from "#oxlint-rules/no-cascading-layer-provide"
import noCssModules from "#oxlint-rules/no-css-modules"
import noCustomSchemeUrlOrigin from "#oxlint-rules/no-custom-scheme-url-origin"
import noDirectBrowserStorage from "#oxlint-rules/no-direct-browser-storage"
import noDirectFetch from "#oxlint-rules/no-direct-fetch"
import noDirectUiSdkImports from "#oxlint-rules/no-direct-ui-sdk-imports"
import noDisableValidation from "#oxlint-rules/no-disable-validation"
import noEffectAsvoid from "#oxlint-rules/no-effect-asvoid"
import noGlobalJson from "#oxlint-rules/no-global-json"
import noInlineLocaleTernary from "#oxlint-rules/no-inline-locale-ternary"
import noNestedEffectArrayMethods from "#oxlint-rules/no-nested-effect-array-methods"
import noNestedLayerProvide from "#oxlint-rules/no-nested-layer-provide"
import noReactContext from "#oxlint-rules/no-react-context"
import noReactStateHooks from "#oxlint-rules/no-react-state-hooks"
import noRouteLevelAppShell from "#oxlint-rules/no-route-level-app-shell"
import noServiceOption from "#oxlint-rules/no-service-option"
import noShadowedStandardArrayStatic from "#oxlint-rules/no-shadowed-standard-array-static"
import noSilentErrorSwallow from "#oxlint-rules/no-silent-error-swallow"
import noSilentStreamTimeout from "#oxlint-rules/no-silent-stream-timeout"
import noSqlTypeParameter from "#oxlint-rules/no-sql-type-parameter"
import noStaticEditorImports from "#oxlint-rules/no-static-editor-imports"
import noStaticEffectServiceForwarders from "#oxlint-rules/no-static-effect-service-forwarders"
import noTryCatch from "#oxlint-rules/no-try-catch"
import noUnguardedHeadersSet from "#oxlint-rules/no-unguarded-headers-set"
import pipeMaxArguments from "#oxlint-rules/pipe-max-arguments"
import preferOptionFromNullable from "#oxlint-rules/prefer-option-from-nullable"
import requireApprovedUiPrimitives from "#oxlint-rules/require-approved-ui-primitives"
import requireBoundAtomMachine from "#oxlint-rules/require-bound-atom-machine"
import requireMergeUiSdkPartProps from "#oxlint-rules/require-merge-ui-sdk-part-props"
import requireTaggedUnionMatch from "#oxlint-rules/require-tagged-union-match"
import requireTimeoutAfterHttpBody from "#oxlint-rules/require-timeout-after-http-body"
import requireTsxInUiFolders from "#oxlint-rules/require-tsx-in-ui-folders"
import type { OxlintRule } from "./types"

export type { OxlintRule } from "./types"

export type AhademyOxlintRuleName =
	| "no-disable-validation"
	| "no-effect-asvoid"
	| "no-service-option"
	| "no-silent-error-swallow"
	| "no-nested-layer-provide"
	| "no-cascading-layer-provide"
	| "no-nested-effect-array-methods"
	| "no-shadowed-standard-array-static"
	| "no-static-effect-service-forwarders"
	| "pipe-max-arguments"
	| "prefer-option-from-nullable"
	| "no-direct-fetch"
	| "no-sql-type-parameter"
	| "no-css-modules"
	| "require-tsx-in-ui-folders"
	| "require-approved-ui-primitives"
	| "no-api-backend-imports"
	| "no-inline-locale-ternary"
	| "no-react-context"
	| "no-react-state-hooks"
	| "no-banned-type-assertions"
	| "no-try-catch"
	| "no-global-json"
	| "no-direct-browser-storage"
	| "no-direct-ui-sdk-imports"
	| "no-static-editor-imports"
	| "no-ambient-nondeterminism"
	| "require-tagged-union-match"
	| "require-bound-atom-machine"
	| "require-merge-ui-sdk-part-props"
	| "no-route-level-app-shell"
	| "require-timeout-after-http-body"
	| "no-silent-stream-timeout"
	| "no-custom-scheme-url-origin"
	| "no-unguarded-headers-set"

export type AhademyOxlintRuleProfile =
	| "effect"
	| "core"
	| "architecture"
	| "next-tailwind"
	| "react"

export type AhademyOxlintRuleTier = 1 | 2

export type AhademyOxlintRuleScope = "repo-wide" | "boundary-override"

export interface AhademyOxlintRuleEntry {
	readonly name: AhademyOxlintRuleName
	readonly profile: AhademyOxlintRuleProfile
	readonly tier: AhademyOxlintRuleTier
	readonly scope: AhademyOxlintRuleScope
	readonly severity: "error" | "warn"
	readonly description: string
}

export const AHADEMY_OXLINT_PLUGIN_NAME = "automation" as const

export const AHADEMY_OXLINT_RULE_CATALOG: ReadonlyArray<AhademyOxlintRuleEntry> = [
	{
		name: "no-disable-validation",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description: "Keep Effect Schema validation enabled; fix the data or schema instead."
	},
	{
		name: "no-effect-asvoid",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description: "Avoid Effect.asVoid; return effects whose success type is already void directly."
	},
	{
		name: "no-service-option",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Avoid Effect.serviceOption; require the service directly and provide it in the layer."
	},
	{
		name: "no-silent-error-swallow",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description: "Do not silently swallow Effect errors; recover, transform, or propagate them."
	},
	{
		name: "no-nested-layer-provide",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Avoid nested Layer.provide calls; extract the inner layer or use Layer.provideMerge."
	},
	{
		name: "no-cascading-layer-provide",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Combine independent Layer dependencies in one provide call and extract intentional dependency stages."
	},
	{
		name: "no-nested-effect-array-methods",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Avoid nested Effect Array method calls; compose them with pipe to preserve inference."
	},
	{
		name: "no-shadowed-standard-array-static",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description: "Require globalThis.Array when Array is imported from effect."
	},
	{
		name: "no-static-effect-service-forwarders",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Disallow static Effect service method forwarders; acquire the service where its method is used."
	},
	{
		name: "pipe-max-arguments",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "warn",
		description: "Limit pipe calls to 20 arguments; split longer pipelines into named steps."
	},
	{
		name: "prefer-option-from-nullable",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "warn",
		description:
			"Use Option.fromNullable instead of ternaries that choose between Option.some and Option.none."
	},
	{
		name: "no-direct-fetch",
		profile: "architecture",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description: "Avoid direct fetch calls; use the existing API client or runtime client service."
	},
	{
		name: "no-sql-type-parameter",
		profile: "architecture",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description: "Avoid sql<Type> templates; use typed query APIs or validated schemas."
	},
	{
		name: "no-css-modules",
		profile: "next-tailwind",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description: "Disallow CSS Modules so web styling stays in Tailwind utilities."
	},
	{
		name: "require-tsx-in-ui-folders",
		profile: "next-tailwind",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Keep UI modules in components folders as TSX; move non-UI modules to their owning lib folder."
	},
	{
		name: "require-approved-ui-primitives",
		profile: "architecture",
		tier: 2,
		scope: "repo-wide",
		severity: "error",
		description:
			"Require app UI to use approved interactive components and import Link from @tanstack/react-router."
	},
	{
		name: "no-api-backend-imports",
		profile: "architecture",
		tier: 2,
		scope: "repo-wide",
		severity: "error",
		description: "Keep the public contract area independent from backend and persistence modules."
	},
	{
		name: "no-inline-locale-ternary",
		profile: "architecture",
		tier: 2,
		scope: "repo-wide",
		severity: "error",
		description:
			"Disallow inline locale === 'en' / 'vi' UI copy ternaries in favor of Paraglide messages and @ahademy/domain label formatters."
	},
	{
		name: "no-react-context",
		profile: "react",
		tier: 2,
		scope: "repo-wide",
		severity: "error",
		description:
			"Disallow React createContext in application code in favor of @typeonce/effect-machine and AtomMachine.bind(Atom.runtime(AppLayer))."
	},
	{
		name: "no-react-state-hooks",
		profile: "react",
		tier: 2,
		scope: "repo-wide",
		severity: "error",
		description:
			"Avoid React state and effect hooks and Atom.family keyed by useId(); model component behavior with @typeonce/effect-machine or component-scoped effect/reactivity atoms."
	},
	{
		name: "no-banned-type-assertions",
		profile: "core",
		tier: 2,
		scope: "repo-wide",
		severity: "error",
		description: "Disallow assertions to any, never, or unknown; fix the type or use generics."
	},
	{
		name: "no-try-catch",
		profile: "effect",
		tier: 2,
		scope: "boundary-override",
		severity: "error",
		description: "Avoid try/catch; use Effect.try, Effect.tryPromise, or explicit error channels."
	},
	{
		name: "no-global-json",
		profile: "effect",
		tier: 2,
		scope: "boundary-override",
		severity: "error",
		description: "Avoid global JSON APIs; encode and decode JSON with Effect Schema."
	},
	{
		name: "no-direct-browser-storage",
		profile: "effect",
		tier: 2,
		scope: "boundary-override",
		severity: "error",
		description: "Disallow direct browser storage APIs in favor of Effect storage modules."
	},
	{
		name: "no-direct-ui-sdk-imports",
		profile: "architecture",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Isolate @ui-sdk/core imports inside packages/ui/src/components/ behind useUiSdkPrimitive."
	},
	{
		name: "no-static-editor-imports",
		profile: "architecture",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Keep CodeMirror and @ahademy/ui/editor off static application imports so initial routes stay fast."
	},
	{
		name: "no-ambient-nondeterminism",
		profile: "effect",
		tier: 2,
		scope: "boundary-override",
		severity: "error",
		description: "Disallow ambient randomness and time in favor of Effect capabilities."
	},
	{
		name: "require-tagged-union-match",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Require exhaustive Schema.toTaggedUnion('_tag') .match(...) branching over ExamQuestion, ExamQuestionAnswer, and InteractiveLabBlock."
	},
	{
		name: "require-bound-atom-machine",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Require Effect machines in apps/web/src to use MachineAtoms.make bound to AppLayer instead of unbound AtomMachine.make."
	},
	{
		name: "require-merge-ui-sdk-part-props",
		profile: "architecture",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Require @ui-sdk/core wrapper JSX elements to compose part props through mergeUiSdkPartProps."
	},
	{
		name: "no-route-level-app-shell",
		profile: "architecture",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Keep the app shell mounted once in RootRouteComponent and forbid keyed remounts on persistent shell slots."
	},
	{
		name: "require-timeout-after-http-body",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Require Effect.timeout to wrap HTTP response body reads instead of only wrapping HttpClient.execute."
	},
	{
		name: "no-silent-stream-timeout",
		profile: "effect",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Disallow Stream.timeout in favor of Stream.timeoutOrElse with an explicit failure stream."
	},
	{
		name: "no-custom-scheme-url-origin",
		profile: "architecture",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Disallow reading .origin on custom-scheme desktop URLs where WHATWG URL.origin returns opaque 'null'."
	},
	{
		name: "no-unguarded-headers-set",
		profile: "architecture",
		tier: 1,
		scope: "repo-wide",
		severity: "error",
		description:
			"Require RFC 7230 header-name validation via isValidHttpHeaderName before calling Headers.set() with a dynamic header key."
	}
] as const

export const ahademyOxlintPlugin = {
	meta: {
		name: AHADEMY_OXLINT_PLUGIN_NAME
	},
	rules: {
		"no-disable-validation": noDisableValidation,
		"no-effect-asvoid": noEffectAsvoid,
		"no-service-option": noServiceOption,
		"no-silent-error-swallow": noSilentErrorSwallow,
		"no-nested-layer-provide": noNestedLayerProvide,
		"no-cascading-layer-provide": noCascadingLayerProvide,
		"no-nested-effect-array-methods": noNestedEffectArrayMethods,
		"no-shadowed-standard-array-static": noShadowedStandardArrayStatic,
		"no-static-effect-service-forwarders": noStaticEffectServiceForwarders,
		"pipe-max-arguments": pipeMaxArguments,
		"prefer-option-from-nullable": preferOptionFromNullable,
		"no-direct-fetch": noDirectFetch,
		"no-sql-type-parameter": noSqlTypeParameter,
		"no-css-modules": noCssModules,
		"require-tsx-in-ui-folders": requireTsxInUiFolders,
		"require-approved-ui-primitives": requireApprovedUiPrimitives,
		"no-api-backend-imports": noApiBackendImports,
		"no-inline-locale-ternary": noInlineLocaleTernary,
		"no-react-context": noReactContext,
		"no-react-state-hooks": noReactStateHooks,
		"no-banned-type-assertions": noBannedTypeAssertions,
		"no-try-catch": noTryCatch,
		"no-global-json": noGlobalJson,
		"no-direct-browser-storage": noDirectBrowserStorage,
		"no-direct-ui-sdk-imports": noDirectUiSdkImports,
		"no-static-editor-imports": noStaticEditorImports,
		"no-ambient-nondeterminism": noAmbientNondeterminism,
		"require-tagged-union-match": requireTaggedUnionMatch,
		"require-bound-atom-machine": requireBoundAtomMachine,
		"require-merge-ui-sdk-part-props": requireMergeUiSdkPartProps,
		"no-route-level-app-shell": noRouteLevelAppShell,
		"require-timeout-after-http-body": requireTimeoutAfterHttpBody,
		"no-silent-stream-timeout": noSilentStreamTimeout,
		"no-custom-scheme-url-origin": noCustomSchemeUrlOrigin,
		"no-unguarded-headers-set": noUnguardedHeadersSet
	} satisfies Record<AhademyOxlintRuleName, OxlintRule>
}

export const AHADEMY_OXLINT_RULES = {
	"automation/no-disable-validation": "error",
	"automation/no-effect-asvoid": "error",
	"automation/no-service-option": "error",
	"automation/no-silent-error-swallow": "error",
	"automation/no-nested-layer-provide": "error",
	"automation/no-cascading-layer-provide": "error",
	"automation/no-nested-effect-array-methods": "error",
	"automation/no-shadowed-standard-array-static": "error",
	"automation/no-static-effect-service-forwarders": "error",
	"automation/pipe-max-arguments": "warn",
	"automation/prefer-option-from-nullable": "warn",
	"automation/no-direct-fetch": [
		"error",
		{
			allowedFiles: ["packages/domain/src/http-client.ts"]
		}
	],
	"automation/no-sql-type-parameter": "error",
	"automation/no-css-modules": "error",
	"automation/require-tsx-in-ui-folders": [
		"error",
		{
			uiDirectoryNames: ["components"]
		}
	],
	"automation/require-approved-ui-primitives": [
		"error",
		{
			applicationPathMarkers: [
				"/apps/web/src/",
				"/packages/ui/src/components/",
				"/packages/ui/src/study-studio/",
				"/packages/ui/src/stem/"
			],
			bannedElements: ["select"],
			bannedRoles: {
				toolbar: "UiToolbar from @ahademy/ui",
				radiogroup: "UiRadioGroup or UiSegmentedControl from @ahademy/ui",
				listbox: "UiEditorTriggerListbox, UiMathPalette, or Select from @ahademy/ui",
				menu: "DropdownMenu or UiEditorCommandMenu from @ahademy/ui"
			},
			legacyMaxRoleViolations: {
				"packages/ui/src/components/ui-time-picker.tsx": 1,
				"packages/ui/src/components/school-combobox.tsx": 1
			},
			bannedClassTokens: [
				"rounded-md",
				"rounded-lg",
				"rounded-xl",
				"rounded-2xl",
				"rounded-3xl",
				"shadow-xs",
				"shadow-sm",
				"shadow-md",
				"shadow-lg"
			],
			legacyMaxClassTokenViolations: {},
			svgIconPathMarkers: [
				"/apps/web/src/",
				"/packages/ui/src/stem/",
				"/packages/ui/src/components/"
			],
			excludedSvgIconFiles: [
				"packages/ui/src/components/ai-provider-icon.tsx",
				"packages/ui/src/components/ahademy-brand-mark.tsx"
			],
			legacyMaxSvgIconViolations: {
				"packages/ui/src/components/breadcrumb.tsx": 2,
				"packages/ui/src/components/combobox.tsx": 4,
				"packages/ui/src/components/date-picker.tsx": 2,
				"packages/ui/src/components/link.tsx": 1,
				"packages/ui/src/components/pagination.tsx": 3,
				"packages/ui/src/components/sidebar.tsx": 1
			},
			legacyMaxGroupedRawButtonViolations: {
				"apps/web/src/AdminExamBuilder.tsx": 3
			},
			linkModule: "@tanstack/react-router"
		}
	],
	"automation/no-api-backend-imports": [
		"error",
		{
			contractRootMarker: "/packages/domain/src/",
			allowedImports: [
				"effect",
				"@typeonce/effect-machine",
				"@tanstack/ai",
				"@tanstack/ai-effect",
				"@ahademy/comark-tikz/core"
			]
		}
	],
	"automation/no-inline-locale-ternary": [
		"error",
		{
			applicationPathMarkers: ["/apps/web/src/", "/packages/ui/src/"],
			allowedJsxAttributes: ["variant"],
			forbidVietnameseLiteralsInFiles: ["apps/web/src/", "packages/ui/src/stem/"],
			legacyMaxViolations: {
				"apps/web/src/AhademyAppShellCore.tsx": 3,
				"apps/web/src/BackwardStepperDrill.tsx": 3,
				"apps/web/src/CommunityForum.tsx": 6,
				"apps/web/src/ConceptReader.tsx": 53,
				"apps/web/src/InteractiveLabDrill.tsx": 20,
				"apps/web/src/StudentProgressDashboard.tsx": 12,
				"apps/web/src/domains/admin/AdminRouteGuard.tsx": 5,
				"apps/web/src/domains/curriculum/RealWorldApplicationsView.tsx": 17,
				"apps/web/src/domains/identity/AuthLoginScreen.tsx": 39
			},
			legacyMaxVietnameseLiteralViolations: {
				"apps/web/src/AdminExamBuilder.tsx": 59,
				"apps/web/src/AdminLessonBuilder.tsx": 124,
				"apps/web/src/AhademyAppShellCore.tsx": 5,
				"apps/web/src/BackwardStepperDrill.tsx": 3,
				"apps/web/src/CommunityForum.tsx": 6,
				"apps/web/src/ConceptReader.tsx": 58,
				"apps/web/src/ExamSimulator.tsx": 15,
				"apps/web/src/InteractiveLabDrill.tsx": 22,
				"apps/web/src/StudentProgressDashboard.tsx": 19,
				"apps/web/src/domains/admin/AdminRouteGuard.tsx": 5,
				"apps/web/src/domains/admin/atoms.ts": 2,
				"apps/web/src/domains/curriculum/RealWorldApplicationsView.tsx": 64,
				"apps/web/src/domains/exam/atoms.ts": 2,
				"apps/web/src/domains/identity/AuthLoginScreen.tsx": 40,
				"apps/web/src/domains/identity/atoms.ts": 5,
				"apps/web/src/domains/identity/onboarding-model.ts": 6,
				"apps/web/src/shared/calendar-locale.ts": 2,
				"packages/ui/src/stem/ComarkMarkdownRenderer.tsx": 15,
				"packages/ui/src/stem/StemExtendedBlockRenderers.tsx": 13,
				"packages/ui/src/stem/StemMarkdownEditor.tsx": 31,
				"packages/ui/src/stem/StemMarkdownRenderer.tsx": 26,
				"packages/ui/src/stem/chem-2d-layout.ts": 1,
				"packages/ui/src/stem/code-highlight.ts": 10,
				"packages/ui/src/stem/stem-live-preview.ts": 20,
				"packages/ui/src/stem/stem-math-catalog.ts": 262,
				"packages/ui/src/stem/stem-math-context.ts": 14
			}
		}
	],
	"automation/no-react-context": [
		"error",
		{
			applicationPathMarkers: ["/apps/web/src/"],
			allowedFiles: ["apps/web/src/i18n.tsx"]
		}
	],
	"automation/no-react-state-hooks": [
		"error",
		{
			ignoredPathMarkers: ["/packages/ui/src/components/", "/packages/ui/src/stem/"],
			legacyMaxViolations: {
				"apps/web/src/AdminExamBuilder.tsx": 11,
				"apps/web/src/AhademyAppShellCore.tsx": 11,
				"apps/web/src/ByokHomeworkSolverDrawer.tsx": 18,
				"apps/web/src/CommunityForum.tsx": 5,
				"apps/web/src/ConceptReader.tsx": 21,
				"apps/web/src/ExamSimulator.tsx": 5,
				"apps/web/src/InteractiveLabDrill.tsx": 4,
				"apps/web/src/i18n.tsx": 1,
				"apps/web/src/domains/curriculum/LearnHeroAndSearch.tsx": 1,
				"apps/web/src/domains/curriculum/RealWorldApplicationsView.tsx": 8,
				"apps/web/src/domains/identity/AuthLoginScreen.tsx": 1,
				"apps/web/src/domains/identity/UserSettingsScreen.tsx": 3
			}
		}
	],
	"automation/no-direct-ui-sdk-imports": [
		"error",
		{
			allowedPathMarkers: [
				"/packages/ui/src/components/",
				"/packages/ui/src/lib/editor-search.ts",
				"/packages/ui/test/"
			]
		}
	],
	"automation/no-static-editor-imports": "error",
	"automation/no-banned-type-assertions": "error",
	"automation/require-tagged-union-match": "error",
	"automation/require-bound-atom-machine": "error",
	"automation/require-merge-ui-sdk-part-props": "error",
	"automation/no-route-level-app-shell": "error",
	"automation/require-timeout-after-http-body": "error",
	"automation/no-silent-stream-timeout": "error",
	"automation/no-custom-scheme-url-origin": "error",
	"automation/no-unguarded-headers-set": "error"
} as const

export const AHADEMY_OXLINT_OVERRIDES = [
	{
		files: [
			"apps/server/src/**/*.ts",
			"apps/local-daemon/src/**/*.ts",
			"apps/desktop/src/**/*.ts",
			"packages/local-runtime/src/**/*.ts"
		],
		rules: {
			"automation/no-try-catch": "error",
			"automation/no-global-json": "error",
			"automation/no-direct-browser-storage": "error",
			"automation/no-ambient-nondeterminism": "error"
		}
	},
	{
		files: [
			"packages/database/src/**/*.ts",
			"packages/auth/src/**/*.ts",
			"packages/content-cli/src/**/*.ts",
			"infra/ahademy/src/**/*.ts"
		],
		rules: {
			"automation/no-try-catch": "error",
			"automation/no-global-json": "error"
		}
	},
	{
		files: [
			"packages/*/src/**/*.ts",
			"packages/*/src/**/*.tsx",
			"apps/web/src/**/*.ts",
			"apps/web/src/**/*.tsx"
		],
		rules: {
			"automation/no-direct-browser-storage": [
				"error",
				{
					allowedFiles: [
						"apps/web/src/shared/byok-storage.ts",
						"apps/web/src/shared/storage-service-live.ts"
					]
				}
			]
		}
	}
] as const

export default ahademyOxlintPlugin
