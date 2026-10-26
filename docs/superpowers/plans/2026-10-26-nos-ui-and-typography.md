# nos-ui Design System and Typography Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox `- [ ]` syntax for tracking.

**Goal:** Replace the `shadcn` theme and starter primitives in `@ahademy/tailwind` and `@ahademy/ui` with the full `nos-ui` component and primitive library from `nos-ui`, upgraded to `@base-ui/react` `^1.9.0` with `Playfair Display` and `Space Grotesk` typography.

**Architecture:** `packages/tailwind` ports `nos-ui theme.css` with OKLCH light and dark variables, `@utility elevate` 2-pixel offset shadows, and `@fontsource-variable/playfair-display` plus `@fontsource-variable/space-grotesk` font definitions. `packages/ui` ports the pure Tailwind CSS v4 and `tailwind-variants` components, `lib` utilities, and 34 `@base-ui/react` primitive re-exports from `nos-ui` (`5dec116`), adapted for TypeScript `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`, while preserving the `src/stem/` renderers. `apps/web` updates `ConceptReader` and `AdminExamBuilder` to render with `nos-ui` `Card`, `Badge`, `Button`, and `Textarea` components.

**Tech Stack:** Tailwind CSS v4, `@base-ui/react` `^1.9.0`, `tailwind-variants`, `clsx`, `tailwind-merge`, `@fontsource-variable/playfair-display`, `@fontsource-variable/space-grotesk`, React 19, TypeScript, and `@effect/vitest`.

## Global Constraints

- `@base-ui/react` is upgraded to `^1.9.0` in `pnpm-workspace.yaml`.
- All `shadcn`, `tw-animate-css`, `class-variance-authority`, and `packages/ui/components.json` artifacts are removed.
- `packages/tailwind/src/theme.css` defines `--font-sans` with `Space Grotesk Variable` and `--font-display` and `--font-serif` with `Playfair Display Variable`.
- Relative imports across all TypeScript files omit `.js` extensions to satisfy `oxlint` `import/extensions: ["error", "never"]`.
- All packages must pass `pnpm test`, `pnpm typecheck` with `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`, and `pnpm lint`.

---

### Task 1: Workspace Catalog, `@ahademy/tailwind` Theme, and Typography (`packages/tailwind`)

**Files:**
- Modify: `pnpm-workspace.yaml`
- Modify: `packages/tailwind/package.json`
- Modify: `packages/tailwind/src/theme.css`
- Test: `packages/ui/test/theme.test.ts`

**Interfaces:**
- Consumes: `nos-ui theme.css`
- Produces:
  - Updated `pnpm-workspace.yaml` catalog with `@base-ui/react: ^1.9.0`, `@fontsource-variable/playfair-display: ^5.2.6`, `@fontsource-variable/space-grotesk: ^5.2.6`, `tailwind-variants: ^1.0.0`, `clsx: ^2.1.1`, `tailwind-merge: ^3.3.0`, `lucide-react: ^0.563.0`, `cmdk: 1.0.0`, `embla-carousel-react: ^8.5.1`, `react-day-picker: ^9.13.0`, `react-hook-form: ^7.54.2`, `@hookform/resolvers: ^3.9.1`
  - `packages/tailwind/src/theme.css` with `nos-ui` OKLCH tokens, `@utility elevate` utilities, and `Playfair Display` plus `Space Grotesk` font variables

- [ ] **Step 1: Write the failing theme test in `packages/ui/test/theme.test.ts`**

```ts
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

describe("@ahademy/tailwind nos-ui theme and typography", () => {
	it("defines Space Grotesk, Playfair Display, and nos-ui elevate utilities without shadcn", () => {
		const themePath = resolve(
			import.meta.dirname,
			"../../tailwind/src/theme.css"
		)
		const css = readFileSync(themePath, "utf8")

		expect(css).not.toContain("shadcn")
		expect(css).not.toContain("tw-animate-css")
		expect(css).toContain("Space Grotesk")
		expect(css).toContain("Playfair Display")
		expect(css).toContain("@utility elevate")
		expect(css).toContain("@custom-variant not-disabled")
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/ui test`
Expected: FAIL because `packages/tailwind/src/theme.css` still contains `shadcn/tailwind.css` and lacks `@utility elevate`.

