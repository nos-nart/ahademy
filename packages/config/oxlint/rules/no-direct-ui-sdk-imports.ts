import type { OxlintRule as Rule } from "../types";

type VisitorObject = ReturnType<NonNullable<Rule["create"]>>;
type ImportDeclarationNode = Parameters<NonNullable<VisitorObject["ImportDeclaration"]>>[0];
type ExportAllDeclarationNode = Parameters<NonNullable<VisitorObject["ExportAllDeclaration"]>>[0];
type ExportNamedDeclarationNode = Parameters<
  NonNullable<VisitorObject["ExportNamedDeclaration"]>
>[0];
type ModuleDeclarationNode =
  | ExportAllDeclarationNode
  | ExportNamedDeclarationNode
  | ImportDeclarationNode;

interface Options {
  readonly allowedPathMarkers?: ReadonlyArray<string>;
}

const DEFAULT_ALLOWED_PATH_MARKERS: ReadonlyArray<string> = [
  "/packages/ui/src/components/",
  "/packages/ui/src/lib/editor-search.ts",
  "/packages/ui/test/",
];

const MESSAGE =
  "Import @ui-sdk/core only inside packages/ui/src/components/ using useUiSdkPrimitive / useUiSdkPart from ./ui-sdk-primitive; consume wrapped components from @ahademy/ui instead.";

const isUiSdkCoreSource = (source: unknown): boolean =>
  typeof source === "string" && (source === "@ui-sdk/core" || source.startsWith("@ui-sdk/core/"));

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Isolate @ui-sdk/core imports inside packages/ui/src/components/ behind the useUiSdkPrimitive React adapter.",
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

    if (allowedPathMarkers.some((marker) => filename.includes(marker))) {
      return {};
    }

    const checkSource = (node: ModuleDeclarationNode, source: unknown): void => {
      if (isUiSdkCoreSource(source)) {
        context.report({
          node,
          message: MESSAGE,
        });
      }
    };

    return {
      ImportDeclaration(node) {
        checkSource(node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        checkSource(node, node.source?.value);
      },
      ExportAllDeclaration(node) {
        checkSource(node, node.source.value);
      },
    };
  },
};

export default rule;
