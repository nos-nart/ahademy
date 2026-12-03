export interface OxlintBaseNode {
  readonly [key: string]: unknown;
  readonly parent?: OxlintAstNode | null | undefined;
}

export interface OxlintGenericNode {
  readonly [key: string]: unknown;
  readonly type: string;
}

export const isOxlintNode = (value: unknown): value is OxlintGenericNode =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  typeof value.type === "string";

export interface OxlintIdentifierNode extends OxlintBaseNode {
  readonly type: "Identifier";
  readonly name: string;
}

export interface OxlintPrivateIdentifierNode extends OxlintBaseNode {
  readonly type: "PrivateIdentifier";
  readonly name: string;
}

export interface OxlintLiteralNode extends OxlintBaseNode {
  readonly type: "Literal";
  readonly value: string | number | boolean | bigint | RegExp | null;
}

export interface OxlintThisExpressionNode extends OxlintBaseNode {
  readonly type: "ThisExpression";
}

export interface OxlintSpreadElementNode extends OxlintBaseNode {
  readonly type: "SpreadElement";
  readonly argument: OxlintExpressionNode;
}

export interface OxlintMemberExpressionNode extends OxlintBaseNode {
  readonly type: "MemberExpression";
  readonly object: OxlintExpressionNode;
  readonly property:
    | OxlintIdentifierNode
    | OxlintPrivateIdentifierNode
    | OxlintLiteralNode
    | OxlintExpressionNode;
  readonly computed?: boolean | undefined;
}

export interface OxlintCallExpressionNode extends OxlintBaseNode {
  readonly type: "CallExpression";
  readonly callee: OxlintExpressionNode;
  readonly arguments: ReadonlyArray<OxlintCallArgumentNode>;
}

export interface OxlintNewExpressionNode extends OxlintBaseNode {
  readonly type: "NewExpression";
  readonly callee: OxlintExpressionNode;
  readonly arguments: ReadonlyArray<OxlintCallArgumentNode>;
}

export interface OxlintBinaryExpressionNode extends OxlintBaseNode {
  readonly type: "BinaryExpression";
  readonly operator: string;
  readonly left: OxlintExpressionNode;
  readonly right: OxlintExpressionNode;
}

export interface OxlintConditionalExpressionNode extends OxlintBaseNode {
  readonly type: "ConditionalExpression";
  readonly test: OxlintExpressionNode;
  readonly consequent: OxlintExpressionNode;
  readonly alternate: OxlintExpressionNode;
}

export interface OxlintTaggedTemplateExpressionNode extends OxlintBaseNode {
  readonly type: "TaggedTemplateExpression";
  readonly tag: OxlintExpressionNode;
  readonly typeArguments?: unknown;
  readonly typeParameters?: unknown;
}

export interface OxlintImportExpressionNode extends OxlintBaseNode {
  readonly type: "ImportExpression";
  readonly source: OxlintExpressionNode;
}

export interface OxlintPropertyNode extends OxlintBaseNode {
  readonly type: "Property";
  readonly key: OxlintAstNode;
  readonly value: OxlintAstNode;
}

export interface OxlintImportSpecifierNode extends OxlintBaseNode {
  readonly type: "ImportSpecifier";
  readonly imported: OxlintIdentifierNode | OxlintLiteralNode;
  readonly local: OxlintIdentifierNode;
}

export interface OxlintImportDefaultSpecifierNode extends OxlintBaseNode {
  readonly type: "ImportDefaultSpecifier";
  readonly local: OxlintIdentifierNode;
}

export interface OxlintImportNamespaceSpecifierNode extends OxlintBaseNode {
  readonly type: "ImportNamespaceSpecifier";
  readonly local: OxlintIdentifierNode;
}

export type OxlintImportClauseSpecifierNode =
  | OxlintImportSpecifierNode
  | OxlintImportDefaultSpecifierNode
  | OxlintImportNamespaceSpecifierNode;

export interface OxlintImportDeclarationNode extends OxlintBaseNode {
  readonly type: "ImportDeclaration";
  readonly source: OxlintLiteralNode;
  readonly specifiers: ReadonlyArray<OxlintImportClauseSpecifierNode>;
}

export interface OxlintExportAllDeclarationNode extends OxlintBaseNode {
  readonly type: "ExportAllDeclaration";
  readonly source: OxlintLiteralNode;
}

export interface OxlintExportNamedDeclarationNode extends OxlintBaseNode {
  readonly type: "ExportNamedDeclaration";
  readonly source?: OxlintLiteralNode | null | undefined;
}

