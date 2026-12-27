// @ts-check
import { defineConfig } from "oxlint";
import node from "./node.js";

export default defineConfig({
	...node,
	plugins: [...node.plugins, "react"],
	rules: {
		...node.rules,

		// eslint-plugin-react recommended, with the automatic JSX runtime
		"react/display-name": "warn",
		"react/jsx-key": "warn",
		"react/jsx-no-comment-textnodes": "warn",
		"react/jsx-no-duplicate-props": "warn",
		"react/jsx-no-target-blank": "warn",
		"react/jsx-no-undef": "warn",
		"react/no-children-prop": "warn",
		"react/no-danger-with-children": "warn",
		"react/no-direct-mutation-state": "warn",
		"react/no-find-dom-node": "warn",
		"react/no-is-mounted": "warn",
		"react/no-render-return-value": "warn",
		"react/no-string-refs": "warn",
		"react/no-unescaped-entities": "warn",
		"react/no-unknown-property": "warn",
		"react/require-render-return": "warn",

		// eslint-plugin-react-hooks recommended
		"react/rules-of-hooks": "warn",
		"react/exhaustive-deps": "warn",
		"react/error-boundaries": "warn",
		"react/globals": "warn",
		"react/immutability": "warn",
		"react/incompatible-library": "warn",
		"react/preserve-manual-memoization": "warn",
		"react/purity": "warn",
		"react/refs": "warn",
		"react/set-state-in-effect": "warn",
		"react/set-state-in-render": "warn",
		"react/static-components": "warn",
		"react/unsupported-syntax": "warn",
		"react/use-memo": "warn",
	},
});
