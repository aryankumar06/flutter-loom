import { validateRegistry } from './lib/registry-core.ts';

const result = validateRegistry(process.cwd());

if (result.warnings.length > 0) {
  console.warn('Registry warnings:\n');
  for (const warning of result.warnings) {
    console.warn(`  ! ${warning}`);
  }
  console.warn('');
}

if (!result.valid) {
  console.error('Registry validation failed:\n');
  for (const error of result.errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `Registry valid: ${result.components.length} component(s) verified (${result.components
    .map((c) => `${c.manifest.slug}@${c.manifest.version}`)
    .join(', ')}).`
);
