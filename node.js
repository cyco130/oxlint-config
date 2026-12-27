// @ts-check
import { defineConfig } from "oxlint";
import { builtinModules } from "node:module";

/**
 * Rules that TypeScript itself checks. As in `typescript-eslint`, they only
 * run on JavaScript files.
 *
 * @satisfies {import("oxlint").DummyRuleMap}
 */
const javascriptOnlyRules = {
	"constructor-super": "warn",
	"getter-return": "warn",
	"no-class-assign": "warn",
	"no-const-assign": "warn",
	"no-dupe-class-members": "warn",
	"no-dupe-keys": "warn",
	"no-func-assign": "warn",
	"no-import-assign": "warn",
	"no-new-native-nonconstructor": "warn",
	"no-obj-calls": "warn",
	"no-redeclare": "warn",
	"no-setter-return": "warn",
	"no-this-before-super": "warn",
	"no-undef": "warn",
	"no-unreachable": "warn",
	"no-unsafe-negation": "warn",
	"no-with": "warn",
};

/**
 * Every builtin module with the `node:` prefix. Some, like `node:test`, only
 * exist with the prefix. `builtinModules` lists those with it, but Node.js 22
 * leaves them out altogether.
 */
const prefixedBuiltinModules = [
	...new Set([
		...builtinModules.map((mod) =>
			mod.startsWith("node:") ? mod : `node:${mod}`,
		),
		"node:sea",
		"node:sqlite",
		"node:test",
		"node:test/reporters",
	]),
];

// Every rule is a warning. Use `--deny-warnings` to fail on them.
export default defineConfig({
	plugins: ["eslint", "typescript", "import", "vitest"],
	// Only the rules listed here run, not Oxlint's default set
	categories: { correctness: "off" },
	options: { typeAware: true },
	rules: {
		// ESLint recommended
		"for-direction": "warn",
		"no-async-promise-executor": "warn",
		"no-case-declarations": "warn",
		"no-compare-neg-zero": "warn",
		"no-cond-assign": "warn",
		"no-constant-binary-expression": "warn",
		"no-constant-condition": "warn",
		"no-control-regex": "warn",
		"no-debugger": "warn",
		"no-delete-var": "warn",
		"no-dupe-else-if": "warn",
		"no-duplicate-case": "warn",
		"no-empty": "warn",
		"no-empty-character-class": "warn",
		"no-empty-pattern": "warn",
		"no-empty-static-block": "warn",
		"no-ex-assign": "warn",
		"no-extra-boolean-cast": "warn",
		"no-fallthrough": "warn",
		"no-global-assign": "warn",
		"no-invalid-regexp": "warn",
		"no-irregular-whitespace": "warn",
		"no-loss-of-precision": "warn",
		"no-misleading-character-class": "warn",
		"no-nonoctal-decimal-escape": "warn",
		"no-prototype-builtins": "warn",
		"no-regex-spaces": "warn",
		"no-self-assign": "warn",
		"no-shadow-restricted-names": "warn",
		"no-sparse-arrays": "warn",
		"no-unassigned-vars": "warn",
		"no-unsafe-finally": "warn",
		"no-unsafe-optional-chaining": "warn",
		"no-unused-labels": "warn",
		"no-unused-private-class-members": "warn",
		"no-useless-assignment": "warn",
		"no-useless-backreference": "warn",
		"no-useless-catch": "warn",
		"no-useless-escape": "warn",
		"preserve-caught-error": "warn",
		"require-yield": "warn",
		"use-isnan": "warn",
		"valid-typeof": "warn",

		// typescript-eslint recommended
		"no-array-constructor": "warn",
		"no-unused-expressions": "warn",
		// Without options, Oxlint ignores names that start with an underscore.
		// These are the ESLint defaults, which don't.
		"no-unused-vars": [
			"warn",
			{ vars: "all", args: "after-used", caughtErrors: "all" },
		],
		"no-var": "warn",
		"prefer-const": "warn",
		"prefer-rest-params": "warn",
		"prefer-spread": "warn",
		"typescript/ban-ts-comment": "warn",
		"typescript/no-duplicate-enum-values": "warn",
		"typescript/no-extra-non-null-assertion": "warn",
		"typescript/no-misused-new": "warn",
		"typescript/no-namespace": "warn",
		"typescript/no-non-null-asserted-optional-chain": "warn",
		"typescript/no-require-imports": "warn",
		"typescript/no-this-alias": "warn",
		"typescript/no-unnecessary-type-constraint": "warn",
		"typescript/no-unsafe-declaration-merging": "warn",
		"typescript/no-unsafe-function-type": "warn",
		"typescript/no-wrapper-object-types": "warn",
		"typescript/prefer-as-const": "warn",
		"typescript/prefer-namespace-keyword": "warn",
		"typescript/triple-slash-reference": "warn",

		// import-x recommended
		"import/export": "warn",
		"import/namespace": "warn",
		"import/no-duplicates": "warn",

		// My own choices
		"no-console": ["warn", { allow: ["warn", "error"] }],
		"no-warning-comments": ["warn", { terms: ["fixme"], location: "anywhere" }],
		"typescript/no-deprecated": "warn",
		"typescript/no-floating-promises": "warn",
		"vitest/no-focused-tests": "warn",
		"import/no-nodejs-modules": ["warn", { allow: prefixedBuiltinModules }],
		// Relative imports must use the extension of the TypeScript source
		"import/extensions": [
			"warn",
			"ignorePackages",
			{ js: "never", jsx: "never", ts: "always", tsx: "always" },
		],
	},
	overrides: [
		{
			// Oxlint doesn't inherit a top-level `env` from an extended
			// configuration, but it does inherit overrides
			files: ["**/*"],
			env: { builtin: true, node: true },
		},
		{
			files: ["**/*.{js,mjs,cjs,jsx}"],
			rules: javascriptOnlyRules,
		},
	],
});
