import { defineConfig } from "oxlint";
import react from "../../react.js";
import ssr from "../../ssr.js";

export default defineConfig({ extends: [react, ssr], env: { browser: true } });
