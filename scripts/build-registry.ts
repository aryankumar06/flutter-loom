import path from 'node:path';
import { buildRegistry } from './lib/registry-core.ts';

function parseArgs(argv: string[]): { outDir?: string; error?: string } {
  let outDir: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--out') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) {
        return { error: 'Missing path value after --out.' };
      }
      outDir = value;
      i += 1;
    } else if (arg.startsWith('--out=')) {
      const value = arg.slice('--out='.length);
      if (!value) {
        return { error: 'Missing path value after --out=.' };
      }
      outDir = value;
    } else {
      return { error: `Unknown argument "${arg}". Usage: build-registry.ts [--out <dir>]` };
    }
  }

  return { outDir };
}

const parsed = parseArgs(process.argv.slice(2));
if (parsed.error) {
  console.error(`Registry build failed:\n\n  - ${parsed.error}`);
  process.exit(1);
}

const rootDir = process.cwd();
const result = buildRegistry({ rootDir, outDir: parsed.outDir });

if (result.warnings.length > 0) {
  console.warn('Registry warnings:\n');
  for (const warning of result.warnings) {
    console.warn(`  ! ${warning}`);
  }
  console.warn('');
}

if (!result.ok || !result.index) {
  console.error('Registry build failed:\n');
  for (const error of result.errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

const relGenerated = path.relative(rootDir, result.generatedDir) || result.generatedDir;
const relOut = path.relative(rootDir, result.outDir) || result.outDir;

console.log(
  `Registry build succeeded: ${result.index.componentCount} component(s) staged at ${relGenerated} and synced to ${relOut}.`
);
for (const item of result.index.items) {
  console.log(`  • ${item.slug}@${item.latestVersion} -> ${item.manifestUrl}`);
}
