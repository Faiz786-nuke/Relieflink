import { build } from 'esbuild';

// Bundles our code, including the shared rules in ../src/domain. Libraries stay in node_modules.
await build({
  entryPoints: { index: 'src/index.ts', migrate: 'src/migrate.ts' },
  outdir: 'dist',
  bundle: true,
  splitting: true,
  packages: 'external',
  alias: { '@': '../src' },
  platform: 'node',
  format: 'esm',
  target: 'node20',
  sourcemap: true,
  logLevel: 'info',
});
