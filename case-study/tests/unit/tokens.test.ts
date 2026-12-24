import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio, readColourTokens } from '@/lib/contrast';
import { palette, textPairs } from '@/lib/palette';

const root = join(__dirname, '..', '..');
const tokens = readColourTokens(readFileSync(join(root, 'app', 'globals.css'), 'utf8'));

// DESIGN.md A.3, copied here so a drifting token fails the test.
const designA3: Record<string, string> = {
  paper: '#ffffff',
  sheet: '#f1faf5',
  ink: '#10211a',
  'ink-muted': '#46584f',
  rule: '#c9dad1',
  'rule-strong': '#74877d',
  grid: '#dff0e7',
  improve: '#007a43',
  'improve-tint': '#cff7df',
  regress: '#b3261e',
  warn: '#8a5200',
  'before-frame': '#c9d2cd',
};

describe('case-study colour tokens', () => {
  it('match DESIGN.md A.3 exactly', () => {
    expect(tokens).toEqual(designA3);
  });

  it('are all described in the styleguide palette', () => {
    expect(palette.map((p) => p.token).sort()).toEqual(Object.keys(designA3).sort());
  });

  it.each(textPairs)('$fg on $bg passes $min:1 ($where)', ({ fg, bg, min }) => {
    expect(contrastRatio(tokens[fg]!, tokens[bg]!)).toBeGreaterThanOrEqual(min);
  });
});

describe('no colour values outside globals.css', () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      if (f === 'fonts') return [];
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  const files = [...walk(join(root, 'app')), ...walk(join(root, 'components'))].filter(
    (f) => !f.endsWith('globals.css'),
  );

  it.each(files.map((f) => [f.slice(root.length + 1)]))('%s has no hex colour', (file) => {
    expect(readFileSync(join(root, file), 'utf8')).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
  });
});
