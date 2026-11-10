import type { OxlintRule as Rule } from "#oxlint-types";

interface Options {
  readonly ignoredPathMarkers?: ReadonlyArray<string>;
  readonly legacyAllowedFiles?: ReadonlyArray<string>;
}

const bannedHooks = new Set(["useEffect", "useReducer", "useState"]);

const message = (hookName: string) =>
  `${hookName} is banned. Use @typeonce/effect-machine or effect/reactivity atoms instead.`;

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Avoid React state and effect hooks; model component behavior with @typeonce/effect-machine or effect/reactivity atoms.",
    },
    schema: [
      {
        type: "object",
        properties: {
          ignoredPathMarkers: {
            type: "array",
            items: { type: "string" },
          },
          legacyAllowedFiles: {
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
    const options = (context.options[0] ?? {}) as Options;
    const ignoredPathMarkers = options.ignoredPathMarkers ?? [];
    const legacyAllowedFiles = options.legacyAllowedFiles ?? [];

    if (
      ignoredPathMarkers.some((marker) => filename.includes(marker)) ||
      legacyAllowedFiles.some((allowed) => filename.endsWith(allowed))
    ) {
      return {};
    }

    const bannedImportedNames = new Set<string>();

    return {
      ImportDeclaration(node) {
        if (node.source.value !== "react") return;

        for (const specifier of node.specifiers) {
          if (specifier.type !== "ImportSpecifier" || specifier.imported.type !== "Identifier") {
            continue;
          }

          const importedName = specifier.imported.name;
          const localName = specifier.local.name;

          if (
            importedName !== undefined &&
            localName !== undefined &&
            bannedHooks.has(importedName)
          ) {
            bannedImportedNames.add(localName);
          }
        }
      },
      CallExpression(node) {
        const callee = node.callee;

        if (
          callee.type === "Identifier" &&
          (bannedImportedNames.has(callee.name) || bannedHooks.has(callee.name))
        ) {
          context.report({
            node: callee,
            message: message(callee.name),
          });
        } else if (
          callee.type === "MemberExpression" &&
          callee.property.type === "Identifier" &&
          bannedHooks.has(callee.property.name)
        ) {
          context.report({
            node: callee,
            message: message(callee.property.name),
          });
        }
      },
    };
  },
};

export default rule;
