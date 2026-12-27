import fs from "fs";
import path from "node:path";
import { test } from "node:test";

// fixme: remove this
// todo: this is fine
console.log(fs, path, test);
console.warn("allowed");
console.error("allowed");

/** @deprecated Use something else */
export function old() {}

export async function work() {}

old();
work();
void work();

const _ignored = 1;

// Type errors are TypeScript's job
export const total: number = notDefined + 1;

// In Oxlint's default set but not in this configuration
eval("1");
