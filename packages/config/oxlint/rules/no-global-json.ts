import {
  isOxlintNode as isNode,
  type OxlintGenericNode as Node,
  type OxlintRule as Rule,
} from "#oxlint-types";

const message = "Do not use the global JSON API. Use Effect Schema encode/decode APIs instead.";

const _nodeField = ({ field, node }: { field: string; node: Node }) => node[field];

const _isIdentifier = ({ name, node }: { name: string; node: unknown }) =>
  isNode(node) && node.type === "Identifier" && _nodeField({ field: "name", node }) === name;

const _isGlobalJson = (node: unknown): boolean => {
  if (_isIdentifier({ name: "JSON", node })) {
    return true;
  }

  if (!isNode(node) || node.type !== "MemberExpression") {
    return false;
  }

  return (
    _isIdentifier({
      name: "globalThis",
      node: _nodeField({ field: "object", node }),
    }) &&
    _isIdentifier({
      name: "JSON",
      node: _nodeField({ field: "property", node }),
    })
  );
};

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description: "Avoid global JSON APIs; encode and decode JSON with Effect Schema.",
    },
  },
  create(context) {
    return {
      MemberExpression(node) {
        if (!_isGlobalJson(node.object)) {
          return;
        }

        context.report({
          node,
          message,
        });
      },
    };
  },
};

export default rule;
