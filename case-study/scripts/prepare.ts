// Before every build: checks the results and copies the filmstrip frames into public/evidence.
import { cpSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { loadSummary } from '../lib/results.ts';

const { summary, dir, isSample } = loadSummary();
const evidence = join(import.meta.dirname, '..', 'public', 'evidence');
rmSync(evidence, { recursive: true, force: true });
for (const side of [summary.before, summary.after]) {
  for (const { file } of side.filmstrip?.frames ?? [])
    cpSync(join(dir, file), join(evidence, file));
}
console.log(
  isSample ? 'SAMPLE RESULTS. Not for publishing.' : `Results of ${summary.before.measuredAt}.`,
);
