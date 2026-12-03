import { buildRegistry } from './lib/registry-core.ts';

const result = buildRegistry({ rootDir: process.cwd() });

if (!result.ok || !result.index) {
  console.error('Registry build failed:\n');
  for (const error of result.errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `Registry build succeeded: ${result.index.componentCount} component(s), ${result.writtenFiles.length} generated/updated file(s).`
);
for (const item of result.index.items) {
  console.log(`  • ${item.slug}@${item.latestVersion} -> ${item.manifestUrl}`);
}
