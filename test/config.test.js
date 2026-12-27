// @ts-check
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

const fixtures = path.join(import.meta.dirname, "fixtures");

const oxlint = path.join(
	path.dirname(createRequire(import.meta.url).resolve("oxlint/package.json")),
	"bin/oxlint",
);

/**
 * @typedef {object} Diagnostic
 * @property {string} message
 * @property {string} [code]
 * @property {string} severity
 * @property {string} filename
 * @property {{ span: { line: number } }[]} labels
 */

/**
 * Lint the fixtures with one of the configurations in the fixtures directory.
 * Oxlint exits with a zero status when it only has warnings to report, so
 * anything else, like a crashing plugin or a bad configuration, rejects.
 *
 * @param {string} config
 * @returns {Promise<Diagnostic[]>}
 */
async function lint(config) {
	const { stdout } = await promisify(execFile)(
		process.execPath,
		[oxlint, "-c", `${config}.config.ts`, "-f", "json", "src"],
		{ cwd: fixtures, maxBuffer: 16 * 1024 * 1024 },
	);

	return JSON.parse(stdout).diagnostics;
}

/**
 * Pick the diagnostics of one file as sorted `line: rule` strings. The rule is
 * in the form `plugin(rule-name)`.
 *
 * @param {Diagnostic[]} diagnostics
 * @param {string} file
 */
function reports(diagnostics, file) {
	return diagnostics
		.filter((diagnostic) => diagnostic.filename.replaceAll("\\", "/") === file)
		.map(
			(diagnostic) =>
				/** @type {const} */ ([
					diagnostic.labels[0].span.line,
					diagnostic.code,
				]),
		)
		.sort(([a, x = ""], [b, y = ""]) => a - b || x.localeCompare(y))
		.map(([line, code]) => `${line}: ${code}`);
}

const node = await lint("node");
const react = await lint("react");
const reactSsr = await lint("react-ssr");
const reactSsrBrowser = await lint("react-ssr-browser");

const configs = { node, react, "react with ssr": reactSsr };

for (const [name, diagnostics] of Object.entries(configs)) {
	test(`${name}: everything is a warning`, () => {
		assert.notEqual(diagnostics.length, 0);
		assert.deepEqual(
			diagnostics.filter((diagnostic) => diagnostic.severity !== "warning"),
			[],
		);
	});

	test(`${name}: relative imports must use the TypeScript extension`, () => {
		assert.deepEqual(reports(diagnostics, "src/probe.ts"), [
			// import "./debug";
			"1: import(extensions)",
			"1: import(no-duplicates)",
			// import "./debug.js";
			"2: import(extensions)",
			// import "./view.js";
			"4: import(extensions)",
			// import "./view.jsx";
			"5: import(extensions)",
			// import "./real.js";
			"7: import(extensions)",
			// import "../dist/cli.js";
			"8: import(extensions)",
			// export * from "./debug.js";
			"11: import(extensions)",
			// export { debug as renamed } from "./debug.js";
			"12: import(extensions)",
		]);
	});

	test(`${name}: my own choices keep their options`, () => {
		assert.deepEqual(reports(diagnostics, "src/choices.ts"), [
			// import fs from "fs";
			"1: import(no-nodejs-modules)",
			// fixme: remove this
			"5: eslint(no-warning-comments)",
			// console.log(fs, path, test);
			"7: eslint(no-console)",
			// old();
			"16: typescript(no-deprecated)",
			// work();
			"17: typescript(no-floating-promises)",
			// const _ignored = 1;
			"20: eslint(no-unused-vars)",
		]);
	});

	test(`${name}: focused tests are reported`, () => {
		assert.deepEqual(reports(diagnostics, "src/focused.test.ts"), [
			"3: vitest(no-focused-tests)",
			"4: vitest(no-focused-tests)",
			"5: vitest(no-focused-tests)",
		]);
	});
}

test("node: undefined variables are only reported in JavaScript files", () => {
	assert.deepEqual(reports(node, "src/script.js"), ["1: eslint(no-undef)"]);
});

test("node: Node.js globals are defined", () => {
	assert.deepEqual(reports(node, "src/script.cjs"), [
		// const path = require("node:path");
		"1: typescript(no-require-imports)",
		// exports.width = window.innerWidth;
		"4: eslint(no-undef)",
	]);
});

test("node: React rules are off", () => {
	assert.deepEqual(reports(node, "src/component.tsx"), []);
});

test("react: React rules are on", () => {
	assert.deepEqual(reports(react, "src/component.tsx"), [
		// const now = Date.now();
		"8: react(purity)",
		// if (props.enabled) { useEffect(() => {}); }
		"11: react-hooks(rules-of-hooks)",
		// console.warn(count, title);
		"16: react-hooks(exhaustive-deps)",
		// <div class="box" ...>
		"20: react(no-unknown-property)",
		// {props.items.map((item) => (
		"23: react(jsx-key)",
		// <a target="_blank" href="https://example.com">
		"24: react(jsx-no-target-blank)",
	]);
});

test("react: the SSR rules are opt-in", () => {
	assert.deepEqual(
		react.filter((diagnostic) => diagnostic.code?.startsWith("ssr-friendly")),
		[],
	);
});

/** @param {Diagnostic[]} diagnostics */
function ssrReports(diagnostics) {
	return [
		"src/component.tsx",
		"src/script.cjs",
		"src/ssr.test.tsx",
		"src/ssr.tsx",
	].flatMap((file) =>
		reports(diagnostics, file)
			.filter((report) => report.includes("ssr-friendly"))
			.map((report) => `${file}:${report}`),
	);
}

const expectedSsrReports = [
	// const width = window.innerWidth;
	"src/component.tsx:3: ssr-friendly(no-dom-globals-in-module-scope)",
	// const height = document.body.clientHeight;
	"src/component.tsx:7: ssr-friendly(no-dom-globals-in-react-fc)",
	// exports.width = window.innerWidth;
	"src/script.cjs:4: ssr-friendly(no-dom-globals-in-module-scope)",
	// export const storage = localStorage;
	"src/ssr.tsx:3: ssr-friendly(no-dom-globals-in-module-scope)",
	// this.width = window.innerWidth;
	"src/ssr.tsx:11: ssr-friendly(no-dom-globals-in-constructor)",
	// const title = document.title;
	"src/ssr.tsx:21: ssr-friendly(no-dom-globals-in-react-cc-render)",
	// const href = location.href;
	"src/ssr.tsx:31: ssr-friendly(no-dom-globals-in-react-fc)",
	// const scroll = window.scrollY;
	"src/ssr.tsx:36: ssr-friendly(no-dom-globals-in-react-fc)",
];

test("ssr: DOM globals are reported where they run on the server", () => {
	assert.deepEqual(ssrReports(reactSsr), expectedSsrReports);
});

test("ssr: declaring the browser globals changes nothing", () => {
	assert.deepEqual(ssrReports(reactSsrBrowser), expectedSsrReports);
});
