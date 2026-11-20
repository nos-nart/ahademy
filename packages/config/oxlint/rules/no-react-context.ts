import type { OxlintRule as Rule } from "#oxlint-types";

interface Options {
  readonly applicationPathMarkers?: ReadonlyArray<string>;
  readonly allowedFiles?: ReadonlyArray<string>;
}

const MESSAGE =
  "Do not create React context in apps/web/src. Model shared client state with @typeonce/effect-machine and AtomMachine.bind(Atom.runtime(AppLayer)) instead.";

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Disallow React createContext in application code in favor of @typeonce/effect-machine and effect/reactivity atoms.",
    },
    schema: [
      {
        type: "object",
        properties: {
          applicationPathMarkers: {
            type: "array",
            items: { type: "string" },
          },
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
    const applicationPathMarkers = options.applicationPathMarkers ?? ["/apps/web/src/"];
    const allowedFiles = options.allowedFiles ?? [];

    if (!applicationPathMarkers.some((marker) => filename.includes(marker))) {
      return {};
    }

    if (allowedFiles.some((allowed) => filename.endsWith(allowed))) {
      return {};
    }

    const importedCreateContextNames = new Set<string>();

    return {
      ImportDeclaration(node) {
        if (node.source.value !== "react") {
          return;
        }
        for (const specifier of node.specifiers) {
          if (specifier.type !== "ImportSpecifier" || specifier.imported.type !== "Identifier") {
            continue;
          }
          if (specifier.imported.name === "createContext") {
            importedCreateContextNames.add(specifier.local.name);
          }
        }
      },
      CallExpression(node) {
        const callee = node.callee;
        if (
          callee.type === "Identifier" &&
          (callee.name === "createContext" || importedCreateContextNames.has(callee.name))
        ) {
          context.report({
            node: callee,
            message: MESSAGE,
          });
          return;
        }
        if (
          callee.type === "MemberExpression" &&
          callee.property.type === "Identifier" &&
          callee.property.name === "createContext"
        ) {
          context.report({
            node: callee,
            message: MESSAGE,
          });
        }
      },
    };
  },
};

export default rule;
