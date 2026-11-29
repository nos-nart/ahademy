import { isOxlintNode as isNode, type OxlintRule as Rule } from "#oxlint-types";

const catchMethods = new Set(["catch", "catchTag", "catchTags", "catchReason", "catchReasons"]);

const message =
  "Do not silently swallow Effect errors with Effect.void or Effect.unit. Recover meaningfully, transform the error, or let it propagate.";

const ignoreMessage =
  "Do not use Effect.ignore outside acquireRelease, ensuring, or addFinalizer cleanup hooks. Handle or propagate errors explicitly with Effect.result or Effect.match.";

const fileReaderMessage =
  "Do not construct new FileReader() directly. Use readFileDataUrlEffect / readFileTextEffect / readFileBytesEffect from apps/web/src/shared/file-import.ts.";

const ALLOWED_IGNORE_FINALIZER_CALLS = new Set([
  "acquireRelease",
  "ensuring",
  "addFinalizer",
]);

const isInsideAllowedFinalizer = (node: unknown): boolean => {
  let prev = isNode(node) ? node : undefined;
  let cursor = prev?.parent;
  while (isNode(cursor)) {
    if (cursor.type === "CallExpression") {
      const callee = cursor["callee"];
      let calleeName: string | undefined;
      if (isNode(callee)) {
        if (callee.type === "Identifier" && typeof callee["name"] === "string") {
          calleeName = callee["name"];
        } else if (
          callee.type === "MemberExpression" &&
          isNode(callee["property"]) &&
          callee["property"].type === "Identifier" &&
          typeof callee["property"]["name"] === "string"
        ) {
          calleeName = callee["property"]["name"];
        }
      }
      if (calleeName !== undefined && ALLOWED_IGNORE_FINALIZER_CALLS.has(calleeName)) {
        const args = Array.isArray(cursor["arguments"]) ? cursor["arguments"] : [];
        if (calleeName === "addFinalizer" && args[0] === prev) {
          return true;
        }
        if (calleeName === "acquireRelease" && args[1] === prev) {
          return true;
        }
        if (
          calleeName === "ensuring" &&
          (args.length <= 1 ? args[0] === prev : args[1] === prev)
        ) {
          return true;
        }
      }
    }
    prev = cursor;
    cursor = cursor.parent;
  }
  return false;
};

const isTestFilename = (filename: string): boolean =>
  filename.includes("/test/") ||
  filename.endsWith(".test.ts") ||
  filename.endsWith(".test.tsx");

const nodeArray = ({ value }: { value: unknown }) =>
  Array.isArray(value) ? value.filter(isNode) : [];

const nodeName = ({ value }: { value: unknown }) =>
  isNode(value) && typeof value.name === "string" ? value.name : undefined;

const voidOrUnitMethods = new Set(["void", "unit"]);

const isEffectMember = ({ names, node }: { names: Set<string>; node: unknown }) =>
  isNode(node) &&
  node.type === "MemberExpression" &&
  isNode(node.object) &&
  isNode(node.property) &&
  node.object.type === "Identifier" &&
  nodeName({ value: node.object }) === "Effect" &&
  node.property.type === "Identifier" &&
  names.has(nodeName({ value: node.property }) ?? "");

const isEffectVoidOrUnit = ({ node }: { node: unknown }) =>
  isEffectMember({ names: voidOrUnitMethods, node });

const returnsOnlyVoid = ({ node }: { node: unknown }) => {
  if (
    !isNode(node) ||
    (node.type !== "ArrowFunctionExpression" && node.type !== "FunctionExpression")
  ) {
    return false;
  }

  if (isEffectVoidOrUnit({ node: node.body })) {
    return true;
  }

  if (!isNode(node.body) || node.body.type !== "BlockStatement") {
    return false;
  }

  const statements = nodeArray({ value: node.body.body });

  if (statements.length !== 1) {
    return false;
  }

  const statement = statements[0];

  return statement?.type === "ReturnStatement" && isEffectVoidOrUnit({ node: statement.argument });
};

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description: "Do not silently swallow Effect errors; recover, transform, or propagate them.",
    },
  },
  create(context) {
    const filename = (context.filename ?? "").replaceAll("\\", "/");
    const isTestFile = isTestFilename(filename);
    const isFileImportHelper = filename.endsWith("/apps/web/src/shared/file-import.ts");

    return {
      NewExpression(node) {
        if (isTestFile || isFileImportHelper) {
          return;
        }
        const isGlobalFileReaderMember =
          node.callee.type === "MemberExpression" &&
          node.callee.object.type === "Identifier" &&
          (node.callee.object.name === "window" || node.callee.object.name === "globalThis") &&
          ((node.callee.property.type === "Identifier" &&
            node.callee.property.name === "FileReader") ||
            (node.callee.property.type === "Literal" &&
              node.callee.property.value === "FileReader"));
        if (
          (node.callee.type === "Identifier" && node.callee.name === "FileReader") ||
          isGlobalFileReaderMember
        ) {
          context.report({
            node,
            message: fileReaderMessage,
          });
        }
      },
      MemberExpression(node) {
        if (isTestFile) {
          return;
        }
        if (
          node.computed !== true &&
          node.object.type === "Identifier" &&
          node.object.name === "Effect" &&
          node.property.type === "Identifier" &&
          node.property.name === "ignore" &&
          !isInsideAllowedFinalizer(node)
        ) {
          context.report({
            node,
            message: ignoreMessage,
          });
        }
      },
      CallExpression(node) {
        if (
          !isEffectMember({
            names: catchMethods,
            node: node.callee,
          })
        ) {
          return;
        }

        for (const argument of nodeArray({ value: node.arguments })) {
          if (returnsOnlyVoid({ node: argument })) {
            context.report({
              node,
              message,
            });
          }

          if (!isNode(argument) || argument.type !== "ObjectExpression") {
            continue;
          }

          for (const property of nodeArray({ value: argument.properties })) {
            if (property.type === "Property" && returnsOnlyVoid({ node: property.value })) {
              context.report({
                node,
                message,
              });
            }
          }
        }
      },
    };
  },
};

export default rule;
