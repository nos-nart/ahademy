import type { OxlintRule as Rule } from "#oxlint-types";

interface Options {
  readonly ignoredPathMarkers?: ReadonlyArray<string>;
  readonly legacyMaxViolations?: Readonly<Record<string, number>>;
}

const bannedHooks = new Set(["useEffect", "useReducer", "useState"]);

const message = (hookName: string, ceiling?: number) =>
  ceiling !== undefined
    ? `${hookName} exceeds this file's legacy ceiling (${ceiling}). Use @typeonce/effect-machine or effect/reactivity atoms instead.`
    : `${hookName} is banned. Use @typeonce/effect-machine or effect/reactivity atoms instead.`;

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
          legacyMaxViolations: {
            type: "object",
            additionalProperties: { type: "number" },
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
    const legacyMaxViolations = options.legacyMaxViolations ?? {};

    if (ignoredPathMarkers.some((marker) => filename.includes(marker))) {
      return {};
    }

    const matchedCeilingEntry = Object.entries(legacyMaxViolations).find(([suffix]) =>
      filename.endsWith(suffix),
    );
    const legacyCeiling = matchedCeilingEntry?.[1];
    let hookViolationCount = 0;

    const bannedImportedNames = new Set<string>();

    const reportHookIfExceeded = (node: unknown, hookName: string) => {
      hookViolationCount += 1;
      if (legacyCeiling !== undefined && hookViolationCount <= legacyCeiling) {
        return;
      }
      context.report({
        node,
        message: message(hookName, legacyCeiling),
      });
    };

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
          reportHookIfExceeded(callee, callee.name);
        } else if (
          callee.type === "MemberExpression" &&
          callee.property.type === "Identifier" &&
          bannedHooks.has(callee.property.name)
        ) {
          reportHookIfExceeded(callee, callee.property.name);
        }
      },
      "Program:exit"(node) {
        if (legacyCeiling !== undefined && hookViolationCount < legacyCeiling) {
          context.report({
            node,
            message: `${matchedCeilingEntry?.[0] ?? filename} has ${hookViolationCount} hook violations, below legacy ceiling ${legacyCeiling}; tighten legacyMaxViolations.`,
          });
        }
      },
    };
  },
};

export default rule;
