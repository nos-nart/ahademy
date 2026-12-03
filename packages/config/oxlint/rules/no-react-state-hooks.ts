import {
  isOxlintNode as isNode,
  type OxlintCallExpressionNode,
  type OxlintGenericNode,
  type OxlintIdentifierNode,
  type OxlintRule as Rule,
  type OxlintRuleContext,
} from "#oxlint-types";

interface Options {
  readonly ignoredPathMarkers?: ReadonlyArray<string>;
  readonly legacyMaxViolations?: Readonly<Record<string, number>>;
}

const bannedHooks = new Set(["useEffect", "useReducer", "useState"]);
const WRAPPED_EXPRESSION_TYPES = new Set([
  "ChainExpression",
  "ParenthesizedExpression",
  "TSAsExpression",
  "TSInstantiationExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
]);
const USE_ID_ATOM_FAMILY_MESSAGE =
  "Avoid Atom.family keyed by useId(), which leaks unbounded atoms across mounts; use component-scoped Atom.make via useMemo or an Effect Machine instead.";

const message = (hookName: string, ceiling?: number) =>
  ceiling !== undefined
    ? `${hookName} exceeds this file's legacy ceiling (${ceiling}). Use @typeonce/effect-machine or effect/reactivity atoms instead.`
    : `${hookName} is banned. Use @typeonce/effect-machine or effect/reactivity atoms instead.`;

const isIdentifierNode = (node: unknown): node is OxlintIdentifierNode =>
  isNode(node) && node.type === "Identifier" && typeof node["name"] === "string";

const unwrapExpression = (node: unknown): OxlintGenericNode | undefined => {
  let current: unknown = node;
  while (isNode(current) && WRAPPED_EXPRESSION_TYPES.has(current.type)) {
    current = current["expression"];
  }
  return isNode(current) ? current : undefined;
};

const isAtomFamilyFactoryCall = (
  node: unknown,
  atomNamespaceNames: ReadonlySet<string>,
  atomFamilyFunctionNames: ReadonlySet<string>,
): boolean => {
  const unwrapped = unwrapExpression(node);
  if (unwrapped === undefined || unwrapped.type !== "CallExpression") {
    return false;
  }
  const callee = unwrapExpression(unwrapped["callee"]);
  if (callee === undefined) {
    return false;
  }
  if (callee.type === "Identifier" && typeof callee["name"] === "string") {
    return atomFamilyFunctionNames.has(callee["name"]);
  }
  if (callee.type === "MemberExpression" && callee["computed"] !== true) {
    const objectNode = unwrapExpression(callee["object"]);
    const propNode = callee["property"];
    return (
      objectNode !== undefined &&
      objectNode.type === "Identifier" &&
      typeof objectNode["name"] === "string" &&
      atomNamespaceNames.has(objectNode["name"]) &&
      isNode(propNode) &&
      propNode.type === "Identifier" &&
      propNode["name"] === "family"
    );
  }
  return false;
};

const isReactUseIdCall = (
  node: unknown,
  useIdLocalNames: ReadonlySet<string>,
  reactNamespaceNames: ReadonlySet<string>,
): boolean => {
  const unwrapped = unwrapExpression(node);
  if (unwrapped === undefined || unwrapped.type !== "CallExpression") {
    return false;
  }
  const callee = unwrapExpression(unwrapped["callee"]);
  if (callee === undefined) {
    return false;
  }
  if (callee.type === "Identifier" && typeof callee["name"] === "string") {
    return useIdLocalNames.has(callee["name"]);
  }
  if (callee.type === "MemberExpression" && callee["computed"] !== true) {
    const objectNode = unwrapExpression(callee["object"]);
    const propNode = callee["property"];
    return (
      objectNode !== undefined &&
      objectNode.type === "Identifier" &&
      typeof objectNode["name"] === "string" &&
      reactNamespaceNames.has(objectNode["name"]) &&
      isNode(propNode) &&
      propNode.type === "Identifier" &&
      propNode["name"] === "useId"
    );
  }
  return false;
};

