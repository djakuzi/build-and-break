import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = mkdtempSync(join(tmpdir(), 'rivet-type-contexts-'));
const configs = {
  engine: 'engine/tsconfig.json',
  game: 'game/tsconfig.json',
  client: 'apps/client/tsconfig.app.json',
  tools: 'tsconfig.node.json',
};
const results = [];
const write = (path, text) => {
  const full = join(sandbox, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text);
};
const run = (context, args = []) => {
  const bin = context === 'client' ? 'vue-tsc/bin/vue-tsc.js' : 'typescript/bin/tsc';
  const r = spawnSync(
    process.execPath,
    [join(root, 'node_modules', bin), '-p', configs[context], '--pretty', 'false', ...args],
    { cwd: sandbox, encoding: 'utf8', timeout: 90000, maxBuffer: 8 * 1024 * 1024 },
  );
  if (r.error || r.signal || r.status === null)
    throw new Error('compiler execution: ' + (r.error ?? r.signal));
  return { status: r.status, output: r.stdout + r.stderr };
};
const diagnostics = (output) => output.split(/\r?\n/).filter((line) => /error TS\d+:/.test(line));
const record = (entry) => {
  results.push(entry);
  console.log('F03_CASE ' + JSON.stringify(entry));
};
const positive = (context) => {
  const r = run(context);
  const pass = r.status === 0 && diagnostics(r.output).length === 0;
  record({ id: context + '-positive', context, status: r.status, pass, output: r.output });
  assert.equal(pass, true, context + ' positive fixture failed');
};
const negative = (id, context, path, source, codes) => {
  write(path, source);
  try {
    const r = run(context);
    const ds = diagnostics(r.output);
    const file = path.split('/').at(-1);
    const pass =
      r.status !== 0 &&
      ds.length > 0 &&
      ds.every(
        (d) => d.includes(file + '(') && codes.some((c) => d.includes('error TS' + c + ':')),
      );
    record({ id, context, status: r.status, pass, diagnostics: ds });
    assert.equal(pass, true, id + ' did not fail for the intended diagnostic');
  } finally {
    rmSync(join(sandbox, path), { force: true });
  }
};
// A compiler context is not a security sandbox: explicit transitive ambient
// references can bypass lib/types. Inspect the actual compiler input closure.
const ambientFiles = (context) => {
  const r = run(context, ['--listFilesOnly']);
  assert.equal(r.status, 0, r.output);
  const lines = r.output.split(/\r?\n/).map((s) => s.replaceAll('\\', '/'));
  return lines.filter(
    (s) =>
      /\/typescript\/lib\/lib\.(?:dom|webworker)(?:\.|\.d\.ts)/i.test(s) ||
      /\/node_modules\/@types\/node\//.test(s) ||
      /\/node_modules\/vite\/client\.d\.ts/.test(s) ||
      /\/node_modules\/(?:vitest|@vitest)\//.test(s),
  );
};
try {
  assert.ok(existsSync(join(root, 'node_modules/typescript/bin/tsc')), 'npm ci required');
  assert.ok(existsSync(join(root, 'node_modules/vue-tsc/bin/vue-tsc.js')), 'vue-tsc required');
  for (const path of ['tsconfig.base.json', 'tsconfig.json', ...Object.values(configs)]) {
    mkdirSync(dirname(join(sandbox, path)), { recursive: true });
    cpSync(join(root, path), join(sandbox, path));
  }
  symlinkSync(
    resolve(root, 'node_modules'),
    join(sandbox, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir',
  );
  write('engine/src/index.ts', 'export const scalar: number = 1;\n');
  write(
    'game/src/index.ts',
    "import { scalar } from '@engine';\nexport const gameScalar: number = scalar + 1;\n",
  );
  write('apps/client/src/local.ts', 'export const local = "ok";\n');
  write(
    'apps/client/src/index.ts',
    "import { gameScalar } from '@game';\nimport { local } from '@/local';\nexport const label: string = document.title + local + gameScalar + import.meta.env.MODE;\n",
  );
  write(
    'apps/client/src/Positive.vue',
    '<script setup lang="ts">\nconst title: string = "ok";\n</script>\n<template><p>{{ title.toUpperCase() }}</p></template>\n',
  );
  write(
    'vitest.config.ts',
    "import { resolve } from 'node:path';\nexport const fixturePath = resolve(process.cwd(), 'fixture');\n",
  );
  for (const context of Object.keys(configs)) positive(context);
  for (const context of ['engine', 'game']) {
    const p = context + '/src/negative.ts';
    for (const [id, source, codes] of [
      ['type', 'export const x: number = "wrong";', [2322]],
      ['dom', 'export const x = document.title;', [2584, 2304]],
      ['node', 'export const x = process.cwd();', [2591, 2580, 2304]],
      ['worker', 'export type X = DedicatedWorkerGlobalScope;', [2304]],
      ['test-global', 'describe("x", () => {});', [2593, 2582, 2304]],
      ['strict-index', 'const a: number[] = []; export const x: number = a[0];', [2322]],
      ['exact-optional', 'export const x: { a?: number } = { a: undefined };', [2375, 2322]],
      ['nonerasable', 'export enum X { A }', [1294]],
    ])
      negative(context + '-' + id, context, p, source, codes);
    const aliases =
      context === 'engine' ? ['@game', '@/local'] : ['@game', '@/local', '@engine/internal'];
    for (const alias of aliases)
      negative(
        context + '-alias-' + alias,
        context,
        p,
        'import type { X } from "' + alias + '"; export type T = X;',
        [2307],
      );
    const leaked = ambientFiles(context);
    record({ id: context + '-ambient-baseline', context, pass: leaked.length === 0, leaked });
    assert.equal(leaked.length, 0, context + ' ambient baseline polluted');
  }
  negative(
    'client-ts-type',
    'client',
    'apps/client/src/negative.ts',
    'export const x: number = "wrong";',
    [2322],
  );
  negative(
    'client-sfc-script',
    'client',
    'apps/client/src/Negative.vue',
    '<script setup lang="ts">const x: number = "wrong";</script><template>{{ x }}</template>',
    [2322],
  );
  negative(
    'client-sfc-template',
    'client',
    'apps/client/src/Negative.vue',
    '<script setup lang="ts">const x = 1;</script><template>{{ x.toUpperCase() }}</template>',
    [2339],
  );
  negative(
    'client-node-global',
    'client',
    'apps/client/src/negative.ts',
    'export const x = process.cwd();',
    [2591, 2580, 2304],
  );
  negative(
    'client-test-global',
    'client',
    'apps/client/src/negative.ts',
    'describe("x", () => {});',
    [2593, 2582, 2304],
  );
  negative(
    'client-engine-deep-alias',
    'client',
    'apps/client/src/negative.ts',
    'import type { X } from "@engine/internal"; export type T = X;',
    [2307],
  );
  // The client compiler must resolve Game's transitive @engine import.
  // Resolution is not permission: direct Client -> Engine is an F04 forbidden edge.
  const directProbe = 'apps/client/src/direct-engine-probe.ts';
  write(directProbe, 'import { scalar } from "@engine"; export const x: number = scalar;');
  try {
    const r = run('client');
    const pass = r.status === 0 && diagnostics(r.output).length === 0;
    record({
      id: 'client-direct-engine-resolution-only',
      context: 'client',
      status: r.status,
      pass,
      architecture: 'F04_MUST_REJECT',
      output: r.output,
    });
    assert.equal(pass, true, 'transitive resolver mapping must work');
  } finally {
    rmSync(join(sandbox, directProbe), { force: true });
  }
  negative(
    'tools-type',
    'tools',
    'negative.config.ts',
    'export const x: number = "wrong";',
    [2322],
  );
  negative(
    'tools-dom',
    'tools',
    'negative.config.ts',
    'export const x = document.title;',
    [2584, 2304],
  );
  negative(
    'tools-client-alias',
    'tools',
    'negative.config.ts',
    'import type { X } from "@/local"; export type T = X;',
    [2307],
  );
  // Explicit ambient references may compile. Verify detection, not a fictional tsc failure.
  for (const context of ['engine', 'game']) {
    const p = context + '/src/ambient-probe.ts';
    const d = 'probe-declarations/' + context + '-ambient-leaf.d.ts';
    for (const [id, reference, pattern] of [
      ['dom', '/// <reference lib="dom" />', /lib\.dom\.d\.ts$/],
      ['node', '/// <reference types="node" />', /\/@types\/node\//],
      ['worker', '/// <reference lib="webworker" />', /lib\.webworker\.d\.ts$/],
    ]) {
      write(d, reference + '\nexport type AmbientProbe = number;\n');
      write(
        p,
        'import type { AmbientProbe } from "../../probe-declarations/' +
          context +
          '-ambient-leaf"; export type T = AmbientProbe;\n',
      );
      try {
        const leaked = ambientFiles(context).filter((s) => pattern.test(s));
        record({
          id: context + '-transitive-' + id,
          context,
          pass: leaked.length > 0,
          detected: leaked.length,
          example: leaked[0] ?? null,
        });
        assert.ok(leaked.length > 0, 'transitive ambient probe not detected: ' + id);
      } finally {
        rmSync(join(sandbox, p), { force: true });
        rmSync(join(sandbox, d), { force: true });
      }
    }
  }
  for (const context of Object.keys(configs)) positive(context);
  console.log(
    'F03_SUMMARY ' +
      JSON.stringify({
        cases: results.length,
        passed: results.filter((r) => r.pass).length,
        disposition: 'CONTEXT_FIXTURES_PASS',
        architectureGate: 'NOT_RUN',
      }),
  );
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
