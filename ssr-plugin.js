// @ts-check
/*
 * The rules of eslint-plugin-ssr-friendly 1.3.0, ported to the current scope
 * API so they run as an Oxlint JavaScript plugin.
 *
 * https://github.com/kopiro/eslint-plugin-ssr-friendly
 *
 * Copyright 2020 destefano.flavio@gmail.com
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import globals from "globals";

/**
 * @import { Context, Plugin, Reference, Rule, Scope } from "@oxlint/plugins"
 */

/**
 * Names that exist in a browser but not in Node.js.
 *
 * This depends on the major version of `globals`. Version 13, which the
 * original plugin uses, still counts `localStorage`, `sessionStorage` and
 * `navigator` as browser-only. Later versions don't.
 */
const DOM_GLOBALS = new Set(
	Object.keys(globals.browser).filter((name) => !(name in globals.node)),
);

const TEST_FILE = /\.test\.(js|ts)x?$/;

/** @param {any} node */
function isJsxOrNull(node) {
	return (
		node.type === "JSXElement" ||
		node.type === "JSXFragment" ||
		(node.type === "Literal" && node.value === null)
	);
}

/**
 * Whether the function has a top-level `return` of JSX or `null`, or of a
 * conditional expression with JSX or `null` on both sides.
 *
 * @param {Scope} scope
 */
function returnsJsxOrNull(scope) {
	/** @type {any} */
	const block = scope.block;
	const statements = block.body?.body;
	if (scope.type !== "function" || !Array.isArray(statements)) {
		return false;
	}

	return statements.some((statement) => {
		if (statement?.type !== "ReturnStatement" || !statement.argument) {
			return false;
		}

		const argument = statement.argument;
		return (
			isJsxOrNull(argument) ||
			(argument.type === "ConditionalExpression" &&
				isJsxOrNull(argument.consequent) &&
				isJsxOrNull(argument.alternate))
		);
	});
}

/** @param {unknown} name */
function isCapitalized(name) {
	return (
		typeof name === "string" && name !== "" && name[0] === name[0].toUpperCase()
	);
}

/** @param {Scope} scope */
function isModuleScope(scope) {
	return (
		scope.type === "module" ||
		scope.type === "global" ||
		scope.upper?.type === "global"
	);
}

/** @param {Scope} scope */
function isConstructor(scope) {
	/** @type {any} */
	const parent = scope.block.parent;
	return parent?.type === "MethodDefinition" && parent.kind === "constructor";
}

/** @param {Scope} scope */
function isClassComponentRender(scope) {
	/** @type {any} */
	const parent = scope.block.parent;
	return (
		parent?.type === "MethodDefinition" &&
		parent.kind === "method" &&
		parent.key.name === "render" &&
		returnsJsxOrNull(scope)
	);
}

/** @param {Scope} scope */
function isFunctionComponent(scope) {
	/** @type {any} */
	const block = scope.block;

	if (block.type === "FunctionDeclaration") {
		return isCapitalized(block.id?.name) && returnsJsxOrNull(scope);
	}

	if (
		block.type !== "FunctionExpression" &&
		block.type !== "ArrowFunctionExpression"
	) {
		return false;
	}

	const parent = block.parent;
	if (parent?.type === "VariableDeclarator") {
		return isCapitalized(parent.id.name) && returnsJsxOrNull(scope);
	}

	if (parent?.type === "CallExpression") {
		const callee = parent.callee;
		return (
			callee.name === "forwardRef" ||
			(callee.type === "MemberExpression" &&
				callee.object.name === "React" &&
				callee.property.name === "forwardRef")
		);
	}

	return false;
}

/**
 * Find the uses of DOM globals as values. `typeof window` and type references
 * like `HTMLElement` are fine.
 *
 * Each rule calls this for itself. Keeping the result for the other rules
 * holds on to the scopes of every file, which costs more than it saves.
 *
 * @param {Context} context
 * @param {any} program
 */
function findDomGlobalReferences(context, program) {
	const globalScope = context.sourceCode.getScope(program);

	/** @type {Set<Reference>} */
	const candidates = new Set();

	// Globals that the configuration declares
	for (const variable of globalScope.variables) {
		if (variable.defs.length === 0 && DOM_GLOBALS.has(variable.name)) {
			for (const reference of variable.references) {
				candidates.add(reference);
			}
		}
	}

	// Globals that nothing declares
	for (const reference of globalScope.through) {
		if (DOM_GLOBALS.has(reference.identifier.name)) {
			candidates.add(reference);
		}
	}

	return [...candidates].filter((reference) => {
		/** @type {any} */
		const parent = reference.identifier.parent;
		return !(
			(parent.type === "UnaryExpression" && parent.operator === "typeof") ||
			parent.type === "TSTypeReference" ||
			parent.type === "TSInterfaceHeritage"
		);
	});
}

/**
 * @param {string} description
 * @param {string} message
 * @param {(scope: Scope) => boolean} isForbiddenScope
 * @returns {Rule}
 */
function createRule(description, message, isForbiddenScope) {
	return {
		meta: {
			type: "problem",
			docs: { description },
			messages: { defaultMessage: message },
			schema: [],
		},
		create(context) {
			return {
				Program(program) {
					if (TEST_FILE.test(context.filename)) {
						return;
					}

					for (const reference of findDomGlobalReferences(context, program)) {
						if (isForbiddenScope(reference.from)) {
							context.report({
								node: reference.identifier,
								messageId: "defaultMessage",
								data: { name: reference.identifier.name },
							});
						}
					}
				},
			};
		},
	};
}

/** @type {Plugin} */
const plugin = {
	meta: {
		name: "ssr-friendly",
	},
	rules: {
		"no-dom-globals-in-module-scope": createRule(
			"disallow use of DOM globals in module scope",
			"Use of DOM global '{{name}}' is forbidden in module scope",
			isModuleScope,
		),
		"no-dom-globals-in-constructor": createRule(
			"disallow use of DOM globals in class constructors",
			"Use of DOM global '{{name}}' is forbidden in class constructors, consider moving this to componentDidMount() or equivalent for non React components",
			isConstructor,
		),
		"no-dom-globals-in-react-cc-render": createRule(
			"disallow use of DOM globals in render() method of a React class-component",
			"Use of DOM global '{{name}}' is forbidden in render(), consider moving this to componentDidMount()",
			isClassComponentRender,
		),
		"no-dom-globals-in-react-fc": createRule(
			"disallow use of DOM globals in the render-cycle of a React FC",
			"Use of DOM global '{{name}}' is forbidden in the render-cycle of a React FC, consider moving this inside useEffect()",
			isFunctionComponent,
		),
	},
};

export default plugin;
