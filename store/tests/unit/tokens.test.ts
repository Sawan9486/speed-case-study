import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio, readColourTokens } from '@/lib/contrast';
import { palette, colourPairs } from '@/lib/palette';

const root = join(__dirname, '..', '..');
const tokens = readColourTokens(readFileSync(join(root, 'styles', 'tokens.css'), 'utf8'));

// DESIGN.md B.3, copied here so a drifting token fails the test.
const designB3: Record<string, string> = {
  page: '#ffffff',
  blush: '#ffe9e2',
  butter: '#fff1c2',
  ink: '#1c2b2a',
  'ink-muted': '#4d5f5d',
  rule: '#d3dcda',
  primary: '#c8321a',
  'primary-dark': '#9f2411',
  pine: '#0b5a52',
  sun: '#ffc531',
  success: '#1c7a3c',
  warning: '#8a5200',
  error: '#a3123a',
};

describe('store colour tokens', () => {
  it('match DESIGN.md B.3 exactly', () => {
    expect(tokens).toEqual(designB3);
  });

  it('are all described in the styleguide palette', () => {
    expect(palette.map((p) => p.token).sort()).toEqual(Object.keys(designB3).sort());
  });

  it.each(colourPairs)('$fg on $bg passes $min:1 ($where)', ({ fg, bg, min }) => {
    expect(contrastRatio(tokens[fg]!, tokens[bg]!)).toBeGreaterThanOrEqual(min);
  });
});

describe('colour rules', () => {
  const css = ['base.css', 'components.css', 'pages.css', 'styleguide.css']
    .map((f) => readFileSync(join(root, 'styles', f), 'utf8'))
    .join('\n');

  it('only uses colour tokens that exist', () => {
    const old = ['limewash', 'linen', 'mill-white', 'soot', 'brick', 'canal', 'oak'];
    for (const name of old) expect(css).not.toMatch(new RegExp(`var\\(--${name}`));
  });

  it('never sets sun as text except on the pine band', () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    const sunText = rules.filter((r) => /(^|[;\s])color:\s*var\(--sun\)/.test(r[2] ?? ''));
    for (const r of sunText) expect(r[1]).toMatch(/band/);
  });
});

describe('no colour values outside tokens.css', () => {
  const hexPattern = /#[0-9a-fA-F]{3,6}\b/;
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  const files = [
    ...walk(join(root, 'app')),
    ...walk(join(root, 'components')),
    ...walk(join(root, 'styles')).filter((f) => !f.endsWith('tokens.css')),
  ];

  it.each(files.map((f) => [f.slice(root.length + 1)]))('%s has no hex colour', (file) => {
    expect(readFileSync(join(root, file), 'utf8')).not.toMatch(hexPattern);
  });
});