- [ ] **Step 3: Update `pnpm-workspace.yaml`, `packages/tailwind/package.json`, and `packages/tailwind/src/theme.css`**

Update `pnpm-workspace.yaml`:

```yaml
packages:
  - apps/*
  - packages/*

catalog:
  "@base-ui/react": ^1.9.0
  "@effect/atom-react": 4.0.5
  "@effect/platform-node": 4.0.5
  "@effect/sql-pg": 4.0.5
  "@effect/tsgo": ^0.16.3
  "@effect/vitest": 4.0.5
  "@fontsource-variable/playfair-display": ^5.2.6
  "@fontsource-variable/space-grotesk": ^5.2.6
  "@hookform/resolvers": ^3.9.1
  "@tailwindcss/vite": 4.3.3
  "@tanstack/react-router": ^1.114.0
  "@typeonce/effect-machine": ^0.46.0
  "@typeonce/effect-machine-react": ^0.46.0
  "@typeonce/oxlint-plugin-effect-machine": ^0.46.0
  "@types/node": 24.12.4
  "@types/react": ~19.3.0
  "@types/react-dom": ~19.3.0
  "@varlock/vite-integration": ^1.5.3
  better-auth: ^1.2.7
  better-auth-harmony: ^1.0.4
  clsx: ^2.1.1
  cmdk: 1.0.0
  effect: 4.0.5
  embla-carousel-react: ^8.5.1
  lucide-react: ^0.563.0
  oxlint: ^1.42.0
  react: 19.3.0
  react-day-picker: ^9.13.0
  react-dom: 19.3.0
  react-hook-form: ^7.54.2
  tailwind-merge: ^3.3.0
  tailwind-variants: ^1.0.0
  tailwindcss: 4.3.3
  typescript: ^5.8.2
  varlock: ^1.22.0
  vite: ^7.2.7
  vitest: ^4.1.10
  wrangler: ^4.14.0
```

Update `packages/tailwind/package.json`:

```json
{
	"name": "@ahademy/tailwind",
	"version": "0.1.0",
	"private": true,
	"type": "module",
	"exports": {
		"./theme.css": "./src/theme.css"
	},
	"dependencies": {
		"@fontsource-variable/playfair-display": "catalog:",
		"@fontsource-variable/space-grotesk": "catalog:",
		"tailwindcss": "catalog:"
	}
}
```

Replace `packages/tailwind/src/theme.css` with:

