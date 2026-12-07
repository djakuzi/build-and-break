import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createBoundaryResolver } from './boundary-resolver.mjs';
import { inspectHeadlessDeclarations } from './boundary-declarations.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url)),
  cases = [];
const check = (id, actual, expected) => {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F04_DECL_CASE ' + JSON.stringify(cases.at(-1)));
};
const sandbox = mkdtempSync(join(tmpdir(), 'rivet-f04-declarations-'));
const put = (p, s) => {
  mkdirSync(dirname(join(sandbox, p)), { recursive: true });
  writeFileSync(join(sandbox, p), s);
};
const remove = (p) => rmSync(join(sandbox, p), { force: true });
try {
  for (const p of [
    'tsconfig.base.json',
    'engine/tsconfig.json',
    'game/tsconfig.json',
    'apps/client/tsconfig.app.json',
    'package.json',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p));
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const E = 'engine/src/',
    G = 'game/src/';
  const run = () => inspectHeadlessDeclarations(sandbox, createBoundaryResolver(sandbox).scan());
  const has = (r, code, context) =>
    r.issues.some((e) => e.code === code && (!context || e.context === context));
  check('empty-not-green', run().status, 'NOT_RUN');
  put(E + 'index.ts', 'export {a} from "./a"; export type {A} from "./a";');
  put(E + 'a.ts', 'export const a=1; export type A=number;');
  const single = run();
  console.log(
    'F04_DECL_BASELINE ' +
      JSON.stringify({ id: 'single', contexts: single.contexts, issues: single.issues }),
  );
  check('one-context-not-green', single.status, 'NOT_RUN');
  put(G + 'index.ts', 'import {a} from "@engine"; export const b=a;');
  const clean = run();
  console.log(
    'F04_DECL_BASELINE ' +
      JSON.stringify({ id: 'clean', contexts: clean.contexts, issues: clean.issues }),
  );
  check('clean-headless', clean.status, 'HEADLESS_DECLARATIONS_ONLY');
  check('public-local-exports', run().contexts.engine.exportsChecked, 2);
  check('standard-decorators-closure-engine', clean.contexts.engine.files, 59);
  check('standard-decorators-closure-game', clean.contexts.game.files, 60);
  check(
    'standard-decorators-no-false-rejection',
    clean.issues.filter((e) => e.code === 'HEADLESS_UNREVIEWED_LIB').length,
    0,
  );
  // A file named like a standard declaration outside the compiler directory
  // is not covered by the exact exception.
  put('probe/lib.decorators.d.ts', 'export type T=number;');
  put(E + 'spoof.ts', 'import type {T} from "../../probe/lib.decorators"; export type X=T;');
  check('decorators-filename-spoof', has(run(), 'HEADLESS_PROJECT_CLOSURE', 'engine'), true);
  remove(E + 'spoof.ts');
  remove('probe/lib.decorators.d.ts');
  for (const context of ['engine', 'game']) {
    const prefix = context + '/src/',
      leaf = prefix + 'leaf.d.ts',
      probe = prefix + 'unused.ts';
    for (const [id, reference, code] of [
      ['dom', '/// <reference lib="dom" />', 'HEADLESS_BROWSER_LIB'],
      ['worker', '/// <reference lib="webworker" />', 'HEADLESS_BROWSER_LIB'],
      ['node', '/// <reference types="node" />', 'HEADLESS_NODE_TYPES'],
      ['vite', '/// <reference types="vite/client" />', 'HEADLESS_VITE_TYPES'],
      ['vitest', '/// <reference types="vitest/globals" />', 'HEADLESS_TEST_TYPES'],
    ]) {
      put(leaf, reference + '\nexport type T=number;');
      put(probe, 'import type {T} from "./leaf"; export type X=T;');
      const r = run();
      check(context + '-' + id, has(r, code, context), true);
      check(context + '-' + id + '-reject', r.status, 'FAIL');
      remove(leaf);
      remove(probe);
    }
    put(probe, 'export const x=document.title;');
    check(context + '-direct-dom', has(run(), 'HEADLESS_COMPILER_DIAGNOSTIC', context), true);
    remove(probe);
    put(probe, 'export {}; declare global { const injected: number; }');
    check(context + '-augmentation', has(run(), 'HEADLESS_AMBIENT_AUGMENTATION', context), true);
    remove(probe);
    put(leaf, 'declare const injected: number;');
    check(context + '-ambient-script', has(run(), 'HEADLESS_GLOBAL_SCRIPT', context), true);
    remove(leaf);
    put('probe/leaf.d.ts', '/// <reference lib="dom" />\nexport type T=number;');
    put(probe, 'import type {T} from "../../probe/leaf"; export type X=T;');
    const outside = run();
    check(context + '-outside-include', has(outside, 'HEADLESS_PROJECT_CLOSURE', context), true);
    check(context + '-outside-dom', has(outside, 'HEADLESS_BROWSER_LIB', context), true);
    remove(probe);
    remove('probe/leaf.d.ts');
  }
  put(E + 'unused.ts', 'import type {Ref} from "vue"; export type T=Ref<number>;');
  check('vendor-declaration', has(run(), 'HEADLESS_EXTERNAL_UNREVIEWED', 'engine'), true);
  remove(E + 'unused.ts');
  put(G + 'index.ts', 'export {a} from "@engine";');
  check('foreign-barrel', has(run(), 'PUBLIC_FOREIGN_SYMBOL', 'game'), true);
  put(G + 'index.ts', 'import type {A} from "@engine"; export type {A};');
  check('foreign-type-export', has(run(), 'PUBLIC_FOREIGN_SYMBOL', 'game'), true);
  put(G + 'bridge.ts', 'export {a as hidden} from "@engine";');
  put(G + 'index.ts', 'export {hidden as b} from "./bridge";');
  check('foreign-hidden-alias', has(run(), 'PUBLIC_FOREIGN_SYMBOL', 'game'), true);
  remove(G + 'bridge.ts');
  put(G + 'index.ts', 'import {a} from "@engine"; export const b=a;');
  const recovery = run();
  console.log(
    'F04_DECL_BASELINE ' +
      JSON.stringify({ id: 'recovery', contexts: recovery.contexts, issues: recovery.issues }),
  );
  check('recovery', recovery.status, 'HEADLESS_DECLARATIONS_ONLY');
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F04_DECL_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'HEADLESS_DECLARATION_AND_SYMBOL_ORIGIN_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'declaration fixture failure',
);
