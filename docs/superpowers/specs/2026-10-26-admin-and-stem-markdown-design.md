# About the admin platform and multi-subject STEM Markdown architecture

Ahademy serves lessons and mock exams across seven Vietnamese STEM and Information Technology subjects from primary school to university. Admins need to publish concept packs, author timed university entrance examinations, edit community posts, and ban abusive accounts without introducing server-side AI runtime costs or slowing down the browser during editing and exam taking.

This specification defines the expanded seven-subject domain model, the admin authentication and moderation pipeline, the five declarative STEM Markdown fenced block schemas, and the zero-lag editing architecture.

## Expanded subject taxonomy

[`Subject`](./packages/domain/src/curriculum.ts#L13-L14) in `packages/domain/src/curriculum.ts` expands from three literals to all seven STEM and IT disciplines in the Vietnamese GDPT 2018 and university curriculum:

```ts
import { Schema } from "effect"

export const Subject = Schema.Literals([
	"math",
	"physics",
	"chemistry",
	"biology",
	"natural_science",
	"informatics",
	"technology"
])
export type Subject = typeof Subject.Type
```

* `math`: Arithmetic, algebra, calculus, probability, and 2D or 3D geometry.
* `physics`: Mechanics, thermodynamics, electromagnetism, optics, and waves.
* `chemistry`: Inorganic, organic, analytical, and physical chemistry.
* `biology`: Cell biology, genetics, pedigrees, molecular transcription, evolution, and ecology.
* `natural_science`: Integrated natural science, known in Vietnamese as `Khoa hoc tu nhien`, for primary and middle school grades.
* `informatics`: Algorithms, data structures, graphs, databases, and programming, known in Vietnamese as `Tin hoc`.
* `technology`: Electrical circuits, industrial design, and engineering, known in Vietnamese as `Cong nghe`.

## Multi-subject STEM Markdown pipeline

All lesson bodies, exam question stems, and community explanations are stored as standard Markdown strings. `packages/ui` exports `<StemMarkdownRenderer>`, which processes Markdown through a `unified` and `remark` pipeline supporting math formulas and interactive STEM blocks.

1. **Prose and sanitization:** `remark-parse`, `remark-gfm`, and `rehype-sanitize` parse and sanitize Markdown into safe HTML elements.
2. **Equations and chemical reactions:** `remark-math` and `KaTeX` with the `mhchem` extension render inline `$...$` math, display `$$...$$` math, and `\ce{...}` chemical equations into static HTML and CSS.
3. **Declarative STEM fenced code blocks:** When the renderer encounters a fenced code block with language `math-2d`, `math-3d`, `chem-2d`, `bio-diagram`, or `cs-graph`, it decodes the JSON payload using Effect `Schema` in `packages/domain/src/stem-blocks.ts` and mounts the matching lazy-loaded React component.

### Schema contract for the five STEM fenced blocks

`packages/domain/src/stem-blocks.ts` defines a discriminated union `StemBlockSpec` so both the admin editor and the student renderer validate every diagram payload at the boundary:

```ts
import { Schema } from "effect"

export const Math2DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-2d"),
	xDomain: Schema.Tuple([Schema.Number, Schema.Number]),
	yDomain: Schema.Tuple([Schema.Number, Schema.Number]),
	functions: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			expression: Schema.NonEmptyString,
			labelLatex: Schema.optional(Schema.String)
		})
	),
	vectors: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			tail: Schema.Tuple([Schema.Number, Schema.Number]),
			tip: Schema.Tuple([Schema.Number, Schema.Number]),
			labelLatex: Schema.optional(Schema.String)
		})
	)
})

export const Math3DVertex = Schema.Struct({
	id: Schema.NonEmptyString,
	position: Schema.Tuple([Schema.Number, Schema.Number, Schema.Number]),
	labelLatex: Schema.NonEmptyString
})

export const Math3DEdge = Schema.Struct({
	from: Schema.NonEmptyString,
	to: Schema.NonEmptyString,
	style: Schema.Literals(["solid", "dashed", "auto"])
})

export const Math3DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-3d"),
	preset: Schema.Literals([
		"pyramid_sabcd",
		"tetrahedron_sabc",
		"prism_abca1b1c1",
		"axes_oxyz",
		"custom"
	]),
	vertices: Schema.Array(Math3DVertex),
	edges: Schema.Array(Math3DEdge),
	cameraAzimuthDeg: Schema.Number,
	cameraElevationDeg: Schema.Number
})

export const Chem2DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("chem-2d"),
	smiles: Schema.NonEmptyString,
	caption: Schema.optional(Schema.String)
})

export const BioDiagramBlockSpec = Schema.Struct({
	_tag: Schema.Literal("bio-diagram"),
	diagramKind: Schema.Literals(["pedigree", "dna_strand", "punnett_square"]),
	nodes: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			generation: Schema.Int,
			sex: Schema.Literals(["male", "female"]),
			phenotype: Schema.Literals(["unaffected", "affected", "carrier"]),
			label: Schema.String
		})
	),
	sequenceTemplate: Schema.optional(Schema.String)
})

export const CsGraphBlockSpec = Schema.Struct({
	_tag: Schema.Literal("cs-graph"),
	directed: Schema.Boolean,
	nodes: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			label: Schema.NonEmptyString,
			x: Schema.Number,
			y: Schema.Number
		})
	),
	edges: Schema.Array(
		Schema.Struct({
			from: Schema.NonEmptyString,
			to: Schema.NonEmptyString,
			weight: Schema.optional(Schema.Number)
		})
	)
})

export const StemBlockSpec = Schema.Union([
	Math2DBlockSpec,
	Math3DBlockSpec,
	Chem2DBlockSpec,
	BioDiagramBlockSpec,
	CsGraphBlockSpec
])
export type StemBlockSpec = typeof StemBlockSpec.Type
```

### Rendering engine per block type

* **`math-2d`:** Lazy-loads `Mafs` and renders an SVG coordinate plane with function curves and Physics force or wave vectors.
* **`math-3d`:** Projects the 3D vertices and edges into a static 2D axonometric SVG in under 1 millisecond on initial render. Edges marked `"dashed"` or hidden behind front faces render with `stroke-dasharray="5,5"` to match Vietnamese examination drawing rules for `net dut`. Clicking **Xoay 3D** on a specific figure lazy-loads `@react-three/fiber` and mounts an interactive WebGL orbit canvas for that figure alone.
* **`chem-2d`:** Lazy-loads `smiles-drawer` and renders the SMILES string into an SVG molecular diagram.
* **`bio-diagram`:** Renders genetic pedigrees known as `so do pha he`, DNA or mRNA base-pairing strands, and Punnett squares directly into pure React SVG without external charting libraries.
* **`cs-graph` and code blocks:** Renders trees and weighted graphs into pure React SVG, while standard language fences such as `python`, `cpp`, `sql`, and `ts` highlight via `shiki`.

## Performance architecture for smooth 60 FPS editing

Rich-text editors with embedded math and diagrams lag when every keystroke re-serializes the full document or when a 40-question exam page mounts 40 editor instances simultaneously. Ahademy enforces four strict boundaries in `packages/ui` and `apps/web` to keep keystroke latency under 1 millisecond on the main thread:

1. **Single active `@mdxeditor/editor` instance on exam pages:**
   * In the Admin Exam Builder, a 40-question university mock exam renders 39 questions as lightweight read-only `<StemMarkdownRenderer>` cards.
   * Only the single currently selected question mounts `<MDXEditor>`. Clicking another question transfers the single active editor boundary to that question, keeping DOM node counts flat regardless of exam length.
2. **Uncontrolled ref-backed typing with zero parent state fanout:**
   * While the admin types prose inside `<MDXEditor>`, Lexical updates its internal DOM directly without calling React `setState` on the parent form on every character.
   * The parent form reads `editorRef.current.getMarkdown()` only on blur, tab switch, or save, or through a 250-millisecond debounced background sync for previewing.
3. **Leaf-local memoization on custom `CodeBlockEditorDescriptor` widgets:**
   * Every custom STEM block descriptor for `math-2d`, `math-3d`, `chem-2d`, `bio-diagram`, and `cs-graph` wraps its preview in `React.memo` keyed by the raw JSON string inside that code fence.
   * Editing text in a paragraph never re-decodes or re-renders unchanged diagrams elsewhere in the document.
   * Inside a `math-3d` or `math-2d` descriptor, picking a preset shape such as `pyramid_sabcd`, `tetrahedron_sabc`, `prism_abca1b1c1`, or `axes_oxyz` populates the JSON fields and updates only that descriptor's local SVG preview.
4. **Content-addressed LRU cache for KaTeX and SVG outputs:**
   * `packages/ui` maintains an in-memory LRU cache keyed by `language + ":" + codeText` that stores compiled KaTeX HTML, `smiles-drawer` SVG markup, and projected 2D axonometric SVG paths.
   * Re-mounting a question card during scrolling or switching between Rich Text and Diff Source modes in `@mdxeditor/editor` reads the cached SVG string in constant time.

## Admin authentication, moderation, and RPC contracts

### `better-auth` admin plugin and user banning

[`packages/auth/src/config.ts`](./packages/auth/src/config.ts) adds the `admin()` plugin from `better-auth/plugins/admin` alongside `emailHarmony()` from `better-auth-harmony`:

* User records carry `role` as `"admin" | "user"`, `banned` as `boolean`, `banReason` as `string | null`, and `banExpires` as `Date | null`.
* When an admin bans a user for misconduct, `better-auth` revokes all active sessions for that user and rejects future sign-in attempts.
* Every protected RPC mutation checks the caller's session via `AuthRpcMiddleware`. Admin-only RPCs additionally enforce `AdminRpcMiddleware`, which fails with `ForbiddenAdminError` if `user.role !== "admin"` or `UserBannedError` if `user.banned === true`.

### Admin RPC group in `@ahademy/domain`

`packages/domain/src/rpc/admin-rpcs.ts` defines `AdminRpcs`:

* `UpsertConceptPack`: Validates a full `ConceptPack` and all embedded STEM Markdown blocks, writes the immutable versioned JSON file to Cloudflare R2, and upserts the metadata row in PlanetScale.
* `UpsertMockExam`: Validates a university or high school `MockExam` blueprint and its three-part question list, writes the exam JSON file to Cloudflare R2, and upserts the exam metadata row in PlanetScale.
* `UpdateCommunityPost`: Allows an admin to edit a forum thread, reply, or community analogy, or toggle its visibility via `isHidden: boolean`.
* `BanUserAccount`: Marks the target user as banned with a required `banReason`, optional `banExpiresInSeconds`, and a `hideUserContributions: boolean` flag. When `hideUserContributions` is `true`, the server soft-hides all forum threads, replies, and community analogies authored by that user in one transaction.
* `UnbanUserAccount`: Clears the ban flags on the target user account.

## Error handling and testing contract

New domain errors in `packages/domain/src/errors.ts` extend `Schema.TaggedError`:

* `ForbiddenAdminError`: Returned when a non-admin user invokes an `AdminRpcs` endpoint.
* `UserBannedError`: Returned when a banned user attempts to create or edit content.
* `InvalidStemBlockError`: Returned when a fenced STEM code block for `math-2d`, `math-3d`, `chem-2d`, `bio-diagram`, or `cs-graph` fails `StemBlockSpec` schema decoding.

Automated tests verify every layer:

1. **Subject and STEM block schema tests in `packages/domain`:** Verify all seven `Subject` literals, valid decoding of all five `StemBlockSpec` variants, and `InvalidStemBlockError` rejection on malformed JSON fences.
2. **3D-to-2D axonometric projector and SVG tests in `packages/ui`:** Verify that `Math3DBlockSpec` presets such as `pyramid_sabcd` and `tetrahedron_sabc` project to deterministic 2D SVG paths with `stroke-dasharray` on dashed edges in under 1 millisecond, and verify `bio-diagram` and `cs-graph` SVG output.
3. **Admin auth and moderation RPC tests in `packages/auth` and `apps/server`:** Verify that `AdminRpcMiddleware` rejects non-admin and banned users, `UpsertConceptPack` and `UpsertMockExam` reject invalid STEM blocks before writing to storage, and `BanUserAccount` with `hideUserContributions: true` hides the user's posts while revoking their session.