export interface OxlintProgramNode extends OxlintBaseNode {
  readonly type: "Program";
}

export interface OxlintJSXIdentifierNode extends OxlintBaseNode {
  readonly type: "JSXIdentifier";
  readonly name: string;
}

export interface OxlintJSXMemberExpressionNode extends OxlintBaseNode {
  readonly type: "JSXMemberExpression";
}

export interface OxlintJSXNamespacedNameNode extends OxlintBaseNode {
  readonly type: "JSXNamespacedName";
}

export interface OxlintJSXAttributeNode extends OxlintBaseNode {
  readonly type: "JSXAttribute";
  readonly name: OxlintJSXIdentifierNode | OxlintJSXNamespacedNameNode;
}

export interface OxlintJSXExpressionContainerNode extends OxlintBaseNode {
  readonly type: "JSXExpressionContainer";
}

export interface OxlintJSXTextNode extends OxlintBaseNode {
  readonly type: "JSXText";
  readonly value: string;
}

export interface OxlintTemplateElementNode extends OxlintBaseNode {
  readonly type: "TemplateElement";
  readonly value: {
    readonly raw: string;
    readonly cooked?: string | null | undefined;
  };
}

export interface OxlintJSXOpeningElementNode extends OxlintBaseNode {
  readonly type: "JSXOpeningElement";
  readonly name:
    | OxlintJSXIdentifierNode
    | OxlintJSXMemberExpressionNode
    | OxlintJSXNamespacedNameNode;
  readonly attributes?: ReadonlyArray<OxlintJSXAttributeNode | OxlintGenericNode> | undefined;
}

export interface OxlintTSTypeAnnotationNode extends OxlintBaseNode {
  readonly type: string;
}

export interface OxlintTSAsExpressionNode extends OxlintBaseNode {
  readonly type: "TSAsExpression";
  readonly expression: OxlintExpressionNode;
  readonly typeAnnotation: OxlintTSTypeAnnotationNode;
}

export interface OxlintTSTypeAssertionNode extends OxlintBaseNode {
  readonly type: "TSTypeAssertion";
  readonly expression: OxlintExpressionNode;
  readonly typeAnnotation: OxlintTSTypeAnnotationNode;
}

export interface OxlintTryStatementNode extends OxlintBaseNode {
  readonly type: "TryStatement";
}

export interface OxlintVariableDeclaratorNode extends OxlintBaseNode {
  readonly type: "VariableDeclarator";
  readonly id: OxlintAstNode;
  readonly init?: OxlintAstNode | null | undefined;
}

export interface OxlintOtherExpressionNode extends OxlintBaseNode {
  readonly type:
    | "ArrayExpression"
    | "ArrayPattern"
    | "ArrowFunctionExpression"
    | "AssignmentExpression"
    | "AssignmentPattern"
    | "AwaitExpression"
    | "BlockStatement"
    | "ChainExpression"
    | "ClassExpression"
    | "FunctionExpression"
    | "LogicalExpression"
    | "MetaProperty"
    | "ObjectExpression"
    | "ObjectPattern"
    | "PropertyDefinition"
    | "RestElement"
    | "ReturnStatement"
    | "SequenceExpression"
    | "Super"
    | "TemplateLiteral"
    | "TSInstantiationExpression"
    | "TSNonNullExpression"
    | "TSSatisfiesExpression"
    | "UnaryExpression"
    | "UpdateExpression"
    | "YieldExpression";
}

export type OxlintExpressionNode =
  | OxlintIdentifierNode
  | OxlintPrivateIdentifierNode
  | OxlintLiteralNode
  | OxlintThisExpressionNode
  | OxlintMemberExpressionNode
  | OxlintCallExpressionNode
  | OxlintNewExpressionNode
  | OxlintBinaryExpressionNode
  | OxlintConditionalExpressionNode
  | OxlintTaggedTemplateExpressionNode
  | OxlintImportExpressionNode
  | OxlintTSAsExpressionNode
  | OxlintTSTypeAssertionNode
  | OxlintOtherExpressionNode;

export type OxlintCallArgumentNode = OxlintExpressionNode | OxlintSpreadElementNode;

