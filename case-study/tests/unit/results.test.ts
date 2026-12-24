import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadSummary } from '@/lib/results';

const sample = join(__dirname, '..', '..', 'fixtures', 'results');
const nowhere = join(tmpdir(), 'no-results-here');

function copy(change: (text: string) => string) {
  const dir = mkdtempSync(join(tmpdir(), 'results-'));
  cpSync(sample, dir, { recursive: true });
  const file = join(dir, 'summary.json');
  writeFileSync(file, change(readFileSync(file, 'utf8')));
  return dir;
}

describe('loadSummary', () => {
  it('stops the build when there are no official results', () => {
    expect(() => loadSummary({ official: nowhere, sample }, {})).toThrow('no official results');
  });

  it('allows the sample only when asked, and says that it is one', () => {
    const { isSample } = loadSummary({ official: nowhere, sample }, { ALLOW_SAMPLE_RESULTS: '1' });
    expect(isSample).toBe(true);
  });

  it('never allows the sample on Vercel', () => {
    const env = { ALLOW_SAMPLE_RESULTS: '1', VERCEL: '1' };
    expect(() => loadSummary({ official: nowhere, sample }, env)).toThrow('must not be published');
  });

  it('refuses made-up or rough numbers in results/', () => {
    const env = { ALLOW_SAMPLE_RESULTS: '1' };
    expect(() => loadSummary({ official: sample, sample }, env)).toThrow('not official');
  });

  it('refuses a broken file', () => {
    const broken = copy((t) => t.replace('"status"', '"state"'));
    expect(() => loadSummary({ official: broken, sample }, {})).toThrow();
  });

  it('refuses a filmstrip with a missing picture', () => {
    const missing = copy((t) => t.replace(/\/000500\.svg/, '/000501.svg'));
    expect(() =>
      loadSummary({ official: nowhere, sample: missing }, { ALLOW_SAMPLE_RESULTS: '1' }),
    ).toThrow('is missing');
  });
});
