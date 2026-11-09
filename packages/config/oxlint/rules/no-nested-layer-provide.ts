import { isOxlintNode as isNode, type OxlintRule as Rule } from "#oxlint-types";

const isLayerProvide = (node: unknown) =>
  isNode(node) &&
  node.type === "CallExpression" &&
  isNode(node.callee) &&
  node.callee.type === "MemberExpression" &&
  isNode(node.callee.object) &&
  isNode(node.callee.property) &&
  node.callee.object.type === "Identifier" &&
  node.callee.object.name === "Layer" &&
  node.callee.property.type === "Identifier" &&
  node.callee.property.name === "provide";

const rule: Rule = {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Avoid nested Layer.provide calls; extract the inner layer or use Layer.provideMerge.",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (!isLayerProvide(node)) {
          return;
        }

        for (const argument of node.arguments) {
          if (isLayerProvide(argument)) {
            context.report({
              node: argument,
              message:
                "Avoid nested Layer.provide calls. Extract the inner layer or use Layer.provideMerge.",
            });
          }
        }
      },
    };
  },
};

export default rule;
