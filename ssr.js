// @ts-check
import { defineConfig } from "oxlint";
import { fileURLToPath } from "node:url";

// Opt-in: this is the only part of the package that runs as a JavaScript
// plugin, which is much slower than Oxlint's built-in rules. Add it after the
// `node` or `react` configuration in `extends`.
export default defineConfig({
	jsPlugins: [
		{
			name: "ssr-friendly",
			// Oxlint only accepts an absolute path in an extended configuration
			specifier: fileURLToPath(new URL("./ssr-plugin.js", import.meta.url)),
		},
	],
	rules: {
		"ssr-friendly/no-dom-globals-in-module-scope": "warn",
		"ssr-friendly/no-dom-globals-in-constructor": "warn",
		"ssr-friendly/no-dom-globals-in-react-cc-render": "warn",
		"ssr-friendly/no-dom-globals-in-react-fc": "warn",
	},
});
