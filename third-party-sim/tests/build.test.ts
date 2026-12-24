import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');

describe('third-party-sim build', () => {
  it('copies public/ to dist/', () => {
    execFileSync('node', ['scripts/build.mjs'], { cwd: root, stdio: 'pipe' });
    expect(existsSync(join(root, 'dist', 'index.html'))).toBe(true);
  });

  it('says on its own page that no real vendor is involved', () => {
    const html = readFileSync(join(root, 'public', 'index.html'), 'utf8');
    expect(html).toContain('No real');
    expect(html).toContain('noindex');
  });
});
