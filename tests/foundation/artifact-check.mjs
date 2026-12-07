// Read-only scan of the existing root dist; missing output is not a pass.
import { realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectStaticArtifact } from './static-artifact.mjs';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const report = inspectStaticArtifact(join(root, 'dist'));
console.log('F07_ARTIFACT_REPORT ' + JSON.stringify(report));
process.exitCode =
  report.status === 'STATIC_ARTIFACT_SCOPE_PASS' ? 0 : report.status === 'NOT_RUN' ? 2 : 1;
