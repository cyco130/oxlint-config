# @cyco130/oxlint-config

This is a set of reusable [Oxlint](https://oxc.rs/docs/guide/usage/linter) configurations for [Fatih Aygün](https://github.com/cyco130)'s personal projects. It is the Oxlint counterpart of [`@cyco130/eslint-config`](https://github.com/cyco130/eslint-config).

## Usage

Install with `pnpm install -D oxlint @cyco130/oxlint-config` and create a file named `oxlint.config.ts` with the following content:

```ts
import { defineConfig } from "oxlint";
import config from "@cyco130/oxlint-config/node"; // or "@cyco130/oxlint-config/react"

export default defineConfig({
  extends: [config],
});
```

Then run `oxlint --deny-warnings`.

- Every rule is a warning. `--deny-warnings` makes Oxlint fail on them.
- Only the rules listed in the configuration run. Oxlint's default set of rules is turned off.
- Type-aware rules are on. They need `oxlint-tsgolint`, which is a peer dependency of this package, so pnpm installs it for you. They read your `tsconfig.json` without further setup.

## Server-side rendering

The rules that report DOM globals like `window` in code that also runs on the server are opt-in. Add the `ssr` configuration after the main one:

```ts
import { defineConfig } from "oxlint";
import react from "@cyco130/oxlint-config/react";
import ssr from "@cyco130/oxlint-config/ssr";

export default defineConfig({
  extends: [react, ssr],
});
```

These rules are a port of [`eslint-plugin-ssr-friendly`](https://github.com/kopiro/eslint-plugin-ssr-friendly). They are the only part of this package that runs as a JavaScript plugin, which is slower than Oxlint's built-in rules: on a test of 2,000 React files, they took linting from 0.4 to 1.0 seconds. Oxlint's support for JavaScript plugins is still in alpha.

## Import extensions

Relative imports must use the extension of the TypeScript source: `./foo.ts`, not `./foo` or `./foo.js`. Type-only imports and imports from packages are not checked.

The rule also reports a relative import of a real JavaScript file. Disable it for that line:

```ts
// oxlint-disable-next-line import/extensions
import "../dist/cli.js";
```

## Globals

The Node.js globals are defined. In a project with JavaScript files that run in a browser, add the browser globals yourself, or `no-undef` will report them:

```ts
export default defineConfig({
  extends: [config],
  env: { browser: true },
});
```

TypeScript files don't need this: `no-undef` only runs on JavaScript files.

## Differences from `@cyco130/eslint-config`

- `eslint-plugin-css-modules` has no counterpart. Nothing checks CSS module class names.
- `cyco130/ts-extension` is replaced by Oxlint's `import/extensions`. It has no automatic fix, it doesn't check dynamic `import()`, and it reports imports of real JavaScript files, as described above.
- `no-only-tests` is replaced by `vitest/no-focused-tests`. It doesn't report `.only` in files that import from `node:test`.
- `react/no-deprecated` and the React Compiler's `react-hooks/config` and `react-hooks/gating` have no counterpart.
- Importing `node:test` is allowed, and so are the other builtins that only exist with the `node:` prefix. The ESLint configuration reports them by mistake.

## Credits and license

- By Fatih Aygün, [MIT license](./LICENSE)
- The SSR rules are from [`eslint-plugin-ssr-friendly`](https://github.com/kopiro/eslint-plugin-ssr-friendly), MIT license