```css
@import "tailwindcss";
@import "@fontsource-variable/playfair-display";
@import "@fontsource-variable/space-grotesk";

@source "../../ui/src";
@source "../../../apps/web/src";

@custom-variant not-disabled (&:not(:disabled));

@layer base {
	body {
		background-color: var(--color-background);
		color: var(--color-foreground);
		font-family: var(--font-sans);
	}

	h1,
	h2,
	h3,
	h4,
	[data-slot="card-title"] {
		font-family: var(--font-display);
	}

	button:not(:disabled),
	[role="button"]:not(:disabled) {
		cursor: pointer;
	}

	@media (prefers-reduced-motion: reduce) {
		*,
		::before,
		::after {
			animation-duration: 0.01ms !important;
			animation-iteration-count: 1 !important;
			transition-duration: 0.01ms !important;
			scroll-behavior: auto !important;
		}
	}
}

@theme {
	--font-sans: "Space Grotesk Variable", "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
	--font-display: "Playfair Display Variable", "Playfair Display", Georgia, serif;
	--font-serif: "Playfair Display Variable", "Playfair Display", Georgia, serif;

	--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
	--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
	--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);

	--color-background: oklch(1 0 0);
	--color-foreground: oklch(0.205 0 0);
	--color-border: oklch(0.9 0 0);

	--color-card: oklch(1 0 0);
	--color-card-foreground: oklch(0.205 0 0);

	--color-popover: oklch(1 0 0);
	--color-popover-foreground: oklch(0.205 0 0);

	--color-primary: oklch(0.746 0.16 232.661);
	--color-primary-foreground: oklch(1 0 0);
	--color-primary-hover: oklch(0.828 0.111 230.318);
	--color-primary-border: oklch(0.588 0.158 241.966);

	--color-secondary: oklch(0.97 0 0);
	--color-secondary-foreground: oklch(0.205 0 0);

	--color-destructive: oklch(0.81 0.117 11.638);
	--color-destructive-foreground: oklch(0.514 0.222 16.935);
	--color-destructive-hover: oklch(0.712 0.194 13.428);
	--color-destructive-border: oklch(0.645 0.246 16.439);
	--color-destructive-elevate: oklch(0.78 0.15 12);

	--color-success: oklch(0.72 0.18 145);
	--color-success-foreground: oklch(0.45 0.22 145);
	--color-success-border: oklch(0.55 0.22 145);
	--color-success-elevate: oklch(0.78 0.16 145);

	--color-warning: oklch(0.72 0.16 75);
	--color-warning-foreground: oklch(0.45 0.2 75);
	--color-warning-border: oklch(0.55 0.2 75);
	--color-warning-elevate: oklch(0.78 0.14 75);

	--color-accent: oklch(0.97 0 0);
	--color-accent-foreground: oklch(0.205 0 0);

	--color-muted: oklch(0.95 0 0);
	--color-muted-foreground: oklch(0.556 0 0);
}

.dark {
	--color-background: oklch(0.145 0 0);
	--color-foreground: oklch(0.985 0 0);
	--color-border: oklch(0.4 0 0);

	--color-card: oklch(0.145 0 0);
	--color-card-foreground: oklch(0.985 0 0);

	--color-popover: oklch(0.145 0 0);
	--color-popover-foreground: oklch(0.985 0 0);

	--color-primary: oklch(0.746 0.16 232.661);
	--color-primary-foreground: oklch(0.145 0 0);
	--color-primary-hover: oklch(0.828 0.111 230.318);
	--color-primary-border: oklch(0.588 0.158 241.966);

	--color-secondary: oklch(0.269 0 0);
	--color-secondary-foreground: oklch(0.985 0 0);

	--color-destructive: oklch(0.81 0.117 11.638);
	--color-destructive-foreground: oklch(0.514 0.222 16.935);
	--color-destructive-hover: oklch(0.892 0.058 10.001);
	--color-destructive-border: oklch(0.645 0.246 16.439);
	--color-destructive-elevate: oklch(0.78 0.15 12);

	--color-success: oklch(0.72 0.18 145);
	--color-success-foreground: oklch(0.45 0.22 145);
	--color-success-border: oklch(0.55 0.22 145);
	--color-success-elevate: oklch(0.78 0.16 145);

	--color-warning: oklch(0.72 0.16 75);
	--color-warning-foreground: oklch(0.45 0.2 75);
	--color-warning-border: oklch(0.55 0.2 75);
	--color-warning-elevate: oklch(0.78 0.14 75);

	--color-accent: oklch(0.269 0 0);
	--color-accent-foreground: oklch(0.985 0 0);

	--color-muted: oklch(0.32 0 0);
	--color-muted-foreground: oklch(0.708 0 0);
}

@utility elevate {
	--elevate-color: var(--color-border);
	box-shadow: 2px 2px 0 0 var(--elevate-color);
}

@utility elevate-primary {
	--elevate-color: var(--color-primary-border);
}

@utility elevate-destructive {
	--elevate-color: var(--color-destructive-border);
}

@utility elevate-muted {
	--elevate-color: var(--color-muted);
}

@utility gradient-hover-primary {
	background-image: linear-gradient(to right, rgb(255 255 255 / 0.5), transparent);
}

@utility gradient-hover-destructive {
	background-image: linear-gradient(to right, rgb(255 255 255 / 0.5), transparent);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/ui test test/theme.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add pnpm-workspace.yaml packages/tailwind packages/ui/test/theme.test.ts
git commit -m "Port nos-ui theme tokens and Playfair Display plus Space Grotesk fonts to @ahademy/tailwind"
```

---

### Task 2: Port `nos-ui` Primitives, Lib, and Components to `@ahademy/ui`

**Files:**
- Delete: `packages/ui/components.json`
- Delete: `packages/ui/src/ui/badge.tsx`
- Delete: `packages/ui/src/ui/button.tsx`
- Delete: `packages/ui/src/ui/card.tsx`
- Modify: `packages/ui/package.json`
- Create: `packages/ui/src/primitives/*` from `nos-ui` (`5dec116`)
- Create: `packages/ui/src/lib/*` from `nos-ui` (`5dec116`)
- Create: `packages/ui/src/components/*` from `nos-ui` (`5dec116`) without `.test.tsx` files
- Modify: `packages/ui/src/stem/StemMarkdownRenderer.tsx`
- Modify: `packages/ui/src/index.ts`
- Modify: `packages/ui/test/ui.test.tsx`