const resolveIdentifierInitializer = (
  context: OxlintRuleContext,
  node: OxlintIdentifierNode,
  fallbackInits: ReadonlyMap<string, unknown>,
): unknown => {
  let scope: ReturnType<typeof context.sourceCode.getScope> | null =
    context.sourceCode.getScope(node);

  while (scope !== null) {
    const variable = scope.set.get(node.name);
    if (variable !== undefined) {
      for (const def of variable.defs) {
        if (
          def.type === "Variable" &&
          isNode(def.node) &&
          def.node.type === "VariableDeclarator"
        ) {
          return def.node["init"];
        }
      }
      return undefined;
    }
    scope = scope.upper;
  }

  return fallbackInits.get(node.name);
};

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Avoid React state and effect hooks and Atom.family keyed by useId(); model component behavior with @typeonce/effect-machine or component-scoped effect/reactivity atoms.",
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
    const isIgnoredForHookCheck = ignoredPathMarkers.some((marker) => filename.includes(marker));

    const matchedCeilingEntry = Object.entries(legacyMaxViolations).find(([suffix]) =>
      filename.endsWith(suffix),
    );
    const legacyCeiling = matchedCeilingEntry?.[1];
    let hookViolationCount = 0;

    const bannedImportedNames = new Set<string>();
    const useIdLocalNames = new Set<string>(["useId"]);
    const reactNamespaceNames = new Set<string>(["React"]);
    const atomNamespaceNames = new Set<string>(["Atom"]);
    const atomFamilyFunctionNames = new Set<string>();
    const importedAtomFamilyNames = new Set<string>();
    const fallbackVariableInits = new Map<string, unknown>();
    const deferredAtomFamilyCallNodes: Array<OxlintCallExpressionNode> = [];
    const reportedUseIdFamilyNodes = new Set<OxlintCallExpressionNode>();

    const reportHookIfExceeded = (node: unknown, hookName: string) => {
      if (isIgnoredForHookCheck) {
        return;
      }
      hookViolationCount += 1;
      if (legacyCeiling !== undefined && hookViolationCount <= legacyCeiling) {
        return;
      }
      context.report({
        node,
        message: message(hookName, legacyCeiling),
      });
    };

    const isAtomFamilyInstanceCallee = (callee: unknown, visited: Set<string>): boolean => {
      const unwrapped = unwrapExpression(callee);
      if (unwrapped === undefined) {
        return false;
      }
      if (isAtomFamilyFactoryCall(unwrapped, atomNamespaceNames, atomFamilyFunctionNames)) {
        return true;
      }
      if (!isIdentifierNode(unwrapped)) {
        return false;
      }
      const calleeName = unwrapped.name;
      if (importedAtomFamilyNames.has(calleeName)) {
        return true;
      }
      if (visited.has(calleeName)) {
        return false;
      }
      visited.add(calleeName);
      const init = resolveIdentifierInitializer(context, unwrapped, fallbackVariableInits);
      if (init === undefined) {
        return false;
      }
      return (
        isAtomFamilyFactoryCall(init, atomNamespaceNames, atomFamilyFunctionNames) ||
        isAtomFamilyInstanceCallee(init, visited)
      );
    };

    const expressionUsesReactUseId = (node: unknown, visited: Set<string>): boolean => {
      const unwrapped = unwrapExpression(node);
      if (unwrapped === undefined) {
        return false;
      }
      if (isReactUseIdCall(unwrapped, useIdLocalNames, reactNamespaceNames)) {
        return true;
      }
      if (isIdentifierNode(unwrapped)) {
        const name = unwrapped.name;
        if (visited.has(name)) {
          return false;
        }
        visited.add(name);
        const init = resolveIdentifierInitializer(context, unwrapped, fallbackVariableInits);
        return init !== undefined && expressionUsesReactUseId(init, visited);
      }
      if (unwrapped.type === "TemplateLiteral" && Array.isArray(unwrapped["expressions"])) {
        return unwrapped["expressions"].some((expr) => expressionUsesReactUseId(expr, visited));
      }
      if (unwrapped.type === "BinaryExpression" || unwrapped.type === "LogicalExpression") {
        return (
          expressionUsesReactUseId(unwrapped["left"], visited) ||
          expressionUsesReactUseId(unwrapped["right"], visited)
        );
      }
      if (unwrapped.type === "ConditionalExpression") {
        return (
          expressionUsesReactUseId(unwrapped["consequent"], visited) ||
          expressionUsesReactUseId(unwrapped["alternate"], visited)
        );
      }
      if (unwrapped.type === "CallExpression" && Array.isArray(unwrapped["arguments"])) {
        return unwrapped["arguments"].some((arg) => expressionUsesReactUseId(arg, visited));
      }
      if (unwrapped.type === "ArrayExpression" && Array.isArray(unwrapped["elements"])) {
        return unwrapped["elements"].some((el) => expressionUsesReactUseId(el, visited));
      }
      if (unwrapped.type === "ObjectExpression" && Array.isArray(unwrapped["properties"])) {
        return unwrapped["properties"].some((prop) => {
          if (!isNode(prop)) {
            return false;
          }
          if (prop.type === "Property") {
            return expressionUsesReactUseId(prop["value"], visited);
          }
          if (prop.type === "SpreadElement") {
            return expressionUsesReactUseId(prop["argument"], visited);
          }
          return false;
        });
      }
      return false;
    };

    const checkAtomFamilyUseIdCall = (node: OxlintCallExpressionNode): boolean => {
      if (reportedUseIdFamilyNodes.has(node)) {
        return true;
      }
      if (
        isAtomFamilyInstanceCallee(node.callee, new Set()) &&
        node.arguments.some((arg) => expressionUsesReactUseId(arg, new Set()))
      ) {
        reportedUseIdFamilyNodes.add(node);
        context.report({
          node,
          message: USE_ID_ATOM_FAMILY_MESSAGE,
        });
        return true;
      }
      return false;
    };

    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        if (typeof source !== "string") {
          return;
        }

        if (source === "react") {
          for (const specifier of node.specifiers) {
            if (
              specifier.type === "ImportDefaultSpecifier" ||
              specifier.type === "ImportNamespaceSpecifier"
            ) {
              if (typeof specifier.local.name === "string") {
                reactNamespaceNames.add(specifier.local.name);
              }
              continue;
            }
            if (specifier.type !== "ImportSpecifier" || specifier.imported.type !== "Identifier") {
              continue;
            }
            const importedName = specifier.imported.name;
            const localName = specifier.local.name;
            if (importedName === undefined || localName === undefined) {
              continue;
            }
            if (bannedHooks.has(importedName)) {
              bannedImportedNames.add(localName);
            }
            if (importedName === "useId") {
              useIdLocalNames.add(localName);
            }
          }
          return;
        }

        if (source === "effect/reactivity" || source === "effect/reactivity/Atom") {
          for (const specifier of node.specifiers) {
            if (
              specifier.type === "ImportNamespaceSpecifier" ||
              specifier.type === "ImportDefaultSpecifier"
            ) {
              if (source === "effect/reactivity/Atom" && typeof specifier.local.name === "string") {
                atomNamespaceNames.add(specifier.local.name);
              }
              continue;
            }
            if (specifier.type === "ImportSpecifier" && specifier.imported.type === "Identifier") {
              if (specifier.imported.name === "Atom") {
                atomNamespaceNames.add(specifier.local.name);
              }
              if (source === "effect/reactivity/Atom" && specifier.imported.name === "family") {
                atomFamilyFunctionNames.add(specifier.local.name);
              }
            }
          }
          return;
        }

        for (const specifier of node.specifiers) {
          if (
            specifier.type === "ImportSpecifier" &&
            specifier.imported.type === "Identifier" &&
            specifier.imported.name.endsWith("AtomFamily")
          ) {
            importedAtomFamilyNames.add(specifier.local.name);
          }
        }
      },
      VariableDeclarator(node) {
        if (node.id.type === "Identifier" && typeof node.id["name"] === "string") {
          fallbackVariableInits.set(node.id["name"], node.init);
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

        if (!checkAtomFamilyUseIdCall(node)) {
          deferredAtomFamilyCallNodes.push(node);
        }
      },
      "Program:exit"(node) {
        for (const candidateNode of deferredAtomFamilyCallNodes) {
          checkAtomFamilyUseIdCall(candidateNode);
        }
        if (
          !isIgnoredForHookCheck &&
          legacyCeiling !== undefined &&
          hookViolationCount < legacyCeiling
        ) {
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
