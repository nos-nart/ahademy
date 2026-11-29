import { isOxlintNode as isNode, type OxlintRule as Rule } from "#oxlint-types";

interface Options {
  readonly allowedFiles?: ReadonlyArray<string>;
}

const bannedBrowserStorageNames = new Set(["indexedDB", "localStorage", "sessionStorage"]);

const getStorageIdentifierName = (node: unknown) =>
  isNode(node) &&
  node.type === "Identifier" &&
  typeof node.name === "string" &&
  bannedBrowserStorageNames.has(node.name)
    ? node.name
    : undefined;

const isIdbKeyvalSource = (source: unknown): boolean =>
  typeof source === "string" && (source === "idb-keyval" || source.startsWith("idb-keyval/"));

const messageFor = ({ name }: { name: string }) =>
  `Do not use ${name} directly. Route app storage through StorageService (apps/web/src/shared/storage-service-live.ts) or BYOK storage through apps/web/src/shared/byok-storage.ts instead.`;

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description: "Disallow direct browser storage APIs in favor of Effect storage modules.",
    },
    schema: [
      {
        type: "object",
        properties: {
          allowedFiles: {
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
    const allowedFiles = options.allowedFiles ?? [];

    if (allowedFiles.some((allowed) => filename.endsWith(allowed))) {
      return {};
    }

    return {
      ImportDeclaration(node) {
        if (isIdbKeyvalSource(node.source.value)) {
          context.report({
            node,
            message: messageFor({ name: "idb-keyval" }),
          });
        }
      },
      ExportNamedDeclaration(node) {
        if (isIdbKeyvalSource(node.source?.value)) {
          context.report({
            node,
            message: messageFor({ name: "idb-keyval" }),
          });
        }
      },
      ExportAllDeclaration(node) {
        if (isIdbKeyvalSource(node.source.value)) {
          context.report({
            node,
            message: messageFor({ name: "idb-keyval" }),
          });
        }
      },
      Identifier(node) {
        const storageName = getStorageIdentifierName(node);

        if (storageName === undefined) {
          return;
        }

        const parent = isNode(node.parent) ? node.parent : undefined;

        if (
          (parent?.type === "Property" &&
            parent.key === node &&
            (!isNode(parent.parent) || parent.parent.type !== "ObjectPattern") &&
            parent.value !== node) ||
          (parent?.type === "MemberExpression" &&
            parent.property === node &&
            parent.computed !== true) ||
          (parent?.type === "ImportSpecifier" &&
            parent.imported === node &&
            parent.local !== node) ||
          (parent?.type === "MemberExpression" && parent.object === node)
        ) {
          return;
        }

        context.report({
          node,
          message: messageFor({ name: storageName }),
        });
      },
      MemberExpression(node) {
        const storageName =
          node.object.type === "Identifier" ? getStorageIdentifierName(node.object) : undefined;

        if (storageName !== undefined) {
          context.report({
            node,
            message: messageFor({ name: storageName }),
          });
          return;
        }

        if (
          node.object.type === "Identifier" &&
          (node.object.name === "globalThis" || node.object.name === "window")
        ) {
          const propertyName =
            node.property.type === "Identifier"
              ? node.property.name
              : node.property.type === "Literal" && typeof node.property.value === "string"
                ? node.property.value
                : undefined;

          if (!bannedBrowserStorageNames.has(propertyName ?? "")) {
            return;
          }

          context.report({
            node,
            message: messageFor({
              name: propertyName ?? "",
            }),
          });
        }
      },
    };
  },
};

export default rule;