**Interfaces:**
- Consumes: `@base-ui/react` `^1.9.0`, `tailwind-variants`, `clsx`, `tailwind-merge`, `lucide-react`, `cmdk`, `embla-carousel-react`, `react-day-picker`, `react-hook-form`, `@hookform/resolvers`
- Produces:
  - Full `nos-ui` component and primitive exports from `@ahademy/ui` and `@ahademy/ui/primitives/*`
  - `Button` supporting sizes `"xs" | "sm" | "md" | "lg" | "icon"`
  - `StemRenderCache`, `projectMath3DToSvg`, and `StemMarkdownRenderer` re-exported from `@ahademy/ui`

- [ ] **Step 1: Update `packages/ui/test/ui.test.tsx` with failing assertions for `nos-ui` styling and exports**

```tsx
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input,
	Stack,
	Text,
	Textarea
} from "../src/index"
import * as Primitives from "../src/primitives/index"

describe("@ahademy/ui nos-ui components and primitives", () => {
	it("renders Card, Badge, Button, ButtonGroup, Input, Textarea, Stack, and Text with nos-ui elevate and 2px border classes", () => {
		const html = renderToStaticMarkup(
			<Card>
				<CardHeader>
					<Badge variant="secondary">Vat ly 10</Badge>
					<CardTitle>Suy luan nguoc</CardTitle>
					<CardDescription>Phuong phap di tu ket qua ve gia thiet</CardDescription>
				</CardHeader>
				<CardContent>
					<Stack gap="md">
						<Text as="p">Nhap dap an</Text>
						<Input defaultValue="9.8" aria-label="Gia toc" />
						<Textarea defaultValue="Ghi chu" aria-label="Ghi chu" />
						<ButtonGroup>
							<Button variant="default" size="sm">
								Bat dau
							</Button>
							<Button variant="outline" size="xs">
								Thu lai
							</Button>
						</ButtonGroup>
					</Stack>
				</CardContent>
			</Card>
		)

		expect(html).toContain('data-slot="card"')
		expect(html).toContain("elevate elevate-muted")
		expect(html).toContain('data-slot="badge"')
		expect(html).toContain('data-slot="button"')
		expect(html).toContain("elevate elevate-primary")
		expect(html).toContain('data-slot="button-group"')
		expect(html).toContain('data-slot="input"')
		expect(html).toContain('data-slot="textarea"')
		expect(Primitives.Button).toBeDefined()
		expect(Primitives.Dialog).toBeDefined()
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/ui test test/ui.test.tsx`
Expected: FAIL with missing exports `ButtonGroup`, `Input`, `Stack`, `Text`, `Textarea`, and `../src/primitives/index`.

- [ ] **Step 3: Copy `src/primitives`, `src/lib`, and `src/components` from `nos-ui` (`5dec116`), update `packages/ui/package.json`, and normalize types**

1. Remove `packages/ui/components.json` and `packages/ui/src/ui/`.
2. Update `packages/ui/package.json` dependencies to:
   - `"@ahademy/domain": "workspace:*"`
   - `"@base-ui/react": "catalog:"`
   - `"@hookform/resolvers": "catalog:"`
   - `"clsx": "catalog:"`
   - `"cmdk": "catalog:"`
   - `"effect": "catalog:"`
   - `"embla-carousel-react": "catalog:"`
   - `"lucide-react": "catalog:"`
   - `"react": "catalog:"`
   - `"react-day-picker": "catalog:"`
   - `"react-dom": "catalog:"`
   - `"react-hook-form": "catalog:"`
   - `"tailwind-merge": "catalog:"`
   - `"tailwind-variants": "catalog:"`
   And update `exports` in `packages/ui/package.json` to expose `"."`, `"./primitives"`, `"./primitives/*"`, `"./components/*"`, and `"./stem/*"`.
3. Extract `packages/ui/src/primitives`, `packages/ui/src/lib`, `packages/ui/src/components` excluding `*.test.tsx`, and `packages/ui/src/index.ts` from `nos-ui` (`5dec116`):
   ```bash
   # Copy the nos-ui primitives, lib utilities, and components into packages/ui
   rm -f packages/ui/src/components/*.test.tsx
   ```
