import type { OxlintRule as Rule } from "../types";

type VisitorObject = ReturnType<NonNullable<Rule["create"]>>;
type ImportDeclarationNode = Parameters<NonNullable<VisitorObject["ImportDeclaration"]>>[0];
type ExportAllDeclarationNode = Parameters<NonNullable<VisitorObject["ExportAllDeclaration"]>>[0];
type ExportNamedDeclarationNode = Parameters<
  NonNullable<VisitorObject["ExportNamedDeclaration"]>
>[0];

interface Options {
  readonly allowedPathMarkers?: ReadonlyArray<string>;
}

const DEFAULT_ALLOWED_PATH_MARKERS: ReadonlyArray<string> = [
  "/packages/ui/src/stem/",
  "/packages/ui/test/",
  "/apps/web/test/",
];

const MESSAGE =
  "Do not statically import @ahademy/ui/editor or @codemirror/* outside packages/ui/src/stem/; load the STEM editor lazily via LazyStemMarkdownEditor or dynamic import('@ahademy/ui/editor') so CodeMirror stays off the initial bundle.";

const RELATIVE_EDITOR_MODULE_PATTERN =
  /^\.{1,2}\/.*(?:\/|^)(?:StemMarkdownEditor|stem-live-preview|editor)(?:\.(?:ts|tsx|js|jsx))?$/;

const isEditorModuleSource = (source: unknown): boolean =>
  typeof source === "string" &&
  (source === "@ahademy/ui/editor" ||
    source === "@codemirror/state" ||
    source.startsWith("@codemirror/") ||
    source.startsWith("@lezer/") ||
    RELATIVE_EDITOR_MODULE_PATTERN.test(source));

const isTypeOnlyImport = (node: ImportDeclarationNode): boolean =>
  (node as { readonly importKind?: string }).importKind === "type";

const isTypeOnlyExport = (node: ExportNamedDeclarationNode): boolean =>
  (node as { readonly exportKind?: string }).exportKind === "type";

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Keep CodeMirror and @ahademy/ui/editor off static application imports so initial routes stay fast.",
    },
    schema: [
      {
        type: "object",
        properties: {
          allowedPathMarkers: {
            type: "array",
            items: { type: "string" },
          },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const filename = (context.filename ?? "").replaceAll("\\", "/");
    const rawOptions = context.options[0];
    const options: Options =
      typeof rawOptions === "object" && rawOptions !== null ? (rawOptions as Options) : {};
    const allowedPathMarkers = options.allowedPathMarkers ?? DEFAULT_ALLOWED_PATH_MARKERS;

    if (
      allowedPathMarkers.some((marker) => filename.includes(marker)) ||
      filename.endsWith("/packages/ui/src/editor.ts")
    ) {
      return {};
    }

    return {
      ImportDeclaration(node) {
        if (!isTypeOnlyImport(node) && isEditorModuleSource(node.source.value)) {
          context.report({ node, message: MESSAGE });
        }
      },
      ExportNamedDeclaration(node) {
        if (!isTypeOnlyExport(node) && isEditorModuleSource(node.source?.value)) {
          context.report({ node, message: MESSAGE });
        }
      },
      ExportAllDeclaration(node: ExportAllDeclarationNode) {
        if (isEditorModuleSource(node.source.value)) {
          context.report({ node, message: MESSAGE });
        }
      },
    };
  },
};

export default rule;