export type OxlintAstNode =
  | OxlintCallArgumentNode
  | OxlintPropertyNode
  | OxlintImportClauseSpecifierNode
  | OxlintImportDeclarationNode
  | OxlintExportAllDeclarationNode
  | OxlintExportNamedDeclarationNode
  | OxlintProgramNode
  | OxlintJSXIdentifierNode
  | OxlintJSXMemberExpressionNode
  | OxlintJSXNamespacedNameNode
  | OxlintJSXAttributeNode
  | OxlintJSXExpressionContainerNode
  | OxlintJSXTextNode
  | OxlintJSXOpeningElementNode
  | OxlintTemplateElementNode
  | OxlintTryStatementNode
  | OxlintVariableDeclaratorNode
  | OxlintSwitchStatementNode
  | OxlintSwitchCaseNode;

export interface OxlintScopeDefinition {
  readonly type: string;
  readonly node: OxlintAstNode;
  readonly parent?: OxlintAstNode | null | undefined;
}

export interface OxlintScopeVariable {
  readonly name: string;
  readonly defs: ReadonlyArray<OxlintScopeDefinition>;
}

export interface OxlintScope {
  readonly set: ReadonlyMap<string, OxlintScopeVariable>;
  readonly upper: OxlintScope | null;
}

export interface OxlintSourceCode {
  readonly getScope: (node: OxlintAstNode) => OxlintScope;
}

export interface OxlintReportDescriptor {
  readonly node: unknown;
  readonly message: string;
}

export interface OxlintRuleContext {
  readonly filename?: string | undefined;
  readonly options: ReadonlyArray<unknown>;
  readonly sourceCode: OxlintSourceCode;
  readonly report: (descriptor: OxlintReportDescriptor) => void;
}

export interface OxlintSwitchStatementNode extends OxlintBaseNode {
  readonly type: "SwitchStatement";
  readonly discriminant: OxlintExpressionNode;
}

export interface OxlintSwitchCaseNode extends OxlintBaseNode {
  readonly type: "SwitchCase";
  readonly test: OxlintExpressionNode | null;
}

export interface OxlintVisitorObject {
  readonly BinaryExpression?: ((node: OxlintBinaryExpressionNode) => void) | undefined;
  readonly CallExpression?: ((node: OxlintCallExpressionNode) => void) | undefined;
  readonly ConditionalExpression?: ((node: OxlintConditionalExpressionNode) => void) | undefined;
  readonly ExportAllDeclaration?: ((node: OxlintExportAllDeclarationNode) => void) | undefined;
  readonly ExportNamedDeclaration?: ((node: OxlintExportNamedDeclarationNode) => void) | undefined;
  readonly Identifier?: ((node: OxlintIdentifierNode) => void) | undefined;
  readonly ImportDeclaration?: ((node: OxlintImportDeclarationNode) => void) | undefined;
  readonly ImportExpression?: ((node: OxlintImportExpressionNode) => void) | undefined;
  readonly JSXOpeningElement?: ((node: OxlintJSXOpeningElementNode) => void) | undefined;
  readonly JSXText?: ((node: OxlintJSXTextNode) => void) | undefined;
  readonly Literal?: ((node: OxlintLiteralNode) => void) | undefined;
  readonly MemberExpression?: ((node: OxlintMemberExpressionNode) => void) | undefined;
  readonly NewExpression?: ((node: OxlintNewExpressionNode) => void) | undefined;
  readonly Program?: ((node: OxlintProgramNode) => void) | undefined;
  readonly "Program:exit"?: ((node: OxlintProgramNode) => void) | undefined;
  readonly Property?: ((node: OxlintPropertyNode) => void) | undefined;
  readonly SwitchCase?: ((node: OxlintSwitchCaseNode) => void) | undefined;
  readonly TaggedTemplateExpression?:
    | ((node: OxlintTaggedTemplateExpressionNode) => void)
    | undefined;
  readonly TemplateElement?: ((node: OxlintTemplateElementNode) => void) | undefined;
  readonly TryStatement?: ((node: OxlintTryStatementNode) => void) | undefined;
  readonly TSAsExpression?: ((node: OxlintTSAsExpressionNode) => void) | undefined;
  readonly TSTypeAssertion?: ((node: OxlintTSTypeAssertionNode) => void) | undefined;
  readonly VariableDeclarator?: ((node: OxlintVariableDeclaratorNode) => void) | undefined;
}

export interface OxlintRuleMeta {
  readonly type?: "problem" | "suggestion" | "layout" | undefined;
  readonly docs?:
    | {
        readonly description?: string | undefined;
      }
    | undefined;
  readonly schema?: ReadonlyArray<unknown> | undefined;
}

export interface OxlintRule {
  readonly meta?: OxlintRuleMeta | undefined;
  readonly create: (context: OxlintRuleContext) => OxlintVisitorObject;
}