4. Add `xs: "px-2.5 py-0.5 text-xs"` to `buttonVariants.variants.size` and `"xs"` to `StandardButtonProps["size"]` in `packages/ui/src/components/button.tsx`.
5. Update `packages/ui/src/stem/StemMarkdownRenderer.tsx` to import `Badge` from `../components/badge` and `Button` from `../components/button`.
6. Append the three STEM exports to `packages/ui/src/index.ts`:
   ```ts
   export * from "./stem/stem-lru-cache"
   export * from "./stem/math-3d-projector"
   export * from "./stem/StemMarkdownRenderer"
   ```
7. Run `pnpm install && pnpm --filter @ahademy/ui typecheck && pnpm lint` and resolve any `exactOptionalPropertyTypes` or `noUncheckedIndexedAccess` diagnostics in `packages/ui/src/components/`.

- [ ] **Step 4: Run tests, typecheck, and lint to verify they pass**

Run: `pnpm --filter @ahademy/ui test && pnpm --filter @ahademy/ui typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add pnpm-lock.yaml packages/ui
git commit -m "Migrate @ahademy/ui to nos-ui components and @base-ui/react 1.9.0"
```

---

### Task 3: Upgrade `ConceptReader` and `AdminExamBuilder` in `@ahademy/web`

**Files:**
- Modify: `apps/web/src/ConceptReader.tsx`
- Modify: `apps/web/src/AdminExamBuilder.tsx`
- Modify: `apps/web/test/ConceptReader.test.tsx`
- Modify: `apps/web/test/AdminExamBuilder.test.tsx`

**Interfaces:**
- Consumes: `Badge`, `Button`, `Card`, `CardContent`, `CardHeader`, `CardTitle`, `StemMarkdownRenderer`, `Textarea` from `@ahademy/ui`
- Produces: Updated `ConceptReader` and `AdminExamBuilder` using `nos-ui` components

- [ ] **Step 1: Update `apps/web/test/ConceptReader.test.tsx` and `apps/web/test/AdminExamBuilder.test.tsx` to assert `nos-ui` slots**

Update `apps/web/test/ConceptReader.test.tsx`:

```tsx
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { describe, expect, it } from "@effect/vitest"
import { renderToString } from "react-dom/server"
import { ConceptReader } from "../src/index"

describe("ConceptReader SSR and initial statechart rendering", () => {
	it("renders all four stages inside nos-ui Card, Badge, and Button primitives", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const html = renderToString(<ConceptReader pack={pack} />)

		expect(html).toContain(pack.title)
		expect(html).toContain(pack.realWorldHook.phenomenonQuestion)
		expect(html).toContain(pack.analogyBlock.title)
		expect(html).toContain("Bat dau suy luan nguoc")
		expect(html).toContain('data-slot="card"')
		expect(html).toContain('data-slot="button"')
	})
})
```

Update `apps/web/test/AdminExamBuilder.test.tsx` to also assert `expect(html).toContain('data-slot="textarea"')`.

- [ ] **Step 2: Run `@ahademy/web` tests to verify they fail**

Run: `pnpm --filter @ahademy/web test`
Expected: FAIL because `ConceptReader` uses raw `<section>` and `<button>` tags without `nos-ui` `Card` and `Button`, and `AdminExamBuilder` uses a raw `<textarea>` without `data-slot="textarea"`.

- [ ] **Step 3: Update `apps/web/src/ConceptReader.tsx` and `apps/web/src/AdminExamBuilder.tsx`**

Update `apps/web/src/ConceptReader.tsx` to wrap stages in `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Badge`, and `Button` from `@ahademy/ui`.

Update `apps/web/src/AdminExamBuilder.tsx` to import `Textarea` from `@ahademy/ui` and replace the raw `<textarea>` with `<Textarea ref={activeTextareaRef} ... />`.

- [ ] **Step 4: Run full workspace tests, typecheck, and lint**

Run: `pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS across all workspace packages.

- [ ] **Step 5: Commit**

```bash
git add apps/web
git commit -m "Update ConceptReader and AdminExamBuilder to use nos-ui Card, Button, Badge, and Textarea"
```
