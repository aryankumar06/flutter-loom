import { checkRegistry } from './lib/registry-core.ts';

const result = checkRegistry(process.cwd());

if (result.warnings.length > 0) {
  console.warn('Registry warnings:\n');
  for (const warning of result.warnings) {
    console.warn(`  ! ${warning}`);
  }
  console.warn('');
}

if (!result.ok) {
  console.error('Registry check failed:\n');
  for (const error of result.errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log('Registry check passed: manifests valid and generated artifacts up to date.');
