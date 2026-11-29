import type { OxlintRule as Rule } from "../types";

type VisitorObject = ReturnType<NonNullable<Rule["create"]>>;
type CallExpressionNode = Parameters<NonNullable<VisitorObject["CallExpression"]>>[0];

const normalizePath = (filename: string): string => filename.replaceAll("\\", "/");

const MESSAGE =
  "Use MachineAtoms.make from apps/web/src/shared/atom-runtime instead of unbound AtomMachine.make so Effect machines run against AppLayer instead of failing silently with missing services.";

const isUnboundAtomMachineMake = (node: CallExpressionNode): boolean => {
  const { callee } = node;
  return (
    callee.type === "MemberExpression" &&
    !callee.computed &&
    callee.object.type === "Identifier" &&
    callee.object.name === "AtomMachine" &&
    callee.property.type === "Identifier" &&
    callee.property.name === "make"
  );
};

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Require Effect machines in apps/web/src to use MachineAtoms.make bound to AppLayer instead of unbound AtomMachine.make.",
    },
    schema: [],
  },
  create(context) {
    const filename = normalizePath(context.filename ?? "");
    if (
      !filename.includes("/apps/web/src/") ||
      filename.endsWith("apps/web/src/shared/atom-runtime.ts")
    ) {
      return {};
    }

    return {
      CallExpression(node) {
        if (isUnboundAtomMachineMake(node)) {
          context.report({
            node,
            message: MESSAGE,
          });
        }
      },
    };
  },
};

export default rule;
