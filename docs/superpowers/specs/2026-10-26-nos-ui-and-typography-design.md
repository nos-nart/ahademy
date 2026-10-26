# About the nos-ui design system and typography migration

Ahademy replaces its initial `shadcn` theme and primitives with the neo-brutalist `nos-ui` design system from `nos-ui`, upgraded to `@base-ui/react` version `1.9.0`. The typography pairs `Playfair Display` for editorial headings with `Space Grotesk` for interface labels, body text, and dense STEM controls.

## Why replace shadcn with nos-ui

The initial `shadcn` stylesheet in `packages/tailwind/src/theme.css` and the three starter components in `packages/ui/src/ui/` relied on `shadcn`, `tw-animate-css`, and `class-variance-authority`. That setup lacked tactile depth for interactive learning widgets and only covered `Button`, `Card`, and `Badge`.

The `nos-ui` system provides 64 accessible components and 34 headless primitive re-exports built on `@base-ui/react`, Tailwind CSS v4, and `tailwind-variants`. Every interactive surface uses a crisp 2-pixel border, a directional `2px 2px 0 0` offset shadow via the `@utility elevate` rule, and a physical press transform on active states. Adopting the pre-StyleX Tailwind CSS v4 architecture from commit `5dec116` of `nos-ui` keeps every component in a single styling language without adding a separate StyleX compiler plugin.

## Theme tokens and typography in `@ahademy/tailwind`

`packages/tailwind/src/theme.css` ports `nos-ui theme.css` and configures the font stack and source paths for the workspace:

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
```

The `.dark` selector overrides those OKLCH variables for dark mode, and the `@utility` blocks define `elevate`, `elevate-primary`, `elevate-destructive`, `elevate-muted`, `gradient-hover-primary`, and `gradient-hover-destructive`. `packages/tailwind/package.json` removes `shadcn` and `tw-animate-css` and adds `@fontsource-variable/playfair-display` and `@fontsource-variable/space-grotesk`.

## Component and primitive architecture in `@ahademy/ui`

`packages/ui` deletes `packages/ui/components.json` and `packages/ui/src/ui/` and adopts the three-directory structure from `nos-ui` at commit `5dec116`:

* `packages/ui/src/primitives/`: Re-exports all 34 `@base-ui/react` primitives including `accordion`, `alert-dialog`, `autocomplete`, `avatar`, `button`, `checkbox`, `checkbox-group`, `collapsible`, `combobox`, `context-menu`, `csp-provider`, `dialog`, `direction-provider`, `drawer`, `field`, `fieldset`, `form`, `input`, `menu`, `menubar`, `meter`, `navigation-menu`, `number-field`, `otp-field`, `popover`, `preview-card`, `progress`, `radio`, `radio-group`, `scroll-area`, `select`, `separator`, `slider`, `switch`, `tabs`, `toast`, `toggle`, `toggle-group`, `toolbar`, and `tooltip`, plus `src/primitives/index.ts`.
* `packages/ui/src/lib/`: Exports `cn` from `utils.ts`, shared popup and drawer transition class constants from `styles.ts`, `LinkProvider` from `link-provider.tsx`, `PortalProvider` from `portal-provider.tsx`, and icon maps from `icon-maps/`.
* `packages/ui/src/components/`: Exports all 64 `nos-ui` components styled with Tailwind CSS v4 and `tailwind-variants`, including `Button` with sizes `xs`, `sm`, `md`, `lg`, and `icon`, `ButtonGroup`, `Card`, `Badge`, `Input`, `Textarea`, `Select`, `Dialog`, `Drawer`, `Sheet`, `Tabs`, `Accordion`, `Collapsible`, `Popover`, `Tooltip`, `Alert`, `Progress`, `Meter`, `Field`, `Fieldset`, `RadioGroup`, `Checkbox`, `Switch`, `Slider`, `NumberField`, `OTPField`, `Table`, `Pagination`, `Breadcrumb`, `Command`, `Calendar`, `DatePicker`, `Carousel`, `Form`, `Sidebar`, `Stepper`, `Timeline`, `TagsInput`, `FileUpload`, `ColorPicker`, `Rating`, `StatusDot`, `Banner`, `Empty`, `Loader`, `Kbd`, `ClipboardText`, `Link`, `Grid`, `Flex`, `Stack`, and `Text`.
* `packages/ui/src/stem/`: Preserves `stem-lru-cache.ts`, `math-3d-projector.ts`, and `StemMarkdownRenderer.tsx`, updated to import `Badge` and `Button` from `../components/badge` and `../components/button`.

## TypeScript and linter compatibility

Because `@ahademy/config` enforces `exactOptionalPropertyTypes: true`, `noUncheckedIndexedAccess: true`, and `oxlint` `import/extensions: ["error", "never"]`, the port into `packages/ui` applies three mechanical normalizations:

1. Relative imports across `packages/ui/src/` remain extensionless.
2. Optional component props and `tailwind-variants` variant props that accept `undefined` under `exactOptionalPropertyTypes: true` include `| undefined` or omit undefined keys before forwarding to DOM or `@base-ui/react` primitives.
3. Array index lookups inside component helpers such as `otp-field.tsx`, `stepper.tsx`, `calendar.tsx`, `date-picker.tsx`, `file-upload.tsx`, `tags-input.tsx`, and `color-picker.tsx` guard against `undefined` under `noUncheckedIndexedAccess: true`.

## Consumer updates in `@ahademy/web`

`apps/web/src/ConceptReader.tsx` and `apps/web/src/AdminExamBuilder.tsx` consume the migrated `nos-ui` components:

* `AdminExamBuilder` replaces the raw HTML `<textarea>` with the `nos-ui` `<Textarea>` component while preserving the uncontrolled `activeTextareaRef` and 250-millisecond debounced draft sync.
* `ConceptReader` renders its four learning stages inside `nos-ui` `Card`, `Badge`, and `Button` components with `Playfair Display` headings and `Space Grotesk` controls.
