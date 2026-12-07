import { existsSync, lstatSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';

const clientRoot = realpathSync(dirname(fileURLToPath(import.meta.url)));
const repositoryRoot = realpathSync(resolve(clientRoot, '../..'));
const outputRoot = join(repositoryRoot, 'dist');
const publicRoot = join(clientRoot, 'public');
const base = '/build-and-break/';

// Do not delete arbitrary contents, follow output symlinks or accept CLI
// overrides of the reviewed output location. Build from a clean output folder.
function confinedStaticOutput(): Plugin {
  return {
    name: 'rivet-confined-static-output',
    enforce: 'post',
    configResolved(config) {
      if (
        config.root !== clientRoot ||
        config.base !== base ||
        config.publicDir !== publicRoot ||
        resolve(config.root, config.build.outDir) !== outputRoot ||
        config.build.emptyOutDir !== false ||
        config.build.sourcemap !== false ||
        config.build.ssr ||
        config.build.lib
      ) {
        throw new Error('F05_CONFIG_DRIFT: unreviewed static build configuration');
      }
    },
    buildStart() {
      if (!existsSync(outputRoot)) {
        // lstat also catches a dangling symlink.
        try {
          if (lstatSync(outputRoot).isSymbolicLink()) throw new Error('F05_OUTPUT_SYMLINK');
        } catch (error) {
          if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
        }
      } else {
        const stat = lstatSync(outputRoot);
        if (
          stat.isSymbolicLink() ||
          !stat.isDirectory() ||
          realpathSync(outputRoot) !== outputRoot
        ) {
          throw new Error('F05_OUTPUT_SYMLINK_OR_INVALID');
        }
        if (readdirSync(outputRoot).length !== 0) throw new Error('F05_OUTPUT_NOT_EMPTY');
      }
      // Do not follow nested public symlinks, hardlinks or special files.
      // This is a pre-copy check, not a concurrent-filesystem security sandbox.
      let publicStat;
      try {
        publicStat = lstatSync(publicRoot);
      } catch (error) {
        if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
      }
      if (publicStat) {
        if (!publicStat.isDirectory() || publicStat.isSymbolicLink()) {
          throw new Error('F05_PUBLIC_ROOT_INVALID');
        }
        const inspect = (dir: string): void => {
          for (const name of readdirSync(dir)) {
            const path = join(dir, name);
            const stat = lstatSync(path);
            if (stat.isSymbolicLink()) throw new Error('F07_PUBLIC_SYMLINK');
            if (stat.isDirectory()) inspect(path);
            else if (!stat.isFile() || stat.nlink !== 1) throw new Error('F07_PUBLIC_NONREGULAR');
          }
        };
        inspect(publicRoot);
      }
    },
  };
}

export default defineConfig({
  root: clientRoot,
  base,
  publicDir: publicRoot,
  envDir: false,
  plugins: [vue(), confinedStaticOutput()],
  resolve: {
    alias: [
      { find: /^@engine$/, replacement: join(repositoryRoot, 'engine/src/index.ts') },
      { find: /^@game$/, replacement: join(repositoryRoot, 'game/src/index.ts') },
      { find: /^@\//, replacement: join(clientRoot, 'src') + '/' },
    ],
  },
  server: {
    host: '127.0.0.1',
    fs: {
      strict: true,
      allow: [
        clientRoot,
        join(repositoryRoot, 'engine/src'),
        join(repositoryRoot, 'game/src'),
        join(repositoryRoot, 'node_modules'),
      ],
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem,key}',
        '**/.git/**',
        '**/docs/**',
        '**/.ai-core/**',
        '**/tests/**',
      ],
    },
  },
  preview: { host: '127.0.0.1' },
  build: {
    target: 'baseline-widely-available',
    outDir: outputRoot,
    emptyOutDir: false,
    sourcemap: false,
    assetsInlineLimit: 0,
  },
});
