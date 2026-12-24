import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { compile } from 'tailwindcss';
import { beforeAll, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const root = join(__dirname, '..', '..');

// Compiles app/globals.css with Tailwind itself, then asks it for class names.
let build: (candidates: string[]) => string;

beforeAll(async () => {
  const css = readFileSync(join(root, 'app', 'globals.css'), 'utf8');
  const compiler = await compile(css, {
    base: join(root, 'app'),
    loadStylesheet: async (id, base) => {
      const path =
        id === 'tailwindcss'
          ? require.resolve('tailwindcss/index.css')
          : require.resolve(id, { paths: [base] });
      return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
    },
  });
  build = (c) => compiler.build(c);
});

describe('Tailwind theme', () => {
  it('compiles the DESIGN.md A.3 colours', () => {
    const out = build(['bg-paper', 'text-ink', 'text-improve', 'bg-improve-tint']);
    expect(out).toContain('.bg-paper');
    expect(out).toContain('.text-improve');
  });

  it('does not compile any default Tailwind colour', () => {
    const defaults = [
      'red',
      'blue',
      'green',
      'gray',
      'slate',
      'zinc',
      'neutral',
      'emerald',
      'indigo',
    ];
    const candidates = defaults.flatMap((c) => [`bg-${c}-500`, `text-${c}-700`, `border-${c}-200`]);
    candidates.push('bg-white', 'text-black');
    const out = build(candidates);
    for (const c of candidates) expect(out).not.toContain(`.${c}`);
    expect(out).not.toMatch(/--color-(red|blue|gray|slate|white|black)/);
  });

  it('only has the 4 px spacing scale', () => {
    const out = build(['p-5', 'p-10', 'p-2.5', 'w-36']);
    expect(out).toContain('.p-5');
    expect(out).not.toContain('.p-10');
    expect(out).not.toContain('.w-36');
  });

  it('only has the type scale and radii from DESIGN.md', () => {
    const out = build([
      'text-num',
      'text-2xl',
      'text-6xl',
      'rounded-1',
      'rounded-lg',
      'shadow-pop',
      'shadow-md',
    ]);
    expect(out).toContain('.text-num');
    expect(out).toContain('.rounded-1');
    expect(out).toContain('.shadow-pop');
    for (const c of ['text-2xl', 'text-6xl', 'rounded-lg', 'shadow-md'])
      expect(out).not.toContain(`.${c}`);
  });
});
